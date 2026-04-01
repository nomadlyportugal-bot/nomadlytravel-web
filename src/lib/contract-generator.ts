import jsPDF from 'jspdf';
import { format } from 'date-fns';
import * as locales from 'date-fns/locale';

const translations: Record<string, any> = {
  fr: {
    title: 'CONTRAT DE LOCATION DE CAMPING-CAR',
    between: 'ENTRE LES SOUSSIGNÉS:',
    owner: 'Propriétaire:',
    renter: 'Locataire:',
    vehicleDetails: 'VÉHICULE CONCERNÉ:',
    vehicle: 'Véhicule:',
    plate: 'Immatriculation:',
    period: 'PÉRIODE DE LOCATION:',
    from: 'Du',
    to: 'au',
    financials: 'CONDITIONS FINANCIÈRES:',
    totalPrice: 'Prix total de la location:',
    caution: 'Caution:',
    insurance: 'ASSURANCE:',
    company: 'Compagnie:',
    policy: 'N° Police:',
    legal: 'CLAUSES LÉGALES:',
    article: 'Article',
    additional: 'CONDITIONS SUPPLÉMENTAIRES:',
    doneAt: 'Fait le',
    ownerSig: 'Signature du propriétaire:',
    renterSig: 'Signature du locataire:',
  },
  en: {
    title: 'CAMPERVAN RENTAL CONTRACT',
    between: 'BETWEEN THE UNDERSIGNED:',
    owner: 'Owner:',
    renter: 'Renter:',
    vehicleDetails: 'VEHICLE DETAILS:',
    vehicle: 'Vehicle:',
    plate: 'Registration Plate:',
    period: 'RENTAL PERIOD:',
    from: 'From',
    to: 'to',
    financials: 'FINANCIAL TERMS:',
    totalPrice: 'Total rental price:',
    caution: 'Security deposit:',
    insurance: 'INSURANCE:',
    company: 'Company:',
    policy: 'Policy No:',
    legal: 'LEGAL CLAUSES:',
    article: 'Article',
    additional: 'ADDITIONAL TERMS:',
    doneAt: 'Done on',
    ownerSig: 'Owner signature:',
    renterSig: 'Renter signature:',
  },
  pt: {
    title: 'CONTRATO DE ALUGUER DE AUTOCARAVANA',
    between: 'ENTRE OS ABAIXO ASSINADOS:',
    owner: 'Proprietário:',
    renter: 'Locatário:',
    vehicleDetails: 'DETALHES DO VEÍCULO:',
    vehicle: 'Veículo:',
    plate: 'Matrícula:',
    period: 'PERÍODO DE ALUGUER:',
    from: 'De',
    to: 'a',
    financials: 'CONDIÇÕES FINANCEIRAS:',
    totalPrice: 'Preço total do aluguer:',
    caution: 'Caução:',
    insurance: 'SEGURO:',
    company: 'Companhia:',
    policy: 'Nº Apólice:',
    legal: 'CLÁUSULAS LEGAIS:',
    article: 'Artigo',
    additional: 'CONDIÇÕES ADICIONAIS:',
    doneAt: 'Feito em',
    ownerSig: 'Assinatura do proprietário:',
    renterSig: 'Assinatura do locatário:',
  },
  es: {
    title: 'CONTRATO DE ALQUILER DE AUTOCARAVANA',
    between: 'ENTRE LOS ABAJO FIRMANTES:',
    owner: 'Propietario:',
    renter: 'Arrendatario:',
    vehicleDetails: 'DETALLES DEL VEHÍCULO:',
    vehicle: 'Vehículo:',
    plate: 'Matrícula:',
    period: 'PERÍODO DE ALQUILER:',
    from: 'Del',
    to: 'al',
    financials: 'CONDICIONES FINANCIERAS:',
    totalPrice: 'Precio total del alquiler:',
    caution: 'Fianza:',
    insurance: 'SEGURO:',
    company: 'Compañía:',
    policy: 'Nº Póliza:',
    legal: 'CLÁUSULAS LEGALES:',
    article: 'Artículo',
    additional: 'CONDICIONES ADICIONALES:',
    doneAt: 'Hecho el',
    ownerSig: 'Firma del propietario:',
    renterSig: 'Firma del arrendatario:',
  }
};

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
  locale?: string;
}

export const generateContractPDF = async (data: ContractData): Promise<Blob> => {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 20;
  const maxWidth = pageWidth - 2 * margin;
  const yPositionStart = 20;
  let yPosition = yPositionStart;
  
  const lang = data.locale || 'fr';
  const t = translations[lang] || translations.fr;
  const dateLocale = (locales as any)[lang] || locales.fr;

  // Title
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text(t.title, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  // Parties
  pdf.setFontSize(12);
  pdf.setFont('helvetica', 'bold');
  pdf.text(t.between, margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`${t.owner} ${data.owner_name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`${t.renter} ${data.renter_name}`, margin, yPosition);
  yPosition += 15;

  // Vehicle Details
  pdf.setFont('helvetica', 'bold');
  pdf.text(t.vehicleDetails, margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`${t.vehicle} ${data.campervan_name}`, margin, yPosition);
  yPosition += 7;
  pdf.text(`${t.plate} ${data.campervan_plate}`, margin, yPosition);
  yPosition += 15;

  // Rental Period
  pdf.setFont('helvetica', 'bold');
  pdf.text(t.period, margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  const startDate = format(new Date(data.start_date), 'd MMMM yyyy', { locale: dateLocale });
  const endDate = format(new Date(data.end_date), 'd MMMM yyyy', { locale: dateLocale });
  pdf.text(`${t.from} ${startDate} ${t.to} ${endDate}`, margin, yPosition);
  yPosition += 15;

  // Financial Terms
  pdf.setFont('helvetica', 'bold');
  pdf.text(t.financials, margin, yPosition);
  yPosition += 10;

  pdf.setFont('helvetica', 'normal');
  pdf.text(`${t.totalPrice} ${data.total_price}€`, margin, yPosition);
  yPosition += 7;
  pdf.text(`${t.caution} ${data.caution_amount}€`, margin, yPosition);
  yPosition += 15;

  // Insurance
  if (data.insurance_company && data.insurance_policy_number) {
    pdf.setFont('helvetica', 'bold');
    pdf.text(t.insurance, margin, yPosition);
    yPosition += 10;

    pdf.setFont('helvetica', 'normal');
    pdf.text(`${t.company} ${data.insurance_company}`, margin, yPosition);
    yPosition += 7;
    pdf.text(`${t.policy} ${data.insurance_policy_number}`, margin, yPosition);
    yPosition += 15;
  }

  // Legal Clauses
  if (yPosition > 250) {
    pdf.addPage();
    yPosition = 20;
  }

  pdf.setFont('helvetica', 'bold');
  pdf.text(t.legal, margin, yPosition);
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
      const articleTitle = `${t.article} ${article.number}: ${article.title}`;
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
    pdf.text(t.additional, margin, yPosition);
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
  pdf.text(`${t.doneAt} ${format(new Date(), 'd MMMM yyyy', { locale: dateLocale })}`, margin, yPosition);
  yPosition += 20;

  const signatureY = yPosition;
  pdf.text(t.ownerSig, margin, signatureY);
  pdf.text(t.renterSig, pageWidth / 2 + 10, signatureY);

  return pdf.output('blob');
};