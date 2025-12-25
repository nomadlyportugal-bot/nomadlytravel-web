import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { FileText, Download, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Invoice } from "@/hooks/useInvoices";

interface InvoiceCardProps {
  invoice: Invoice;
  onView: (invoice: Invoice) => void;
}

export const InvoiceCard = ({ invoice, onView }: InvoiceCardProps) => {
  const statusColors: Record<string, string> = {
    issued: "bg-blue-100 text-blue-800",
    sent: "bg-yellow-100 text-yellow-800",
    paid: "bg-green-100 text-green-800",
  };

  const statusLabels: Record<string, string> = {
    issued: "Émise",
    sent: "Envoyée",
    paid: "Payée",
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium">{invoice.invoice_number}</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(invoice.issued_at), "d MMMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Badge className={statusColors[invoice.status] || statusColors.issued}>
              {statusLabels[invoice.status] || invoice.status}
            </Badge>
            
            <p className="font-bold text-lg">
              {invoice.total.toFixed(2)} €
            </p>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(invoice)}
              >
                <Eye className="h-4 w-4 mr-1" />
                Voir
              </Button>
            </div>
          </div>
        </div>

        {invoice.items.length > 0 && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-sm text-muted-foreground">
              {invoice.items[0].description}
              {invoice.items.length > 1 && ` +${invoice.items.length - 1} autre(s)`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
