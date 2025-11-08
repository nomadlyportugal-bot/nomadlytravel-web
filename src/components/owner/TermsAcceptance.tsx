import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle } from "lucide-react";
import { useTermsAcceptance } from "@/hooks/useTermsAcceptance";

interface TermsAcceptanceProps {
  userId: string;
}

export const TermsAcceptance = ({ userId }: TermsAcceptanceProps) => {
  const [accepted, setAccepted] = useState(false);
  const { termsAccepted, acceptTerms, isAccepting } = useTermsAcceptance(userId);

  if (termsAccepted) {
    return (
      <Card className="p-6 bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-green-500">
            <AlertTriangle className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-green-900 dark:text-green-100">
              Conditions générales acceptées
            </h3>
            <p className="text-sm text-green-700 dark:text-green-300">
              Vous avez accepté nos conditions générales d'utilisation.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-semibold text-lg mb-2">
              Conditions Générales d'Utilisation
            </h3>
            <p className="text-sm text-muted-foreground">
              Veuillez lire et accepter nos conditions générales avant de publier votre camping-car.
            </p>
          </div>
        </div>

        <ScrollArea className="h-64 w-full rounded-md border p-4">
          <div className="space-y-4 text-sm">
            <section>
              <h4 className="font-semibold mb-2">1. Responsabilité de la plateforme</h4>
              <p className="text-muted-foreground">
                Nomadly est une plateforme de mise en relation entre propriétaires de camping-cars et voyageurs. 
                <strong className="text-foreground"> Nomadly n'est en aucun cas responsable des dommages, accidents, 
                litiges ou tout autre incident</strong> pouvant survenir avant, pendant ou après la location.
              </p>
            </section>

            <section>
              <h4 className="font-semibold mb-2">2. Responsabilité du propriétaire</h4>
              <p className="text-muted-foreground">
                En tant que propriétaire, <strong className="text-foreground">vous êtes seul responsable de votre véhicule</strong>, 
                de son entretien, de son assurance et de sa conformité aux normes de sécurité. Vous êtes également 
                responsable de la vérification de l'identité et du permis de conduire du locataire.
              </p>
            </section>

            <section>
              <h4 className="font-semibold mb-2">3. Assurance obligatoire</h4>
              <p className="text-muted-foreground">
                Vous devez disposer d'une assurance tous risques couvrant la location de votre véhicule à des tiers. 
                Nomadly ne fournit aucune assurance et décline toute responsabilité en cas de sinistre.
              </p>
            </section>

            <section>
              <h4 className="font-semibold mb-2">4. Vérification des documents</h4>
              <p className="text-muted-foreground">
                Vous vous engagez à fournir des documents authentiques (carte grise, pièce d'identité) pour la 
                vérification de votre profil. Tout faux document entraînera la suspension définitive de votre compte.
              </p>
            </section>

            <section>
              <h4 className="font-semibold mb-2">5. Frais de service</h4>
              <p className="text-muted-foreground">
                Nomadly prélève une commission sur chaque réservation confirmée. Les modalités détaillées sont 
                disponibles dans notre grille tarifaire.
              </p>
            </section>

            <section>
              <h4 className="font-semibold mb-2">6. Résiliation</h4>
              <p className="text-muted-foreground">
                Nomadly se réserve le droit de suspendre ou supprimer tout compte ne respectant pas ces conditions 
                générales, sans préavis ni indemnité.
              </p>
            </section>
          </div>
        </ScrollArea>

        <div className="flex items-center space-x-2 p-4 bg-muted/50 rounded-lg">
          <Checkbox 
            id="terms" 
            checked={accepted}
            onCheckedChange={(checked) => setAccepted(checked === true)}
          />
          <label
            htmlFor="terms"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            J'ai lu et j'accepte les conditions générales d'utilisation. Je comprends que Nomadly 
            n'est pas responsable en cas de dommages ou litiges liés à la location de mon véhicule.
          </label>
        </div>

        <Button 
          onClick={() => acceptTerms()}
          disabled={!accepted || isAccepting}
          className="w-full"
          size="lg"
        >
          {isAccepting ? "Validation en cours..." : "Accepter et continuer"}
        </Button>
      </div>
    </Card>
  );
};
