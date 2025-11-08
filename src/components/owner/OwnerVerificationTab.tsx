import { DocumentUpload } from "./DocumentUpload";
import { TermsAcceptance } from "./TermsAcceptance";
import { useOwnerDocuments } from "@/hooks/useOwnerDocuments";
import { useTermsAcceptance } from "@/hooks/useTermsAcceptance";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, AlertTriangle } from "lucide-react";

interface OwnerVerificationTabProps {
  userId: string;
}

export const OwnerVerificationTab = ({ userId }: OwnerVerificationTabProps) => {
  const { isVerified } = useOwnerDocuments(userId);
  const { termsAccepted } = useTermsAcceptance(userId);

  const allVerified = isVerified && termsAccepted;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Vérification du propriétaire</h2>
        <p className="text-muted-foreground">
          Pour publier votre camping-car, vous devez compléter les étapes de vérification ci-dessous.
        </p>
      </div>

      {allVerified && (
        <Alert className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
          <CheckCircle2 className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-900 dark:text-green-100">
            Compte vérifié !
          </AlertTitle>
          <AlertDescription className="text-green-700 dark:text-green-300">
            Votre compte est vérifié. Vous pouvez maintenant ajouter et publier vos camping-cars.
          </AlertDescription>
        </Alert>
      )}

      {!allVerified && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Vérification requise</AlertTitle>
          <AlertDescription>
            Complétez toutes les étapes ci-dessous pour activer votre compte propriétaire.
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Documents à fournir</h3>
        
        <DocumentUpload
          ownerId={userId}
          documentType="carte_grise"
          title="Carte grise du véhicule"
          description="Document officiel d'immatriculation de votre camping-car (obligatoire)"
        />
        
        <DocumentUpload
          ownerId={userId}
          documentType="identity"
          title="Pièce d'identité"
          description="Carte d'identité ou passeport en cours de validité (obligatoire)"
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Conditions générales</h3>
        <TermsAcceptance userId={userId} />
      </div>
    </div>
  );
};
