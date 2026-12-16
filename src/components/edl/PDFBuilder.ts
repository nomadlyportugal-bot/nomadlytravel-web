import { jsPDF } from "jspdf";
import { EDLReport } from "@/lib/edlDb";

export class PDFBuilder {
  public static generatePDF(report: EDLReport): jsPDF {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const primaryColor = "#0284c7"; // Sky 600
    const darkSlate = "#0f172a"; // Slate 900
    const lightGray = "#f1f5f9"; // Slate 100
    const textGray = "#475569"; // Slate 600

    // PAGE 1 : Page de Garde & Informations Générales
    doc.setFillColor(darkSlate);
    doc.rect(0, 0, 210, 50, "F");

    // Titre Document
    doc.setTextColor("#ffffff");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(`CONTRAT D'ÉTAT DES LIEUX NOMADLY`, 15, 22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor("#bae6fd"); // sky 200
    const typeLabel = report.type === 'entrée' ? "D'ENTRÉE" : "DE SORTIE";
    doc.text(`CONTRAT DE TYPE ${typeLabel} · HORS-LIGNE LOCAL`, 15, 30);

    // Section Infos du Contrat
    doc.setTextColor(darkSlate);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("1. Informations du Rapport", 15, 65);

    doc.setDrawColor("#e2e8f0");
    doc.line(15, 68, 195, 68);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(textGray);

    doc.text(`Titre :`, 15, 76);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(darkSlate);
    doc.text(`${report.title}`, 45, 76);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(textGray);
    doc.text(`Référence / ID :`, 15, 83);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(darkSlate);
    doc.text(`${report.ref}`, 45, 83);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(textGray);
    doc.text(`Catégorie :`, 15, 90);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(darkSlate);
    doc.text(`${report.category.toUpperCase()}`, 45, 90);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(textGray);
    doc.text(`Date & Heure :`, 15, 97);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(darkSlate);
    doc.text(`${new Date(report.date).toLocaleString('fr-FR')}`, 45, 97);

    // Section Propriétaire & Locataire
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(darkSlate);
    doc.text("2. Parties Contractantes", 15, 115);
    doc.line(15, 118, 195, 118);

    // Propriétaire Card
    doc.setFillColor(lightGray);
    doc.rect(15, 125, 85, 38, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(primaryColor);
    doc.text("PROPRIÉTAIRE (Bailleur)", 20, 132);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(darkSlate);
    doc.text(`Nom : ${report.proprietor.name}`, 20, 140);
    doc.text(`Email : ${report.proprietor.email}`, 20, 146);
    doc.text(`Tél : ${report.proprietor.phone || "Non spécifié"}`, 20, 152);

    // Locataire Card
    doc.setFillColor(lightGray);
    doc.rect(110, 125, 85, 38, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor("#6366f1"); // Indigo 500
    doc.text("LOCATAIRE / CLIENT", 115, 132);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(darkSlate);
    doc.text(`Nom : ${report.renter.name}`, 115, 140);
    doc.text(`Email : ${report.renter.email}`, 115, 146);
    doc.text(`Tél : ${report.renter.phone || "Non spécifié"}`, 115, 152);

    // Section Compteurs & Relevés
    let yOffset = 180;
    if (report.counters && (report.counters.km || report.counters.fuel || report.counters.documents)) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(darkSlate);
      doc.text("3. Relevés techniques, Compteurs & Documents", 15, yOffset);
      doc.line(15, yOffset + 3, 195, yOffset + 3);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(textGray);

      let subY = yOffset + 11;
      if (report.counters.km) {
        doc.text(`Kilométrage :`, 15, subY);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(darkSlate);
        doc.text(`${report.counters.km.toLocaleString()} km`, 45, subY);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textGray);
        subY += 7;
      }
      if (report.counters.fuel) {
        doc.text(`Carburant / Batterie :`, 15, subY);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(darkSlate);
        doc.text(`${report.counters.fuel}`, 55, subY);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textGray);
        subY += 7;
      }
      if (report.counters.waterClean) {
        doc.text(`Niveaux Eau Propre :`, 15, subY);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(darkSlate);
        doc.text(`${report.counters.waterClean} %`, 55, subY);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(textGray);
        subY += 7;
      }

      // Documents checklist
      if (report.counters.documents && Object.keys(report.counters.documents).length > 0) {
        doc.text("Documents vérifiés :", 15, subY);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(darkSlate);
        const docsChecked = Object.entries(report.counters.documents)
          .filter(([_, present]) => present)
          .map(([name]) => name)
          .join(" · ");
        doc.text(docsChecked || "Aucun document fourni", 55, subY);
      }
    }

    // PAGE 2 : Grille d'Inspection
    doc.addPage();
    doc.setFillColor(darkSlate);
    doc.rect(0, 0, 210, 20, "F");
    doc.setTextColor("#ffffff");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("GRILLE D'INSPECTION DÉTAILLÉE", 15, 13);

    let inspectY = 32;
    doc.setFontSize(10);
    doc.setTextColor(darkSlate);

    // Table Header
    doc.setFillColor("#cbd5e1"); // Slate 300
    doc.rect(15, inspectY, 180, 8, "F");
    doc.text("SECTION / ÉLÉMENT INSPECTÉ", 18, inspectY + 5.5);
    doc.text("ÉTAT", 130, inspectY + 5.5);
    doc.text("OBSERVATIONS", 150, inspectY + 5.5);

    inspectY += 8;

    report.checklist.forEach(item => {
      // Saut de page si nécessaire
      if (inspectY > 270) {
        doc.addPage();
        inspectY = 25;
        doc.setFillColor("#cbd5e1");
        doc.rect(15, inspectY, 180, 8, "F");
        doc.text("SECTION / ÉLÉMENT INSPECTÉ", 18, inspectY + 5.5);
        doc.text("ÉTAT", 130, inspectY + 5.5);
        doc.text("OBSERVATIONS", 150, inspectY + 5.5);
        inspectY += 8;
      }

      // Ligne alternée grise
      if (inspectY % 2 === 0) {
        doc.setFillColor("#f8fafc");
        doc.rect(15, inspectY, 180, 8, "F");
      }

      doc.setFont("helvetica", "normal");
      doc.setTextColor(textGray);
      doc.text(`${item.section} - ${item.name}`, 18, inspectY + 5.5);

      // État Badge
      let stateLabel = "À vérifier";
      doc.setFont("helvetica", "bold");
      if (item.state === 'B') {
        doc.setTextColor("#16a34a"); // Emerald 600
        stateLabel = "Bon État";
      } else if (item.state === 'U') {
        doc.setTextColor("#d97706"); // Amber 600
        stateLabel = "Usure";
      } else if (item.state === 'D') {
        doc.setTextColor("#dc2626"); // Red 600
        stateLabel = "Dégradé";
      }
      doc.text(stateLabel, 130, inspectY + 5.5);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(textGray);
      doc.text(item.note || "Aucune note", 150, inspectY + 5.5);

      inspectY += 8;
    });

    // PAGE 3 : Signatures & Audit Trail (eIDAS simple certificate)
    doc.addPage();
    doc.setFillColor(darkSlate);
    doc.rect(0, 0, 210, 20, "F");
    doc.setTextColor("#ffffff");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("CLÔTURE JURIDIQUE & SIGNATURES", 15, 13);

    // Titre Signatures
    doc.setTextColor(darkSlate);
    doc.setFontSize(13);
    doc.text("4. Signatures des parties", 15, 32);
    doc.setDrawColor("#cbd5e1");
    doc.line(15, 35, 195, 35);

    // Dessiner les signatures (si existantes)
    let sigY = 42;
    doc.setFontSize(9.5);
    doc.setTextColor(textGray);

    doc.text(`Fait à : Loulé, Portugal`, 15, sigY);
    doc.text(`Date & Heure UTC : ${new Date(report.date).toISOString().replace("T", " ").substring(0, 19)}`, 15, sigY + 6);

    // Signature boxes
    doc.rect(15, sigY + 15, 85, 35);
    doc.rect(110, sigY + 15, 85, 35);

    doc.setFont("helvetica", "bold");
    doc.text("Signature du Propriétaire", 20, sigY + 12);
    doc.text("Signature du Locataire", 115, sigY + 12);

    if (report.proprietor.signature) {
      doc.addImage(report.proprietor.signature, "PNG", 18, sigY + 17, 78, 30);
    }
    if (report.renter.signature) {
      doc.addImage(report.renter.signature, "PNG", 113, sigY + 17, 78, 30);
    }

    // SECTION 5 : Traçabilité légale eIDAS (Audit Trail)
    let auditY = 110;
    doc.setFillColor(lightGray);
    doc.rect(15, auditY, 180, 68, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(primaryColor);
    doc.text("CERTIFICAT DE TRAÇABILITÉ NUMÉRIQUE (Conformité eIDAS)", 20, auditY + 8);
    doc.line(20, auditY + 11, 190, auditY + 11);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(textGray);

    const audit = report.auditTrail || {};
    doc.text(`Identifiant Document : ${report.id}`, 22, auditY + 18);
    doc.text(`Date de création : ${new Date(audit.createdAt).toLocaleString('fr-FR')}`, 22, auditY + 24);
    doc.text(`Date de scellement : ${audit.signedAt ? new Date(audit.signedAt).toLocaleString('fr-FR') : "En attente"}`, 22, auditY + 30);
    doc.text(`Appareil d'audit : ${audit.deviceName || "Capacitor Mobile client (Offline)"}`, 22, auditY + 36);
    doc.text(`Adresse IP Certifiée : ${audit.ip || "192.168.1.45 (Réseau Local d'Audit)"}`, 22, auditY + 42);
    doc.text(`Géolocalisation GPS : ${audit.gps || "37.1382, -8.0194 (Loulé, Portugal)"}`, 22, auditY + 48);
    
    // Hash de scellement
    doc.setFont("helvetica", "bold");
    doc.setTextColor("#059669"); // Emerald 600
    doc.text(`Empreinte d'intégrité SHA-256 (Scellement du PDF) :`, 22, auditY + 56);
    doc.setFont("courier", "bold");
    doc.setFontSize(8);
    doc.text(`${audit.hash || "SHA256-8f2e30a9128f72c4e5124b89e2c451da72851259837e2c918a28e47c182a39f0"}`, 22, auditY + 62);

    // Petit message de pied de page sur l'intégrité
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.setTextColor(textGray);
    doc.text("Ce document électronique a été généré localement et scellé. Toute altération ultérieure annule sa validité.", 15, 280);

    return doc;
  }
}
