import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface ContractViewerProps {
  contract: {
    id: string;
    status: string;
    terms_and_conditions: string;
    owner_signature: string | null;
    renter_signature: string | null;
    owner_signed_at: string | null;
    renter_signed_at: string | null;
    contract_pdf_url: string | null;
    created_at: string;
  };
  onDownload?: () => void;
}

export const ContractViewer = ({ contract, onDownload }: ContractViewerProps) => {
  const getStatusBadge = () => {
    switch (contract.status) {
      case "draft":
        return <Badge variant="secondary">Brouillon</Badge>;
      case "pending_signatures":
        return <Badge variant="default">En attente de signatures</Badge>;
      case "signed":
        return <Badge className="bg-green-600">Signé</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Annulé</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Contrat de location
            </CardTitle>
            <CardDescription>
              Créé le {format(new Date(contract.created_at), "d MMMM yyyy", { locale: fr })}
            </CardDescription>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Signatures Status */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Signature Propriétaire</p>
            {contract.owner_signature ? (
              <>
                <img
                  src={contract.owner_signature}
                  alt="Signature propriétaire"
                  className="border rounded-md bg-white h-20 w-full object-contain"
                />
                {contract.owner_signed_at && (
                  <p className="text-xs text-muted-foreground">
                    Signé le {format(new Date(contract.owner_signed_at), "d/MM/yyyy à HH:mm", { locale: fr })}
                  </p>
                )}
              </>
            ) : (
              <div className="border rounded-md bg-muted h-20 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Non signé</p>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Signature Locataire</p>
            {contract.renter_signature ? (
              <>
                <img
                  src={contract.renter_signature}
                  alt="Signature locataire"
                  className="border rounded-md bg-white h-20 w-full object-contain"
                />
                {contract.renter_signed_at && (
                  <p className="text-xs text-muted-foreground">
                    Signé le {format(new Date(contract.renter_signed_at), "d/MM/yyyy à HH:mm", { locale: fr })}
                  </p>
                )}
              </>
            ) : (
              <div className="border rounded-md bg-muted h-20 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Non signé</p>
              </div>
            )}
          </div>
        </div>

        {/* Contract Content */}
        <div className="border rounded-md p-4 max-h-96 overflow-y-auto bg-card">
          <div
            className="prose prose-sm dark:prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: contract.terms_and_conditions }}
          />
        </div>

        {/* Actions */}
        {contract.contract_pdf_url && (
          <Button onClick={onDownload} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Télécharger le PDF
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
