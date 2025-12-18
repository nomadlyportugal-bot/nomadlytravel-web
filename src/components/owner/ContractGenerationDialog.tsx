import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ContractSignature } from "@/components/owner/ContractSignature";
import { useContractTemplates, useUpdateContract, useRentalContracts } from "@/hooks/useRentalContracts";
import { uploadSignature } from "@/lib/signature-storage";
import { generateContractPDF } from "@/lib/contract-generator";
import { uploadContractPDF } from "@/lib/contract-storage";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { toast } from "sonner";
import { AlertCircle, FileText, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Separator } from "@/components/ui/separator";

interface ContractGenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
}

// Convert country names to ISO codes
const getCountryCode = (countryName?: string): string => {
  const countryMap: Record<string, string> = {
    'portugal': 'PT',
    'france': 'FR',
    'spain': 'ES',
    'espagne': 'ES',
    'españa': 'ES',
    'italy': 'IT',
    'italie': 'IT',
    'italia': 'IT',
    'germany': 'DE',
    'allemagne': 'DE',
    'deutschland': 'DE',
  };
  
  if (!countryName) return 'PT';
  const normalized = countryName.toLowerCase().trim();
  return countryMap[normalized] || 'PT';
};

export const ContractGenerationDialog = ({ open, onOpenChange, booking }: ContractGenerationDialogProps) => {
  const { user } = useAuth();
  const countryCode = getCountryCode(booking?.campervan?.location_country);
  const { data: templates } = useContractTemplates(countryCode);
  const { mutate: updateContract, isPending } = useUpdateContract();
  
  // Fetch existing contract for this booking
  const { data: existingContracts, isLoading: isLoadingContract } = useRentalContracts(booking?.id);
  const existingContract = existingContracts?.[0];
  
  // Fetch owner and renter profiles
  const { profile: ownerProfile } = useProfile(user?.id);
  const { profile: renterProfile } = useProfile(booking?.user_id);
  
  const [cautionAmount, setCautionAmount] = useState('1000');
  const [insuranceCompany, setInsuranceCompany] = useState('');
  const [insurancePolicyNumber, setInsurancePolicyNumber] = useState('');
  const [additionalTerms, setAdditionalTerms] = useState('');
  const [ownerSignature, setOwnerSignature] = useState('');
  const [ownerAddress, setOwnerAddress] = useState('');
  const [ownerNif, setOwnerNif] = useState('');
  const [renterAddress, setRenterAddress] = useState('');
  const [renterNif, setRenterNif] = useState('');
  const [showConfirmModify, setShowConfirmModify] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-fill fields when profiles load
  useEffect(() => {
    if (ownerProfile) {
      setOwnerAddress(ownerProfile.address || '');
      setOwnerNif(ownerProfile.nif || '');
    }
    if (renterProfile) {
      setRenterAddress(renterProfile.address || '');
      setRenterNif(renterProfile.nif || '');
    }
  }, [ownerProfile, renterProfile]);

  const isOwnerProfileIncomplete = !ownerProfile?.address || !ownerProfile?.nif;
  const isRenterProfileIncomplete = !renterProfile?.address;

  // Generate contract preview HTML
  const generateContractPreview = () => {
    if (!booking) return "";
    
    const ownerName = `${ownerProfile?.first_name || ''} ${ownerProfile?.last_name || ''}`.trim();
    const renterName = `${renterProfile?.first_name || booking.renter?.first_name || ''} ${renterProfile?.last_name || booking.renter?.last_name || ''}`.trim();
    
    return `
      <div class="space-y-4 text-sm">
        <h4 class="font-bold text-base">CONTRAT DE LOCATION DE CAMPING-CAR</h4>
        
        <div class="grid grid-cols-2 gap-4 pt-2">
          <div>
            <p class="font-semibold text-sm">Propriétaire:</p>
            <p>${ownerName || 'Non renseigné'}</p>
            <p class="text-xs opacity-70">${ownerAddress || 'Adresse non renseignée'}</p>
            <p class="text-xs opacity-70">NIF: ${ownerNif || 'Non renseigné'}</p>
          </div>
          <div>
            <p class="font-semibold text-sm">Locataire:</p>
            <p>${renterName || 'Non renseigné'}</p>
            <p class="text-xs opacity-70">${renterAddress || 'Adresse non renseignée'}</p>
            <p class="text-xs opacity-70">NIF: ${renterNif || 'Non renseigné'}</p>
          </div>
        </div>
        
        <div class="border-t pt-3 mt-3">
          <p class="font-semibold text-sm">Véhicule:</p>
          <p>${booking.campervan.name} - ${booking.campervan.license_plate}</p>
        </div>
        
        <div class="border-t pt-3 mt-3">
          <p class="font-semibold text-sm">Période de location:</p>
          <p>Du ${format(new Date(booking.start_date), "d MMMM yyyy", { locale: fr })} au ${format(new Date(booking.end_date), "d MMMM yyyy", { locale: fr })}</p>
        </div>
        
        <div class="border-t pt-3 mt-3 grid grid-cols-2 gap-4">
          <div>
            <p class="font-semibold text-sm">Prix total:</p>
            <p class="text-lg font-bold">${booking.total_price}€</p>
          </div>
          <div>
            <p class="font-semibold text-sm">Caution:</p>
            <p class="text-lg font-bold">${cautionAmount || 0}€</p>
          </div>
        </div>
        
        ${insuranceCompany && insurancePolicyNumber ? `
          <div class="border-t pt-3 mt-3">
            <p class="font-semibold text-sm">Assurance:</p>
            <p>${insuranceCompany} - ${insurancePolicyNumber}</p>
          </div>
        ` : ''}
        
        ${additionalTerms ? `
          <div class="border-t pt-3 mt-3">
            <p class="font-semibold text-sm">Conditions particulières:</p>
            <p class="whitespace-pre-wrap">${additionalTerms}</p>
          </div>
        ` : ''}
      </div>
    `;
  };

  // Handler to check if we need confirmation before generating
  const handleGenerateClick = () => {
    if (existingContract) {
      setShowConfirmModify(true);
    } else {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    if (!booking || !user || !ownerSignature) {
      toast.error("Veuillez signer le contrat");
      return;
    }

    if (!ownerProfile) {
      toast.error("Impossible de récupérer votre profil propriétaire");
      return;
    }

    if (!renterProfile && !booking.renter) {
      toast.error("Impossible de récupérer le profil du locataire");
      return;
    }

    if (!cautionAmount) {
      toast.error("Veuillez renseigner le montant de la caution");
      return;
    }

    setIsGenerating(true);
    setShowConfirmModify(false);

    try {
      // Get template
      const template = templates?.[0];
      if (!template) {
        toast.error("Modèle de contrat non trouvé");
        return;
      }

      // Validate required fields
      if (!ownerAddress || !ownerNif || !renterAddress) {
        toast.error("Veuillez remplir tous les champs obligatoires (adresses et NIF propriétaire)");
        return;
      }

      // Prepare contract data
      const contractData = {
        booking_id: booking.id,
        owner_name: `${ownerProfile?.first_name || ''} ${ownerProfile?.last_name || ''}`.trim(),
        owner_address: ownerAddress,
        owner_nif: ownerNif,
        renter_name: `${renterProfile?.first_name || booking.renter?.first_name || ''} ${renterProfile?.last_name || booking.renter?.last_name || ''}`.trim(),
        renter_address: renterAddress,
        renter_nif: renterNif,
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
      let pdfUrl: string;
      try {
        pdfUrl = await uploadContractPDF(pdfFile, booking.id, user.id);
      } catch (uploadError) {
        console.error('PDF upload error:', uploadError);
        toast.error("Erreur lors de l'upload du PDF");
        return;
      }

      // Upload signature
      let signatureUrl: string;
      try {
        signatureUrl = await uploadSignature(ownerSignature, booking.id, user.id, 'owner');
      } catch (sigError) {
        console.error('Signature upload error:', sigError);
        toast.error("Erreur lors de l'upload de la signature");
        return;
      }

      // Check if contract already exists for this booking
      try {
        const { data: existingContract } = await supabase
          .from('rental_contracts')
          .select('id')
          .eq('booking_id', booking.id)
          .maybeSingle();

        const contractPayload = {
          terms_and_conditions: JSON.stringify(contractData),
          caution_amount: parseFloat(cautionAmount),
          insurance_company: insuranceCompany,
          insurance_policy_number: insurancePolicyNumber,
          owner_signature: signatureUrl,
          owner_signed_at: new Date().toISOString(),
          contract_pdf_url: pdfUrl,
          status: 'draft' as const,
        };

        if (existingContract) {
          // Update existing contract
          const { error: updateError } = await supabase
            .from('rental_contracts')
            .update(contractPayload)
            .eq('id', existingContract.id);

          if (updateError) {
            console.error('Contract update error:', updateError);
            toast.error("Erreur lors de la mise à jour du contrat");
            return;
          }
          toast.success("Contrat mis à jour avec succès");
        } else {
          // Insert new contract
          const { error: insertError } = await supabase
            .from('rental_contracts')
            .insert([{
              booking_id: booking.id,
              ...contractPayload,
            }]);

          if (insertError) {
            console.error('Contract insert error:', insertError);
            toast.error("Erreur lors de la sauvegarde du contrat");
            return;
          }
          toast.success("Contrat généré avec succès");
        }
      } catch (dbError) {
        console.error('Database error:', dbError);
        toast.error("Erreur de base de données");
        return;
      }

      onOpenChange(false);
    } catch (error) {
      console.error('Error generating contract:', error);
      toast.error("Erreur lors de la génération du contrat");
    } finally {
      setIsGenerating(false);
    }
  };

  const getContractStatusLabel = (status: string) => {
    switch (status) {
      case 'draft': return { label: 'Brouillon', color: 'text-orange-600 bg-orange-50 border-orange-200' };
      case 'signed': return { label: 'Signé', color: 'text-green-600 bg-green-50 border-green-200' };
      case 'active': return { label: 'Actif', color: 'text-blue-600 bg-blue-50 border-blue-200' };
      case 'completed': return { label: 'Terminé', color: 'text-muted-foreground bg-muted border-muted' };
      case 'terminated': return { label: 'Résilié', color: 'text-destructive bg-destructive/10 border-destructive/20' };
      default: return { label: status, color: 'text-muted-foreground bg-muted border-muted' };
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Générer le contrat de location (optionnel)</DialogTitle>
          <DialogDescription>
            Ce contrat est optionnel. Vous pouvez choisir de gérer vos contrats en dehors de la plateforme.
            Le contrat inclut une clause d'exonération de responsabilité pour Nomadly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Existing Contract Alert */}
          {existingContract && (
            <Alert className={`border ${getContractStatusLabel(existingContract.status || 'draft').color}`}>
              <FileText className="h-4 w-4" />
              <AlertDescription>
                <div className="flex flex-col gap-1">
                  <span className="font-semibold">
                    ⚠️ Un contrat existe déjà pour cette réservation
                  </span>
                  <span className="text-sm">
                    Créé le {format(new Date(existingContract.created_at || ''), "d MMMM yyyy à HH:mm", { locale: fr })}
                  </span>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs">Statut :</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${getContractStatusLabel(existingContract.status || 'draft').color}`}>
                      {getContractStatusLabel(existingContract.status || 'draft').label}
                    </span>
                    {existingContract.owner_signed_at && (
                      <span className="text-xs flex items-center gap-1 text-green-600">
                        <CheckCircle2 className="h-3 w-3" />
                        Signé par le propriétaire
                      </span>
                    )}
                    {existingContract.renter_signed_at && (
                      <span className="text-xs flex items-center gap-1 text-green-600">
                        <CheckCircle2 className="h-3 w-3" />
                        Signé par le locataire
                      </span>
                    )}
                  </div>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Contract Preview */}
          <div className="space-y-3">
            <h3 className="font-semibold text-lg">📄 Prévisualisation du contrat</h3>
            <div 
              className="border rounded-md p-4 max-h-80 overflow-y-auto bg-muted/30"
              dangerouslySetInnerHTML={{ __html: generateContractPreview() }}
            />
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <AlertCircle className="h-3 w-3" />
              Lisez attentivement le contrat avant de signer
            </p>
          </div>

          <Separator />

          {isOwnerProfileIncomplete && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Votre profil est incomplet. Veuillez compléter votre adresse et NIF dans votre profil.
              </AlertDescription>
            </Alert>
          )}
          
          {isRenterProfileIncomplete && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Le profil du locataire est incomplet. Certaines informations devront être saisies manuellement.
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ownerAddress">Adresse du propriétaire *</Label>
              <Textarea
                id="ownerAddress"
                value={ownerAddress}
                onChange={(e) => setOwnerAddress(e.target.value)}
                placeholder="Adresse complète"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownerNif">NIF du propriétaire *</Label>
              <Input
                id="ownerNif"
                value={ownerNif}
                onChange={(e) => setOwnerNif(e.target.value)}
                placeholder="Numéro fiscal"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="renterAddress">Adresse du locataire *</Label>
              <Textarea
                id="renterAddress"
                value={renterAddress}
                onChange={(e) => setRenterAddress(e.target.value)}
                placeholder="Adresse complète"
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="renterNif">NIF du locataire (optionnel)</Label>
              <Input
                id="renterNif"
                value={renterNif}
                onChange={(e) => setRenterNif(e.target.value)}
                placeholder="Numéro fiscal (si applicable)"
              />
            </div>
          </div>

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
            onClick={handleGenerateClick}
            disabled={isPending || isGenerating || !ownerSignature || !cautionAmount}
          >
            {isGenerating ? "Génération en cours..." : existingContract ? "Modifier le contrat" : "Générer et envoyer"}
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Confirmation Dialog for modifying existing contract */}
      <AlertDialog open={showConfirmModify} onOpenChange={setShowConfirmModify}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>⚠️ Modifier le contrat existant ?</AlertDialogTitle>
            <AlertDialogDescription>
              Un contrat existe déjà pour cette réservation. 
              Cette action va le remplacer par un nouveau contrat.
              <br /><br />
              <strong>L'ancien contrat sera définitivement écrasé.</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleGenerate}>
              Confirmer la modification
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};