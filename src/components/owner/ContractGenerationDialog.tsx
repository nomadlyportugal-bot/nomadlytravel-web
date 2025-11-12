import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ContractSignature } from "@/components/owner/ContractSignature";
import { useContractTemplates, useUpdateContract } from "@/hooks/useRentalContracts";
import { uploadSignature } from "@/lib/signature-storage";
import { generateContractPDF } from "@/lib/contract-generator";
import { uploadContractPDF } from "@/lib/contract-storage";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface ContractGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
}

export const ContractGenerationDialog = ({ open, onOpenChange, booking }: ContractGenerationDialogProps) => {
  const { user } = useAuth();
  const { data: templates } = useContractTemplates(booking?.campervan?.location_country || 'PT');
  const { mutate: updateContract, isPending } = useUpdateContract();
  
  const [cautionAmount, setCautionAmount] = useState('1000');
  const [insuranceCompany, setInsuranceCompany] = useState('');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState('');
  const [additionalTerms, setAdditionalTerms] = useState('');
  const [ownerSignature, setOwnerSignature] = useState('');

  const handleGenerate = async () => {
    if (!booking || !user || !ownerSignature) {
      toast.error("Veuillez signer le contrat");
      return;
    }

    try {
      // Get template
      const template = templates?.[0];
      if (!template) {
        toast.error("Modèle de contrat non trouvé");
        return;
      }

      // Prepare contract data
      const contractData = {
        booking_id: booking.id,
        owner_name: `${booking.campervan.owner.first_name} ${booking.campervan.owner.last_name}`,
        renter_name: `${booking.renter.first_name} ${booking.renter.last_name}`,
        campervan_name: booking.campervan.name,
        campervan_plate: booking.campervan.license_plate,
        start_date: booking.start_date,
        end_date: booking.end_date,
        total_price: booking.total_price,
        caution_amount: cautionAmount,
        insurance_company: insuranceCompany,
        insurance_policy_number: insurancePolicyNumber,
        legal_clauses: template.legal_clauses,
        additional_terms: additionalTerms,
      };

      // Generate PDF
      const pdfBlob = await generateContractPDF(contractData);
      const pdfFile = new File([pdfBlob], `contract_${booking.id}.pdf`, { type: 'application/pdf' });

      // Upload PDF
      const pdfUrl = await uploadContractPDF(pdfFile, booking.id, user.id);

      // Upload signature
      const signatureUrl = await uploadSignature(ownerSignature, booking.id, user.id, 'owner');

      // Create contract in database
      const { error: insertError } = await supabase
        .from('rental_contracts')
        .insert([{
          booking_id: booking.id,
          terms_and_conditions: JSON.stringify(contractData),
          caution_amount: parseFloat(cautionAmount),
          insurance_company: insuranceCompany,
          insurance_policy_number: insurancePolicyNumber,
          owner_signature: signatureUrl,
          owner_signed_at: new Date().toISOString(),
          contract_pdf_url: pdfUrl,
          status: 'draft' as const,
        }]);

      if (insertError) throw insertError;

      toast.success("Contrat généré avec succès");
      onOpenChange(false);
    } catch (error) {
      console.error('Error generating contract:', error);
      toast.error("Erreur lors de la génération du contrat");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Générer le contrat de location</DialogTitle>
          <DialogDescription>
            {booking?.campervan?.name} - Réservation #{booking?.id?.slice(0, 8).toUpperCase()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Caution */}
          <div>
            <Label htmlFor="caution">Montant de la caution (€) *</Label>
            <Input
              id="caution"
              type="number"
              value={cautionAmount}
              onChange={(e) => setCautionAmount(e.target.value)}
              placeholder="1000"
            />
          </div>

          {/* Insurance */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="insurance_company">Compagnie d'assurance</Label>
              <Input
                id="insurance_company"
                value={insuranceCompany}
                onChange={(e) => setInsuranceCompany(e.target.value)}
                placeholder="Ex: Allianz"
              />
            </div>
            <div>
              <Label htmlFor="insurance_policy">Numéro de police d'assurance</Label>
              <Input
                id="insurance_policy"
                value={insurancePolicyNumber}
                onChange={(e) => setInsurancePolicyNumber(e.target.value)}
                placeholder="Ex: POL123456"
              />
            </div>
          </div>

          {/* Additional Terms */}
          <div>
            <Label htmlFor="additional_terms">Conditions supplémentaires</Label>
            <Textarea
              id="additional_terms"
              value={additionalTerms}
              onChange={(e) => setAdditionalTerms(e.target.value)}
              placeholder="Conditions spécifiques à cette location..."
              rows={4}
            />
          </div>

          {/* Owner Signature */}
          <div>
            <Label>Votre signature (Propriétaire) *</Label>
            <ContractSignature
              title="Signature du propriétaire"
              description="Signez pour générer le contrat"
              onSave={setOwnerSignature}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleGenerate}
            disabled={isPending || !ownerSignature || !cautionAmount}
          >
            Générer et envoyer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};