import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, CreditCard, Headphones } from "lucide-react";
import { Link } from "react-router-dom";
import { Capacitor } from "@capacitor/core";

interface HeroOwnerProps {
  onCalculate: () => void;
  onAddCampervan: () => void;
}

const HeroOwner = ({ onCalculate, onAddCampervan }: HeroOwnerProps) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-hover to-accent py-20 md:py-32">
      <div className="container relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-4xl font-bold text-primary-foreground md:text-5xl lg:text-6xl">
            Rentabilisez votre camping-car et générez jusqu'à{" "}
            <span className="text-accent-foreground">15 000€ par an</span>
          </h1>
          <p className="mb-8 text-xl text-primary-foreground/90 md:text-2xl">
            Rejoignez 500+ propriétaires qui louent déjà sur Nomadly
          </p>

          <div className="mb-10 flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg font-semibold"
              onClick={onCalculate}
            >
              Calculer mes revenus potentiels
            </Button>
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg font-semibold"
              onClick={onAddCampervan}
            >
              Ajouter mon camping-car
            </Button>
          </div>

          {Capacitor.getPlatform() !== 'ios' && (
            <div className="mb-8">
              <Link
                to="/pricing"
                className="text-primary-foreground/80 hover:text-primary-foreground underline underline-offset-4 transition-colors font-medium"
              >
                Voir nos tarifs et avantages
              </Link>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-4">
            <Badge variant="secondary" className="px-4 py-2">
              <Shield className="mr-2 h-4 w-4" />
              Assurance tous risques incluse
            </Badge>
            <Badge variant="secondary" className="px-4 py-2">
              <CreditCard className="mr-2 h-4 w-4" />
              Paiement sécurisé
            </Badge>
            <Badge variant="secondary" className="px-4 py-2">
              <Headphones className="mr-2 h-4 w-4" />
              Support 7j/7
            </Badge>
          </div>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:30px_30px]" />
    </section>
  );
};

export default HeroOwner;
