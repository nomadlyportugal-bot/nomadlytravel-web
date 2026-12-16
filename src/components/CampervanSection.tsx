import { Button } from "@/components/ui/button";
import { useFeaturedCampervans } from "@/hooks/useFeaturedCampervans";
import { useCampervans } from "@/hooks/useCampervans";
import CampervanCard from "./CampervanCard";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useInView } from "react-intersection-observer";

const CampervanSection = () => {
  const { data: featuredCampervans, isLoading: isLoadingFeatured } = useFeaturedCampervans();
  const { data: allCampervans, isLoading: isLoadingAll } = useCampervans();
  const navigate = useNavigate();

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  const isLoading = isLoadingFeatured || isLoadingAll;
  const displayedCampervans = (featuredCampervans && featuredCampervans.length > 0)
    ? featuredCampervans.slice(0, 6)
    : (allCampervans?.slice(0, 6) || []);

  const hasFeatured = featuredCampervans && featuredCampervans.length > 0;

  return (
    <section ref={ref} id="campervans" className="py-10 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          {hasFeatured && (
            <span className="inline-flex items-center gap-2 px-3 py-1 mb-4 text-sm font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 rounded-full">
              <Sparkles className="h-4 w-4" />
              Coup de Cœur
            </span>
          )}
          <h2 className="mb-4 text-balance">
            {hasFeatured ? "Nos Véhicules Préférés" : "Découvrez Notre Flotte"}
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            {hasFeatured 
              ? "Une sélection exclusive de camping-cars d'exception"
              : "Trouvez le véhicule parfait pour votre prochaine aventure"
            }
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="h-64 w-full rounded-2xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ))}
          </div>
        ) : displayedCampervans.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              Aucun véhicule disponible pour le moment.
            </p>
            <Button variant="outline" onClick={() => navigate("/become-owner")}>
              Devenir propriétaire
            </Button>
          </div>
        ) : (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mb-12 overflow-hidden ${inView ? "animate-fade-in stagger-2" : "opacity-0"}`}>
            {displayedCampervans.map((campervan, index) => (
              <div
                key={campervan.id}
                className="hover-lift"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CampervanCard
                  campervan={campervan}
                  index={index}
                />
              </div>
            ))}
          </div>
        )}

        <div className={`text-center ${inView ? "animate-fade-in stagger-3" : "opacity-0"}`}>
          <Button 
            size="lg" 
            onClick={() => navigate("/campervans")}
            className="px-8 group"
          >
            Voir tous les camping-cars
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CampervanSection;
