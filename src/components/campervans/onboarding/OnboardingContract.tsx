import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Download, Printer, CheckCircle2, Eye, ShieldCheck, Landmark, Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Capacitor } from "@capacitor/core";

interface OnboardingContractProps {
  data: {
    owner_full_name: string;
    company_name?: string;
    company_tax_id?: string;
    company_address?: string;
    email?: string;
    phone?: string;
    iban: string;
  };
  campervanId?: string;
  onConfirm?: () => Promise<void>;
  isSubmitting?: boolean;
  onClose: () => void;
}

export const OnboardingContract = ({ data, campervanId, onConfirm, isSubmitting, onClose }: OnboardingContractProps) => {
  const [hasAccepted, setHasAccepted] = useState(false);
  const currentDate = new Date().toLocaleDateString('fr-FR');

  const handlePrint = () => {
    window.print();
  };

  const handlePreview = () => {
    if (campervanId) {
      window.open(`/campervan/${campervanId}`, '_blank');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in zoom-in duration-500 pb-20">
      {/* Contract Header Card */}
      <div className="bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl border border-slate-100 space-y-12 relative overflow-hidden">
        {/* Subtle background element */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 opacity-50" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start gap-6 border-b border-slate-100 pb-10 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-slate-900">
              <div className="p-2 bg-slate-900 rounded-xl">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-black uppercase tracking-tighter">Accord de Partenariat</h2>
            </div>
            <p className="text-sm text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2">
              Nomadly <span className="text-slate-300">×</span> {data.company_name || data.owner_full_name}
            </p>
          </div>
          <div className="flex gap-3 no-print">
            <Button variant="outline" size="sm" onClick={handlePrint} className="h-11 px-5 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all font-bold">
              <Printer className="w-4 h-4 mr-2" /> Imprimer
            </Button>
            <Button variant="outline" size="sm" className="h-11 px-5 rounded-2xl border-slate-200 hover:bg-slate-50 transition-all font-bold">
              <Download className="w-4 h-4 mr-2" /> PDF
            </Button>
          </div>
        </div>

        {/* Contract Content with Serif Font for legal feel */}
        <div className="prose prose-slate max-w-none space-y-10 text-slate-800 leading-relaxed font-serif">
          <div className="text-center space-y-2 font-sans not-prose mb-12">
            <h1 className="text-2xl font-black text-slate-900 m-0">🤝 Accord de Partenariat Nomadly</h1>
            <p className="text-slate-500 font-medium italic">Interface de Gestion et de Visibilité pour la Location de Véhicules</p>
          </div>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 font-sans border-l-4 border-slate-900 pl-4">1. Parties au Contrat</h3>
            <p className="text-lg">
              Le présent accord est conclu entre la plateforme <strong>Nomadly</strong> (ci-après "la Plateforme") et :
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-8 bg-slate-50 rounded-[2rem] border border-slate-100 font-sans not-prose shadow-inner">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Propriétaire / Gérant</span>
                <p className="text-lg font-bold text-slate-900">{data.owner_full_name}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Entreprise</span>
                <p className="text-lg font-bold text-slate-900">{data.company_name || "Particulier"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Siège Fiscal</span>
                <p className="text-base font-medium text-slate-700">{data.company_address || "N/A"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">NIF / SIRET</span>
                <p className="text-base font-mono text-slate-700">{data.company_tax_id || "N/A"}</p>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 font-sans border-l-4 border-slate-900 pl-4">2. Objet du Service (Modèle SaaS)</h3>
            <p>
              Nomadly met à la disposition du Partenaire une licence d'utilisation de sa plateforme technologique pour la gestion des réservations et la promotion de sa flotte.
            </p>
            <div className="grid sm:grid-cols-2 gap-4 not-prose font-sans">
              <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-blue-900">Absence de Commission</p>
                  <p className="text-xs text-blue-700">Nomadly n'intervient pas dans la transaction et ne perçoit aucune commission.</p>
                </div>
              </div>
              <div className="p-4 bg-amber-50/50 rounded-2xl border border-amber-100 flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
                <div>
                  <p className="font-bold text-sm text-amber-900">Abonnement</p>
                  <p className="text-xs text-amber-700">
                    {Capacitor.getPlatform() === 'ios'
                      ? "Accès conditionné par un abonnement de 39 € / mois via l'App Store."
                      : "Accès conditionné par un paiement fixe de 39 € / mois."}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 font-sans border-l-4 border-slate-900 pl-4">3. Solutions d'Assurances & Partenariats</h3>
            <p className="italic text-slate-600">La sécurité est une priorité sur le marché portugais.</p>
            <p>
              <strong>Accès Partenaire :</strong> Nomadly facilite la mise en relation avec des partenaires assureurs agréés au Portugal, offrant des conditions exclusives et des tarifs négociés.
            </p>
            <p className="text-sm bg-slate-50 p-4 rounded-xl border border-slate-200">
              <strong>Exclusion de Responsabilité :</strong> Nomadly n'est ni un courtier, ni une compagnie d'assurance. Le contrat est conclu directement entre le Partenaire et l'assureur. Le Partenaire est seul responsable de garantir que son véhicule dispose d'une assurance valide.
            </p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 font-sans border-l-4 border-slate-900 pl-4">4. Flux Financiers & Obligations Fiscales</h3>
            <p>
              Conformément au modèle de gestion directe de la plateforme, <strong>100 % des revenus</strong> de la location appartiennent au Partenaire.
            </p>
            <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-4 not-prose font-sans">
              <div className="flex items-center gap-3">
                <Landmark className="w-5 h-5 text-emerald-600" />
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">IBAN de versement (Paiement Direct)</span>
                  <p className="font-mono text-emerald-900 font-bold break-all text-lg">{data.iban}</p>
                </div>
              </div>
              <p className="text-xs text-emerald-700 leading-relaxed border-t border-emerald-200 pt-3">
                <strong>Responsabilité Fiscale :</strong> Le Partenaire est seul responsable de l'émission des factures (Fatura-Recibo) auprès de ses clients finaux, conformément aux normes de l'Autorité Tributaire (AT) portugaise.
              </p>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xl font-bold text-slate-900 font-sans border-l-4 border-slate-900 pl-4">5. Limitation de Responsabilité</h3>
            <p>
              Nomadly agit exclusivement en tant que fournisseur de logiciel (SaaS). Elle n'assume aucune responsabilité en cas de dommages matériels, vols, accidents ou manquements contractuels. L'utilisation de la plateforme implique l'acceptation pleine et entière des Conditions Générales d'Utilisation.
            </p>
          </section>
        </div>

        {/* Footer Area */}
        <div className="pt-12 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-8 no-print">
          <div className="flex items-center gap-3 text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-tight">Document généré numériquement le {currentDate}</span>
          </div>
          <div className="text-right font-sans">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Signature Numérique Appliquée</p>
            <p className="font-bold text-slate-900 underline decoration-slate-300 decoration-2 underline-offset-4">{data.owner_full_name}</p>
          </div>
        </div>
      </div>

      {/* Acceptance & Actions Section */}
      <div className="max-w-2xl mx-auto space-y-6 no-print">
        <div className={cn(
          "p-6 rounded-3xl border-2 transition-all duration-300 flex items-start gap-4",
          hasAccepted ? "bg-emerald-50 border-emerald-500" : "bg-slate-50 border-slate-200"
        )}>
          <Checkbox 
            id="accept-terms" 
            checked={hasAccepted} 
            onCheckedChange={(checked) => setHasAccepted(checked as boolean)}
            className="mt-1 w-6 h-6 rounded-lg border-2 border-slate-300 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
          />
          <div className="space-y-1">
            <Label 
              htmlFor="accept-terms" 
              className="text-sm font-bold text-slate-900 leading-tight cursor-pointer"
            >
              En cliquant sur "Terminer", vous confirmez l'acceptation de cet accord et activez votre accès au Dashboard.
            </Label>
            <p className="text-xs text-slate-500">
              L'acceptation électronique a la même valeur juridique qu'une signature manuscrite.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button 
            variant="outline"
            onClick={handlePreview}
            disabled={!campervanId}
            className={cn(
              "h-14 flex-1 rounded-2xl border-slate-200 hover:border-slate-900 text-slate-900 font-bold transition-all gap-2",
              !campervanId && "opacity-50 cursor-not-allowed"
            )}
          >
            <Eye className="w-5 h-5" />
            {campervanId ? "Voir l'aperçu de l'annonce" : "Aperçu (Après signature)"}
          </Button>
          
          <Button 
            onClick={async () => {
              if (onConfirm) {
                try {
                  await onConfirm();
                  onClose();
                } catch (err) {
                  // Error handled in onConfirm via toast
                }
              } else {
                onClose();
              }
            }} 
            disabled={!hasAccepted || isSubmitting}
            className={cn(
              "h-14 flex-[2] rounded-2xl font-black text-lg shadow-xl transition-all active:scale-95 gap-2",
              hasAccepted 
                ? "bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200" 
                : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
            )}
          >
            {isSubmitting ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Enregistrement...</>
            ) : (
              <>🚀 {campervanId ? "Accéder au Dashboard" : "Signer et Publier sur Nomadly"}</>
            )}
          </Button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          .no-print { display: none !important; }
          body { background: white !important; }
          .rounded-[2.5rem] { border-radius: 0 !important; border: none !important; box-shadow: none !important; }
          .shadow-2xl { box-shadow: none !important; }
        }
      `}} />
    </div>
  );
};
