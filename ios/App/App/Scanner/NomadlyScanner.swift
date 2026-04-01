import Foundation
import UIKit
import Capacitor
import RealityKit
import SwiftUI
import Combine
import os

@objc(NomadlyScannerPlugin)
public class NomadlyScannerPlugin: CAPPlugin {
    
    @objc func startScan(_ call: CAPPluginCall) {
        // La photogrammétrie embarquée avec ObjectCapture nécessite iOS 17 minimum.
        guard #available(iOS 17.0, *) else {
            call.reject("Le scanner 3D photoréaliste nécessite iOS 17 ou plus récent.")
            return
        }
        
        let mode = call.getString("mode") ?? "lidar"
        
        DispatchQueue.main.async {
            guard ObjectCaptureSession.isSupported else {
                call.reject("Cet appareil n'est pas compatible avec la fonction Scanner 3D (LiDAR requis).")
                return
            }
            
            guard let viewController = self.bridge?.viewController else {
                call.reject("Impossible d'accéder au contrôleur de vue.")
                return
            }
            
            let scanVC = ObjectCaptureViewController()
            scanVC.pluginCall = call
            scanVC.plugin = self
            scanVC.scanMode = mode
            scanVC.modalPresentationStyle = .fullScreen
            viewController.present(scanVC, animated: true)
        }
    }
    
    @objc func stopScan(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let viewController = self.bridge?.viewController else {
                call.resolve()
                return
            }
            viewController.dismiss(animated: true)
            call.resolve()
        }
    }
}

// MARK: - ObjectCaptureViewController

@available(iOS 17.0, *)
class ObjectCaptureViewController: UIViewController {
    
    var pluginCall: CAPPluginCall?
    weak var plugin: NomadlyScannerPlugin?
    var scanMode: String = "lidar"
    
    private var session: ObjectCaptureSession!
    private var hostingController: UIHostingController<AnyView>!
    private var scanDirectory: URL!
    private var stateTask: Task<Void, Never>?
    
    // UI Elements
    private let cancelButton = UIButton(type: .system)
    private let finishButton = UIButton(type: .system)
    private let startButton = UIButton(type: .system)
    private let instructionLabel = UILabel()
    
    // Processing UI Elements
    private let blurEffectView = UIVisualEffectView(effect: UIBlurEffect(style: .dark))
    private let progressView = UIProgressView(progressViewStyle: .bar)
    private let loadingLabel = UILabel()
    
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        
        // 1. Setup local storage directory for capturing images
        setupScanDirectory()
        
        // 2. Initialize ObjectCaptureSession
        session = ObjectCaptureSession()
        var configuration = ObjectCaptureSession.Configuration()
        configuration.checkpointDirectory = scanDirectory.appendingPathComponent("Snapshots/")
        // On the fly image capture
        session.start(imagesDirectory: scanDirectory.appendingPathComponent("Images/"), configuration: configuration)
        
        // 3. Setup the SwiftUI ObjectCaptureView inside a HostingController
        let captureView = ObjectCaptureView(session: session)
        hostingController = UIHostingController(rootView: AnyView(captureView.ignoresSafeArea()))
        addChild(hostingController)
        view.addSubview(hostingController.view)
        hostingController.view.frame = view.bounds
        hostingController.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        hostingController.didMove(toParent: self)
        
        // 4. Custom overlaid UI controls
        setupControls()
        setupProcessingUI()
        
