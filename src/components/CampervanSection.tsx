import { Button } from "@/components/ui/button";
import { useFeaturedCampervans } from "@/hooks/useFeaturedCampervans";
import { useCampervans } from "@/hooks/useCampervans";
import CampervanCard from "./CampervanCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";

const CampervanSection = () => {
  const { data: featuredCampervans, isLoading: isLoadingFeatured } = useFeaturedCampervans();
  const { data: allCampervans, isLoading: isLoadingAll } = useCampervans();
  const navigate = useNavigate();

  const isLoading = isLoadingFeatured || isLoadingAll;

  // Fallback automatique : afficher les 6 plus récents si aucun n'est featured
  const displayedCampervans = (featuredCampervans && featuredCampervans.length > 0)
    ? featuredCampervans
    : (allCampervans?.slice(0, 6) || []);

  return (
    <section id="campervans" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">Les Plus Demandés</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Nos camping-cars coup de cœur ⭐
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
          null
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
