import jsPDF from 'jspdf';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface ContractData {
  owner_name: string;
  renter_name: string;
  campervan_name: string;
  campervan_plate: string;
  start_date: string;
  end_date: string;
  total_price: string;
  caution_amount: string;
  insurance_company?: string;
  insurance_policy_number?: string;
  legal_clauses: any;
  additional_terms?: string;
}

export const generateContractPDF = async (data: ContractData): Promise<Blob> => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;
  let yPosition = 20;

  // Title
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('CONTRAT DE LOCATION DE CAMPING-CAR', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Parties
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text('ENTRE LES SOUSSIGNÉS:', margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`Propriétaire: ${data.owner_name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Locataire: ${data.renter_name}`, margin, yPosition);
  yPosition += 15;

  // Vehicle Details
  pdf.setFont('helvetica', 'bold');
  pdf.text('VÉHICULE CONCERNÉ:', margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`Véhicule: ${data.campervan_name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Immatriculation: ${data.campervan_plate}`, margin, yPosition);
  yPosition += 15;

  // Rental Period
  pdf.setFont('helvetica', 'bold');
  pdf.text('PÉRIODE DE LOCATION:', margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  const startDate = format(new Date(data.start_date), 'd MMMM yyyy', { locale: fr });
  const endDate = format(new Date(data.end_date), 'd MMMM yyyy', { locale: fr });
  pdf.text(`Du ${startDate} au ${endDate}`, margin, yPosition);
  yPosition += 15;

  // Financial Terms
  pdf.setFont('helvetica', 'bold');
  pdf.text('CONDITIONS FINANCIÈRES:', margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`Prix total de la location: ${data.total_price}€`, margin, yPosition);
  yPosition += 7;
  pdf.text(`Caution: ${data.caution_amount}€`, margin, yPosition);
  yPosition += 15;

  // Insurance
  if (data.insurance_company && data.insurance_policy_number) {
    pdf.setFont('helvetica', 'bold');
    pdf.text('ASSURANCE:', margin, yPosition);
    yPosition += 10;

    pdf.setFont('helvetica', 'normal');
    pdf.text(`Compagnie: ${data.insurance_company}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`N° Police: ${data.insurance_policy_number}`, margin, yPosition);
    yPosition += 15;
  }

  // Legal Clauses
  if (yPosition > 250) {
    pdf.addPage();
    yPosition = 20;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.text('CLAUSES LÉGALES:', margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  
  // Préambule
  if (data.legal_clauses?.preambule) {
    const preambuleLines = pdf.splitTextToSize(data.legal_clauses.preambule, maxWidth);
    preambuleLines.forEach((line: string) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(line, margin, yPosition);
      yPosition += 5;
    });
    yPosition += 8;
  }

  // Articles du template
  if (data.legal_clauses?.articles && Array.isArray(data.legal_clauses.articles)) {
    data.legal_clauses.articles.forEach((article: any) => {
      if (yPosition > 260) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      const articleTitle = `Article ${article.number}: ${article.title}`;
      pdf.text(articleTitle, margin, yPosition);
      yPosition += 7;
      
      pdf.setFont('helvetica', 'normal');
      const contentLines = pdf.splitTextToSize(article.content, maxWidth);
      contentLines.forEach((line: string) => {
        if (yPosition > 270) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.text(line, margin, yPosition);
        yPosition += 5;
      });
      yPosition += 5;
    });
  }

  // Additional Terms
  if (data.additional_terms) {
    yPosition += 10;
    if (yPosition > 250) {
      pdf.addPage();
      yPosition = 20;
    }

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('CONDITIONS SUPPLÉMENTAIRES:', margin, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const additionalLines = pdf.splitTextToSize(data.additional_terms, maxWidth);
    additionalLines.forEach((line: string) => {
      if (yPosition > 270) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(line, margin, yPosition);
      yPosition += 5;
    });
  }

  // Signatures
  if (yPosition > 220) {
    pdf.addPage();
    yPosition = 20;
  } else {
    yPosition += 20;
  }

  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Fait le ${format(new Date(), 'd MMMM yyyy', { locale: fr })}`, margin, yPosition);
  yPosition += 20;

  const signatureY = yPosition;
  pdf.text('Signature du propriétaire:', margin, signatureY);
  pdf.text('Signature du locataire:', pageWidth / 2 + 10, signatureY);

  return pdf.output('blob');
};