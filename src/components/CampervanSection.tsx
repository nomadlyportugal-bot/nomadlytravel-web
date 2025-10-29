import { Button } from "@/components/ui/button";
import { useCampervans } from "@/hooks/useCampervans";
import CampervanCard from "./CampervanCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";

const CampervanSection = () => {
  const { data: campervans, isLoading } = useCampervans();
  const navigate = useNavigate();

  // Afficher seulement les 3 premiers camping-cars pour la page d'accueil
  const displayedCampervans = campervans?.slice(0, 3) || [];

  return (
    <section id="campervans" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">Notre Flotte de Camping-Cars</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Des véhicules soigneusement sélectionnés pour garantir confort et aventure lors de vos voyages.
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : displayedCampervans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">
              Aucun camping-car disponible pour le moment.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {displayedCampervans.map((campervan, index) => (
              <CampervanCard
                key={campervan.id}
                campervan={campervan}
                index={index}
              />
            ))}
          </div>
        )}

        <div className="text-center">
          <Button 
            size="lg" 
            variant="outline"
            onClick={() => navigate("/campervans")}
          >
            Voir tous les camping-cars
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CampervanSection;
