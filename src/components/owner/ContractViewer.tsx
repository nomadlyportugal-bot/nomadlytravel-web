import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, User, Car, Calendar, Euro } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useMemo } from "react";
import { Separator } from "@/components/ui/separator";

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
  const contractData = useMemo(() => {
    try {
      return JSON.parse(contract.terms_and_conditions);
    } catch (error) {
      console.error("Error parsing contract data:", error);
      return null;
    }
  }, [contract.terms_and_conditions]);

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
      <CardContent className="space-y-4 md:space-y-6">
        {/* Contract Content */}
        {contractData ? (
          <div className="space-y-4 md:space-y-6">
            {/* Header */}
            <div className="text-center pb-4 border-b">
              <h3 className="text-lg md:text-2xl font-bold">CONTRAT DE LOCATION DE CAMPING-CAR</h3>
              <p className="text-xs md:text-sm text-muted-foreground mt-2">
                Créé le {format(new Date(contract.created_at), "d MMMM yyyy", { locale: fr })}
              </p>
            </div>

            {/* Parties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              <div className="p-3 md:p-4 bg-muted/30 rounded-lg space-y-1">
                <div className="flex items-center gap-2 mb-2">
                  <User className="h-4 w-4 text-primary" />
                  <h4 className="font-semibold text-sm md:text-base">LE PROPRIÉTAIRE</h4>
                </div>
                <p className="text-sm md:text-base font-medium">{contractData.owner_name}</p>
                {contractData.owner_address && (
                  <p className="text-xs md:text-sm text-muted-foreground">{contractData.owner_address}</p>
                )}
                {contractData.owner_nif && (
                  <p className="text-xs md:text-sm">NIF: {contractData.owner_nif}</p>
                )}
              </div>
              
              <div className="p-3 md:p-4 bg-muted/30 rounded-lg space-y-1">
                <div className="flex items-center gap-2 mb-2">
                  <User className="h-4 w-4 text-primary" />
                  <h4 className="font-semibold text-sm md:text-base">LE LOCATAIRE</h4>
                </div>
                <p className="text-sm md:text-base font-medium">{contractData.renter_name}</p>
                {contractData.renter_address && (
                  <p className="text-xs md:text-sm text-muted-foreground">{contractData.renter_address}</p>
                )}
                {contractData.renter_nif && (
                  <p className="text-xs md:text-sm">NIF: {contractData.renter_nif}</p>
                )}
              </div>
            </div>

            <Separator />

            {/* Vehicle Info */}
            <div className="p-3 md:p-4 border rounded-lg bg-card">
              <div className="flex items-center gap-2 mb-2">
                <Car className="h-4 w-4 text-primary" />
                <h4 className="font-semibold text-sm md:text-base">VÉHICULE</h4>
              </div>
              <p className="text-sm md:text-base font-medium">{contractData.campervan_name}</p>
              <p className="text-xs md:text-sm text-muted-foreground">
                Immatriculation: {contractData.campervan_plate}
              </p>
            </div>

            {/* Rental Period */}
            <div className="p-3 md:p-4 border rounded-lg bg-card">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-primary" />
                <h4 className="font-semibold text-sm md:text-base">PÉRIODE DE LOCATION</h4>
              </div>
              <p className="text-sm md:text-base">
                Du <span className="font-medium">{contractData.start_date}</span> au{" "}
                <span className="font-medium">{contractData.end_date}</span>
              </p>
            </div>

            {/* Financial Conditions */}
            <div className="grid grid-cols-2 gap-3 md:gap-4">
              <div className="p-3 md:p-4 bg-primary/5 rounded-lg text-center">
                <Euro className="h-5 w-5 mx-auto mb-1 text-primary" />
                <p className="text-xs text-muted-foreground mb-1">Prix total</p>
                <p className="text-xl md:text-2xl font-bold">{contractData.total_price}€</p>
              </div>
              <div className="p-3 md:p-4 bg-orange-500/10 rounded-lg text-center">
                <Euro className="h-5 w-5 mx-auto mb-1 text-orange-600" />
                <p className="text-xs text-muted-foreground mb-1">Caution</p>
                <p className="text-xl md:text-2xl font-bold">{contractData.caution_amount}€</p>
              </div>
            </div>

            {/* Insurance Info */}
            {contractData.insurance_company && (
              <div className="p-3 md:p-4 border rounded-lg bg-card">
                <h4 className="font-semibold text-sm md:text-base mb-2">🛡️ ASSURANCE</h4>
                <p className="text-sm">
                  Compagnie: <span className="font-medium">{contractData.insurance_company}</span>
                </p>
                {contractData.insurance_policy_number && (
                  <p className="text-sm">
                    N° Police: <span className="font-medium">{contractData.insurance_policy_number}</span>
                  </p>
                )}
              </div>
            )}

            <Separator />

            {/* Preambule */}
            {contractData.legal_clauses?.preambule && (
              <div className="p-3 md:p-4 bg-muted/20 rounded-lg italic text-sm md:text-base text-muted-foreground">
                {contractData.legal_clauses.preambule}
              </div>
            )}

            {/* Legal Articles */}
            {contractData.legal_clauses?.articles && contractData.legal_clauses.articles.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold text-base md:text-lg">CONDITIONS GÉNÉRALES</h4>
                <div className="space-y-3 max-h-64 md:max-h-96 overflow-y-auto pr-2">
                  {contractData.legal_clauses.articles.map((article: any, index: number) => (
                    <div key={index} className="text-sm p-3 bg-muted/20 rounded-lg border-l-2 border-primary/30">
                      <p className="font-medium mb-1">
                        Article {article.number}: {article.title}
                      </p>
                      <p className="text-muted-foreground text-xs md:text-sm leading-relaxed">
                        {article.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="border rounded-md p-4 max-h-64 md:max-h-96 overflow-y-auto bg-card">
            <div
              className="prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: contract.terms_and_conditions }}
            />
          </div>
        )}

        <Separator />

        {/* Signatures Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium">Signature Propriétaire</p>
            {contract.owner_signature ? (
              <>
                <img
                  src={contract.owner_signature}
                  alt="Signature propriétaire"
                  className="border rounded-md bg-white h-16 md:h-20 w-full object-contain"
                />
                {contract.owner_signed_at && (
                  <p className="text-xs text-muted-foreground">
                    Signé le {format(new Date(contract.owner_signed_at), "d/MM/yyyy à HH:mm", { locale: fr })}
                  </p>
                )}
              </>
            ) : (
              <div className="border rounded-md bg-muted h-16 md:h-20 flex items-center justify-center">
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
                  className="border rounded-md bg-white h-16 md:h-20 w-full object-contain"
                />
                {contract.renter_signed_at && (
                  <p className="text-xs text-muted-foreground">
                    Signé le {format(new Date(contract.renter_signed_at), "d/MM/yyyy à HH:mm", { locale: fr })}
                  </p>
                )}
              </>
            ) : (
              <div className="border rounded-md bg-muted h-16 md:h-20 flex items-center justify-center">
                <p className="text-sm text-muted-foreground">Non signé</p>
              </div>
            )}
          </div>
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