        // 5. Monitor session state
        observeSession()
    }
    
    private func setupScanDirectory() {
        let tempDir = FileManager.default.temporaryDirectory
        scanDirectory = tempDir.appendingPathComponent("NomadlyScan_\(UUID().uuidString)")
        
        do {
            try FileManager.default.createDirectory(at: scanDirectory, withIntermediateDirectories: true)
            try FileManager.default.createDirectory(at: scanDirectory.appendingPathComponent("Images/"), withIntermediateDirectories: true)
            try FileManager.default.createDirectory(at: scanDirectory.appendingPathComponent("Snapshots/"), withIntermediateDirectories: true)
        } catch {
            print("Erreur de création des dossiers de scan: \(error)")
        }
    }
    
    private func setupControls() {
        // Instruction Label (Top Center)
        instructionLabel.text = "Ajustez la boîte autour du véhicule"
        instructionLabel.textColor = .white
        instructionLabel.font = .systemFont(ofSize: 18, weight: .semibold)
        instructionLabel.textAlignment = .center
        instructionLabel.numberOfLines = 0
        instructionLabel.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        instructionLabel.layer.cornerRadius = 10
        instructionLabel.clipsToBounds = true
        instructionLabel.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(instructionLabel)
        
        // Cancel Button (Top Left)
        cancelButton.setTitle("Annuler", for: .normal)
        cancelButton.setTitleColor(.white, for: .normal)
        cancelButton.titleLabel?.font = .systemFont(ofSize: 17, weight: .medium)
        cancelButton.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        cancelButton.layer.cornerRadius = 20
        cancelButton.translatesAutoresizingMaskIntoConstraints = false
        cancelButton.addTarget(self, action: #selector(cancelTapped), for: .touchUpInside)
        view.addSubview(cancelButton)
        
        // Start Button (Bottom Center)
        startButton.setTitle("Démarrer le scan", for: .normal)
        startButton.setTitleColor(.white, for: .normal)
        startButton.titleLabel?.font = .systemFont(ofSize: 17, weight: .bold)
        startButton.backgroundColor = .systemBlue
        startButton.layer.cornerRadius = 25
        startButton.translatesAutoresizingMaskIntoConstraints = false
        startButton.addTarget(self, action: #selector(startTapped), for: .touchUpInside)
        view.addSubview(startButton)
        
        // Finish Button (Bottom Center)
        finishButton.setTitle("Terminer la capture", for: .normal)
        finishButton.setTitleColor(.white, for: .normal)
        finishButton.titleLabel?.font = .systemFont(ofSize: 17, weight: .bold)
        finishButton.backgroundColor = .systemGreen
        finishButton.layer.cornerRadius = 25
        finishButton.translatesAutoresizingMaskIntoConstraints = false
        finishButton.isHidden = true // Hidden until user actually starts capturing
        finishButton.addTarget(self, action: #selector(finishTapped), for: .touchUpInside)
        view.addSubview(finishButton)
        
        NSLayoutConstraint.activate([
            cancelButton.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 16),
            cancelButton.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 16),
            cancelButton.widthAnchor.constraint(equalToConstant: 100),
            cancelButton.heightAnchor.constraint(equalToConstant: 40),
            
            instructionLabel.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 16),
            instructionLabel.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            instructionLabel.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, multiplier: 0.6),
            instructionLabel.heightAnchor.constraint(greaterThanOrEqualToConstant: 40),
            
            startButton.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -30),
            startButton.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            startButton.widthAnchor.constraint(equalToConstant: 220),
            startButton.heightAnchor.constraint(equalToConstant: 50),
            
            finishButton.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -30),
            finishButton.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            finishButton.widthAnchor.constraint(equalToConstant: 220),
            finishButton.heightAnchor.constraint(equalToConstant: 50),
        ])
    }
    
    private func setupProcessingUI() {
        blurEffectView.frame = view.bounds
        blurEffectView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        blurEffectView.isHidden = true
        view.addSubview(blurEffectView)
        
        let container = UIStackView()
        container.axis = .vertical
        container.spacing = 24
        container.alignment = .center
        container.translatesAutoresizingMaskIntoConstraints = false
        
        loadingLabel.text = "Création du modèle 3D...\nCela peut prendre plusieurs minutes."
        loadingLabel.textColor = .white
        loadingLabel.font = .systemFont(ofSize: 18, weight: .bold)
        loadingLabel.textAlignment = .center
        loadingLabel.numberOfLines = 0
        
        progressView.progressTintColor = .systemBlue
        progressView.translatesAutoresizingMaskIntoConstraints = false
        
        container.addArrangedSubview(loadingLabel)
        container.addArrangedSubview(progressView)
        
        blurEffectView.contentView.addSubview(container)
        
        NSLayoutConstraint.activate([
            container.centerXAnchor.constraint(equalTo: blurEffectView.centerXAnchor),
            container.centerYAnchor.constraint(equalTo: blurEffectView.centerYAnchor),
            progressView.widthAnchor.constraint(equalToConstant: 250),
            progressView.heightAnchor.constraint(equalToConstant: 8)
        ])
    }
    
    private func observeSession() {
        stateTask = Task { @MainActor in
            for await state in session.stateUpdates {
                self.handleStateChange(state)
            }
        }
    }
    
    private func handleStateChange(_ state: ObjectCaptureSession.CaptureState) {
        switch state {
        case .initializing:
            instructionLabel.text = "Initialisation..."
        case .ready:
            instructionLabel.text = scanMode == "panorama360" ? "Placez-vous au centre de l'habitacle" : "Déplacez-vous pour détecter le van"
        case .detecting:
            instructionLabel.text = scanMode == "panorama360" ? "Visez les murs et le mobilier" : "Ajustez la zone (cadre blanc) puis démarrez"
            startButton.isHidden = false
            finishButton.isHidden = true
        case .capturing:
            instructionLabel.text = scanMode == "panorama360" ? "Pivotez lentement sur vous-même" : "Tournez lentement autour pour capturer"
            startButton.isHidden = true
            finishButton.isHidden = false
        case .completed:
            startReconstruction()
        case .failed(let error):
            pluginCall?.reject("La capture a échoué : \(error.localizedDescription)")
            dismiss(animated: true)
        default:
            break
        }
    }
    
    @objc private func startTapped() {
        session.startCapturing()
        startButton.isHidden = true
        finishButton.isHidden = false
    }
    
    @objc private func cancelTapped() {
        stateTask?.cancel()
        session.cancel()
        pluginCall?.reject("Scan annulé par l'utilisateur.")
        dismiss(animated: true)
    }
    
    @objc private func finishTapped() {
        finishButton.isEnabled = false
        // Indique à la vue SwiftUI et à la session de s'arrêter
        session.finish()
    }
    
    // MARK: - Photogrammetry Processing
    
    private func startReconstruction() {
        // Afficher l'écran de chargement
        blurEffectView.isHidden = false
        finishButton.isHidden = true
        cancelButton.isHidden = true
        
        Task {
            let modelURL = scanDirectory.appendingPathComponent("nomadly_scan_\(UUID().uuidString).usdz")
            
            do {
                let configuration = PhotogrammetrySession.Configuration()
                
                let photogrammetrySession = try PhotogrammetrySession(
                    input: scanDirectory.appendingPathComponent("Images/"),
                    configuration: configuration
                )
                
                let request = PhotogrammetrySession.Request.modelFile(url: modelURL, detail: .reduced)
                try photogrammetrySession.process(requests: [request])
                
                for try await output in photogrammetrySession.outputs {
                    switch output {
                    case .processingComplete:
                        DispatchQueue.main.async {
                            // On notifie Ionic/Capacitor du succès avec le chemin du USDZ et des images RAW pour l'IA
                            self.plugin?.notifyListeners("scanComplete", data: [
                                "url": modelURL.absoluteString,
                                "imagesUrl": self.scanDirectory.appendingPathComponent("Images/").absoluteString,
                                "mode": self.scanMode,
                                "success": true
                            ])
                            self.pluginCall?.resolve()
                            self.dismiss(animated: true)
                        }
                        
                    case .requestProgress(_, let fractionComplete):
                        DispatchQueue.main.async {
                            self.progressView.progress = Float(fractionComplete)
                            self.loadingLabel.text = "Création du modèle 3D...\n\((Float(fractionComplete) * 100).rounded())%"
                        }
                        
                    case .requestError(_, let error):
                        DispatchQueue.main.async {
                            self.pluginCall?.reject("Erreur de reconstruction : \(error.localizedDescription)")
                            self.dismiss(animated: true)
                        }
                        
                    case .processingCancelled:
                        DispatchQueue.main.async {
                            self.pluginCall?.reject("Reconstruction photogrammétrique annulée.")
                            self.dismiss(animated: true)
                        }
                    default:
                        break
                    }
                }
            } catch {
                DispatchQueue.main.async {
                    self.pluginCall?.reject("Erreur fatale de photogrammétrie : \(error.localizedDescription)")
                    self.dismiss(animated: true)
                }
            }
        }
    }
}
