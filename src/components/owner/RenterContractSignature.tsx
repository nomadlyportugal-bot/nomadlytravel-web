import { useState } from "react";
import { ContractSignature } from "./ContractSignature";
import { uploadSignature } from "@/lib/signature-storage";
import { useUpdateContract } from "@/hooks/useRentalContracts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, FileSignature } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface RenterContractSignatureProps {
  contract: any;
  bookingId: string;
}

export const RenterContractSignature = ({ contract, bookingId }: RenterContractSignatureProps) => {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const updateContract = useUpdateContract();

  const handleSaveSignature = async (signatureDataUrl: string) => {
    if (!user) {
      toast.error("Vous devez être connecté pour signer");
      return;
    }

    setIsSaving(true);
    try {
      // Upload signature to storage
      const signatureUrl = await uploadSignature(
        signatureDataUrl,
        bookingId,
        user.id,
        'renter'
      );

      // Update contract with renter signature
      await updateContract.mutateAsync({
        id: contract.id,
        updates: {
          renter_signature: signatureUrl,
          renter_signed_at: new Date().toISOString(),
        },
      });

      toast.success("Contrat signé avec succès !");
    } catch (error) {
      console.error("Erreur lors de la signature:", error);
      toast.error("Erreur lors de la signature du contrat");
    } finally {
      setIsSaving(false);
    }
  };

  // Si le locataire a déjà signé
  if (contract.renter_signature) {
    return (
      <Alert className="bg-green-50 border-green-200">
        <CheckCircle2 className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          Vous avez signé ce contrat le{" "}
          {new Date(contract.renter_signed_at).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </AlertDescription>
      </Alert>
    );
  }

  // Si le propriétaire n'a pas encore signé
  if (!contract.owner_signature) {
    return (
      <Alert>
        <FileSignature className="h-4 w-4" />
        <AlertDescription>
          Le propriétaire doit d'abord signer le contrat avant que vous puissiez le signer.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileSignature className="h-5 w-5 text-primary" />
          Signature du contrat
        </CardTitle>
        <CardDescription>
          Le propriétaire a signé le contrat. Veuillez apposer votre signature pour finaliser la location.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ContractSignature
          title="Votre signature"
          description="Signez ici pour accepter les termes du contrat de location"
          onSave={handleSaveSignature}
          disabled={isSaving}
        />
      </CardContent>
    </Card>
  );
};
