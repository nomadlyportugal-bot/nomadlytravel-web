import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Check } from "lucide-react";

interface FinalCTAProps {
  onCalculate: () => void;
}

const FinalCTA = ({ onCalculate }: FinalCTAProps) => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-gradient-to-br from-primary via-primary-hover to-accent">
      <div className="container">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="mb-4 text-4xl font-bold text-primary-foreground md:text-5xl">
            Prêt à rentabiliser votre camping-car ?
          </h2>
          <p className="mb-8 text-xl text-primary-foreground/90">
            Rejoignez 500+ propriétaires qui gagnent en moyenne 8 500€/an
          </p>

          <div className="mb-8 flex flex-wrap justify-center gap-4">
            <Button 
              size="lg" 
              variant="secondary"
              className="text-lg font-semibold"
              onClick={() => navigate("/add-campervan")}
            >
              Ajouter mon camping-car
            </Button>
            <Button 
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg font-semibold"
              onClick={onCalculate}
            >
              Calculer mes revenus
            </Button>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg bg-primary-foreground/10 px-4 py-2 text-sm text-primary-foreground">
            <Check className="h-4 w-4" />
            Essai gratuit jusqu'à votre 1ère réservation • 29€/mois ensuite
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
