import { useState } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Download, Printer, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Invoice } from "@/hooks/useInvoices";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface InvoiceViewerProps {
  invoice: Invoice | null;
  open: boolean;
  onClose: () => void;
}

export const InvoiceViewer = ({ invoice, open, onClose }: InvoiceViewerProps) => {
  const [isGenerating, setIsGenerating] = useState(false);

  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (invoice.pdf_url) {
      // If PDF already exists, download it
      window.open(invoice.pdf_url, "_blank");
      return;
    }

    // Generate PDF using edge function
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-invoice", {
        body: { invoiceId: invoice.id },
      });

      if (error) throw error;

      if (data?.pdfUrl) {
        window.open(data.pdfUrl, "_blank");
        toast.success("Facture PDF générée avec succès");
      } else {
        throw new Error("URL du PDF non reçue");
      }
    } catch (error: any) {
      console.error("Error generating PDF:", error);
      toast.error("Erreur lors de la génération du PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Facture {invoice.invoice_number}</span>
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleDownloadPDF}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Download className="h-4 w-4 mr-1" />
                )}
                PDF
              </Button>
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-1" />
                Imprimer
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 print:p-8" id="invoice-content">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-primary">🌿 NOMADLY</h2>
              <p className="text-sm text-muted-foreground">Plateforme de location de camping-cars</p>
              <p className="text-sm text-muted-foreground mt-2">
                Portugal<br />
                NIF: PT123456789
              </p>
            </div>
            <div className="text-right">
              <h3 className="text-xl font-bold">FACTURE</h3>
              <p className="font-medium">{invoice.invoice_number}</p>
              <p className="text-sm text-muted-foreground">
                Date: {format(new Date(invoice.issued_at), "d MMMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>

          <Separator />

          {/* Customer info */}
          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Facturé à:</h4>
            <p className="font-medium">{invoice.customer_name}</p>
            {invoice.customer_email && (
              <p className="text-sm text-muted-foreground">{invoice.customer_email}</p>
            )}
            {invoice.customer_address && (
              <p className="text-sm text-muted-foreground">{invoice.customer_address}</p>
            )}
            {invoice.customer_nif && (
              <p className="text-sm text-muted-foreground">NIF: {invoice.customer_nif}</p>
            )}
          </div>

          {/* Items table */}
          <div>
            <h4 className="font-medium mb-3">Détail de la location</h4>
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium">Description</th>
                    <th className="text-center p-3 text-sm font-medium">Qté</th>
                    <th className="text-right p-3 text-sm font-medium">Prix unit.</th>
                    <th className="text-right p-3 text-sm font-medium">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={index} className="border-t">
                      <td className="p-3 text-sm">{item.description}</td>
                      <td className="p-3 text-sm text-center">{item.quantity}</td>
                      <td className="p-3 text-sm text-right">{item.unit_price.toFixed(2)} €</td>
                      <td className="p-3 text-sm text-right font-medium">{item.total.toFixed(2)} €</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-64 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sous-total HT</span>
                <span>{invoice.subtotal.toFixed(2)} €</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">TVA ({invoice.tax_rate}%)</span>
                <span>{invoice.tax_amount.toFixed(2)} €</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total TTC</span>
                <span className="text-primary">{invoice.total.toFixed(2)} €</span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <Separator />
          <div className="text-sm text-muted-foreground text-center space-y-1">
            <p>Merci pour votre confiance!</p>
            <p>Cette facture a été générée automatiquement par Nomadly.</p>
            <p>Pour toute question, contactez-nous à nomadly.portugal@gmail.com</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
