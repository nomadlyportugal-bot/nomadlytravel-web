import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Search, Smartphone } from "lucide-react";

const FinalCTA = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 bg-gradient-to-br from-primary via-primary-hover to-accent">
      <div className="container">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="mb-4 text-4xl md:text-5xl font-bold text-primary-foreground">
            Prêt à Créer Votre Légende ?
          </h2>
          <p className="mb-4 text-xl text-primary-foreground/90">
            Rejoignez 50,000+ aventuriers qui ont déjà vécu l'expérience
          </p>
          <p className="mb-8 text-lg text-primary-foreground/80">
            Plus de 500 camping-cars vous attendent à travers l'Europe
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg gap-2"
              onClick={() => navigate("/campervans")}
            >
              <Search className="h-5 w-5" />
              Trouver mon camping-car
            </Button>
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg gap-2"
              onClick={() => navigate("/contact")}
            >
              <Smartphone className="h-5 w-5" />
              Nous contacter
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
