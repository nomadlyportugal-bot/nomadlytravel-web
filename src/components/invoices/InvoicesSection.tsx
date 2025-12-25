import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useInvoices, Invoice } from "@/hooks/useInvoices";
import { InvoiceCard } from "./InvoiceCard";
import { InvoiceViewer } from "./InvoiceViewer";

interface InvoicesSectionProps {
  userId: string | undefined;
}

export const InvoicesSection = ({ userId }: InvoicesSectionProps) => {
  const { data: invoices, isLoading } = useInvoices(userId);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!invoices || invoices.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Aucune facture</h3>
            <p className="text-muted-foreground">
              Vos factures apparaîtront ici après confirmation de vos réservations.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Mes Factures
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {invoices.map((invoice) => (
            <InvoiceCard
              key={invoice.id}
              invoice={invoice}
              onView={setSelectedInvoice}
            />
          ))}
        </CardContent>
      </Card>

      <InvoiceViewer
        invoice={selectedInvoice}
        open={!!selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
};
