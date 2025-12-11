import jsPDF from "jspdf";

interface Stop {
  place_name: string;
  description?: string;
  latitude: number;
  longitude: number;
  suggested_duration_hours?: number;
  activities?: string[];
}

interface Itinerary {
  title: string;
  description?: string;
  duration_days: number;
  difficulty?: string | null;
  total_distance_km?: number | null;
  tags?: string[] | null;
  stops?: Stop[];
}

const getDifficultyLabel = (difficulty?: string | null): string => {
  switch (difficulty) {
    case "easy":
      return "Facile";
    case "moderate":
      return "Modéré";
    case "hard":
      return "Difficile";
    default:
      return "Non spécifié";
  }
};

export const generateItineraryPDF = (itinerary: Itinerary): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPosition = 20;

  // Helper function to add new page if needed
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > doc.internal.pageSize.getHeight() - 20) {
      doc.addPage();
      yPosition = 20;
    }
  };

  // Title
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(34, 139, 34); // Forest green
  doc.text("NOMADLY", margin, yPosition);
  
  yPosition += 10;
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(128, 128, 128);
  doc.text("Votre itinéraire de voyage", margin, yPosition);

  // Line separator
  yPosition += 8;
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  // Itinerary Title
  yPosition += 15;
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 0);
  const titleLines = doc.splitTextToSize(itinerary.title, pageWidth - margin * 2);
  doc.text(titleLines, margin, yPosition);
  yPosition += titleLines.length * 8 + 5;

  // Description
  if (itinerary.description) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(80, 80, 80);
    const descLines = doc.splitTextToSize(itinerary.description, pageWidth - margin * 2);
    checkPageBreak(descLines.length * 5 + 10);
    doc.text(descLines, margin, yPosition);
    yPosition += descLines.length * 5 + 10;
  }

  // Info Box
  checkPageBreak(40);
  doc.setFillColor(245, 245, 245);
  doc.roundedRect(margin, yPosition, pageWidth - margin * 2, 30, 3, 3, "F");
  
  yPosition += 10;
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(60, 60, 60);
  
  const infoY = yPosition;
  doc.text(`Durée: ${itinerary.duration_days} jours`, margin + 10, infoY);
  doc.text(`Difficulté: ${getDifficultyLabel(itinerary.difficulty)}`, margin + 70, infoY);
  if (itinerary.total_distance_km) {
    doc.text(`Distance: ${itinerary.total_distance_km} km`, margin + 130, infoY);
  }
  
  yPosition += 8;
  doc.setFont("helvetica", "normal");
  doc.text(`Nombre d'étapes: ${itinerary.stops?.length || 0}`, margin + 10, yPosition);
  
  if (itinerary.tags && itinerary.tags.length > 0) {
    doc.text(`Tags: ${itinerary.tags.join(", ")}`, margin + 70, yPosition);
  }

  yPosition += 20;

  // Stops Section
  checkPageBreak(20);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 0);
  doc.text("Étapes de l'itinéraire", margin, yPosition);
  yPosition += 10;

  // Each stop
  itinerary.stops?.forEach((stop, index) => {
    checkPageBreak(50);

    // Stop number circle
    doc.setFillColor(34, 139, 34);
    doc.circle(margin + 8, yPosition + 3, 6, "F");
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(255, 255, 255);
    doc.text(String(index + 1), margin + 6, yPosition + 5);

    // Stop name
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text(stop.place_name, margin + 20, yPosition + 5);
    yPosition += 12;

    // Description
    if (stop.description) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80, 80, 80);
      const stopDescLines = doc.splitTextToSize(stop.description, pageWidth - margin * 2 - 20);
      checkPageBreak(stopDescLines.length * 5);
      doc.text(stopDescLines, margin + 20, yPosition);
      yPosition += stopDescLines.length * 5 + 3;
    }

    // Duration
    if (stop.suggested_duration_hours) {
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(`⏱ Durée suggérée: ${stop.suggested_duration_hours}h`, margin + 20, yPosition);
      yPosition += 5;
    }

    // Coordinates
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(`GPS: ${stop.latitude.toFixed(4)}, ${stop.longitude.toFixed(4)}`, margin + 20, yPosition);
    yPosition += 5;

    // Activities
    if (stop.activities && stop.activities.length > 0) {
      checkPageBreak(15);
      doc.setFontSize(9);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(60, 60, 60);
      const activitiesText = `Activités: ${stop.activities.join(", ")}`;
      const activityLines = doc.splitTextToSize(activitiesText, pageWidth - margin * 2 - 20);
      doc.text(activityLines, margin + 20, yPosition);
      yPosition += activityLines.length * 4 + 5;
    }

    yPosition += 8;
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Généré par Nomadly - Page ${i}/${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }

  // Save
  const filename = `itineraire-${itinerary.title.toLowerCase().replace(/\s+/g, "-").substring(0, 30)}.pdf`;
  doc.save(filename);
};
