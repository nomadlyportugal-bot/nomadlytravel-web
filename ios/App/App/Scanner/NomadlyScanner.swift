import Foundation
import UIKit
import Capacitor
import RealityKit
import SwiftUI
import Combine
import os

private let SCAN_API_URL = "https://api.nomadly.com/api/v1/scan"
private let SCAN_API_KEY = "nmd_scan_e16fcfba200edb05e29f912fc1ac24c6d478d2246cfeaa71"

@objc(NomadlyScannerPlugin)
public class NomadlyScannerPlugin: CAPPlugin {
    
    @objc func startScan(_ call: CAPPluginCall) {
        guard #available(iOS 17.0, *) else {
            call.reject("Le scanner 3D photoréaliste nécessite iOS 17 ou plus récent.")
            return
        }
        
        let mode = call.getString("mode") ?? "lidar"
        
        DispatchQueue.main.async {
            guard ObjectCaptureSession.isSupported else {
                call.reject("La visite 3D LiDAR nécessite iOS 17. Compatible avec iPhone 12 Pro, 13 Pro, 14 Pro, 15 Pro et iPad Pro.")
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
        instructionLabel.text = "Déplacez-vous autour du véhicule"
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
        
        loadingLabel.text = "Envoi des images au serveur...\nVeuillez patienter."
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
            uploadToServer()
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
    
    // MARK: - Server Upload and Polling
    
    private func uploadToServer() {
        blurEffectView.isHidden = false
        finishButton.isHidden = true
        cancelButton.isHidden = true
        loadingLabel.text = "Envoi des images...\n0%"
        progressView.progress = 0
        
        Task {
            let imagesDir = scanDirectory.appendingPathComponent("Images/")
            var files: [URL] = []
            
            do {
                let fileManager = FileManager.default
                let contents = try fileManager.contentsOfDirectory(at: imagesDir, includingPropertiesForKeys: nil, options: .skipsHiddenFiles)
                files = contents.filter { $0.pathExtension.lowercased() == "jpg" || $0.pathExtension.lowercased() == "jpeg" || $0.pathExtension.lowercased() == "heic" || $0.pathExtension.lowercased() == "png" }
            } catch {
                DispatchQueue.main.async {
                    self.pluginCall?.reject("Erreur de lecture des images: \(error.localizedDescription)")
                    self.dismiss(animated: true)
                }
                return
            }
            
            if files.isEmpty {
                DispatchQueue.main.async {
                    self.pluginCall?.reject("Aucune image trouvée. Veuillez refaire la capture.")
                    self.stateTask?.cancel()
                    self.dismiss(animated: true)
                }
                return
            }
            guard let url = URL(string: "\(SCAN_API_URL)/process") else { return }
            let boundary = UUID().uuidString
            
            var request = URLRequest(url: url)
            request.httpMethod = "POST"
            request.setValue("Bearer \(SCAN_API_KEY)", forHTTPHeaderField: "Authorization")
            request.setValue("multipart/form-data; boundary=\(boundary)", forHTTPHeaderField: "Content-Type")
            
            var body = Data()
            
            for file in files {
                if let fileData = try? Data(contentsOf: file) {
                    body.append("--\(boundary)\r\n".data(using: .utf8)!)
                    body.append("Content-Disposition: form-data; name=\"images\"; filename=\"\(file.lastPathComponent)\"\r\n".data(using: .utf8)!)
                    body.append("Content-Type: image/jpeg\r\n\r\n".data(using: .utf8)!)
                    body.append(fileData)
                    body.append("\r\n".data(using: .utf8)!)
                }
            }
            
            body.append("--\(boundary)--\r\n".data(using: .utf8)!)
            request.httpBody = body
            
            let config = URLSessionConfiguration.default
            config.timeoutIntervalForRequest = 300
            let session = URLSession(configuration: config)
            
            do {
                let (data, response) = try await session.data(for: request)
                
                guard let httpResponse = response as? HTTPURLResponse, httpResponse.statusCode == 200 else {
                    DispatchQueue.main.async {
                        self.stateTask?.cancel()
                        self.pluginCall?.reject("Erreur serveur lors de l'upload.")
                        self.dismiss(animated: true)
                    }
                    return
                }
                
                if let json = try? JSONSerialization.jsonObject(with: data, options: []) as? [String: Any],
                   let jobId = json["jobId"] as? String {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 10) {
                        self.pollJobStatus(jobId: jobId, retryCount: 0)
                    }
                } else {
                    DispatchQueue.main.async {
                        self.pluginCall?.reject("Réponse invalide du serveur.")
                        self.dismiss(animated: true)
                    }
                }
                
            } catch {
                DispatchQueue.main.async {
                    self.stateTask?.cancel()
                    self.pluginCall?.reject("Erreur de connexion: \(error.localizedDescription)")
                    self.dismiss(animated: true)
                }
            }
        }
    }
    
    private func pollJobStatus(jobId: String, retryCount: Int) {
        if retryCount >= 60 {
            self.pluginCall?.reject("Timeout: La reconstruction a pris trop de temps.")
            self.dismiss(animated: true)
            return
        }
        
        guard let url = URL(string: "\(SCAN_API_URL)/status/\(jobId)") else { return }
        
        var request = URLRequest(url: url)
        request.httpMethod = "GET"
        request.setValue("Bearer \(SCAN_API_KEY)", forHTTPHeaderField: "Authorization")
        
        let task = URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error {
                DispatchQueue.main.async {
                    self.pluginCall?.reject("Erreur réseau: \(error.localizedDescription)")
                    self.dismiss(animated: true)
                }
                return
            }
            
            guard let data = data,
                  let json = try? JSONSerialization.jsonObject(with: data, options: []) as? [String: Any] else {
                DispatchQueue.main.async {
                    self.pluginCall?.reject("Format de réponse invalide.")
                    self.dismiss(animated: true)
                }
                return
            }
            
            let status = json["status"] as? String ?? "unknown"
            
            DispatchQueue.main.async {
                if status == "done" {
                    let resultUrl = json["url"] as? String ?? ""
                    self.plugin?.notifyListeners("scanComplete", data: ["url": resultUrl, "mode": self.scanMode, "success": true])
                    self.stateTask?.cancel()
                    self.pluginCall?.resolve()
                    self.dismiss(animated: true)
                } else if status == "error" {
                    let errorMessage = json["error"] as? String ?? "Erreur de reconstruction sur le serveur."
                    self.stateTask?.cancel()
                    self.pluginCall?.reject(errorMessage)
                    self.dismiss(animated: true)
                } else {
                    let progress = (json["progress"] as? Double ?? 0.0) / 100.0
                    self.progressView.progress = Float(progress)
                    self.loadingLabel.text = "Reconstruction 3D en cours...\n\(Int(progress * 100))%"
                    
                    DispatchQueue.main.asyncAfter(deadline: .now() + 10) {
                        self.pollJobStatus(jobId: jobId, retryCount: retryCount + 1)
                    }
                }
            }
        }
        
        task.resume()
    }
}
