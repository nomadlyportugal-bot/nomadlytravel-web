import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Leaf } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useItineraries } from "@/hooks/useItineraries";
import { getDifficultyLabel } from "@/lib/itinerary-utils";
import { useNavigate } from "react-router-dom";

const ItinerarySection = () => {
  const { data: itineraries, isLoading } = useItineraries();
  const navigate = useNavigate();

  // Afficher seulement les 3 premiers itinéraires pour la page d'accueil
  const displayedItineraries = itineraries?.slice(0, 3) || [];
  return (
    <div id="itineraries" className="relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4 text-balance">Itinéraires Thématiques</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Des parcours conçus avec passion pour vous faire découvrir les plus beaux endroits en respectant la nature.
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
        ) : displayedItineraries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">
              Aucun itinéraire disponible pour le moment.
            </p>
            <Button onClick={() => navigate("/itineraries/create")}>
              Créer un itinéraire
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {displayedItineraries.map((itinerary, index) => (
            <Card 
              key={itinerary.id}
              className="overflow-hidden bg-white/50 backdrop-blur-md border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-44 overflow-hidden">
                <img
                  src={itinerary.cover_photo_url || "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800"}
                  alt={`Paysage de l'itinéraire ${itinerary.title}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  loading="lazy"
                />
                {itinerary.eco_score && (
                  <div className="absolute top-4 right-4 bg-primary text-primary-foreground px-2 py-0.5 rounded-full flex items-center gap-1 text-xs">
                    <Leaf size={12} />
                    <span className="font-bold">{itinerary.eco_score}%</span>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="text-lg font-bold mb-1 line-clamp-1">{itinerary.title}</h3>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                  {itinerary.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-3">
                  {itinerary.tags?.slice(0, 2).map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-[9px] px-2 py-0">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="space-y-1.5 text-[11px] text-muted-foreground mb-4">
                  <div className="flex items-center">
                    <Clock size={14} className="mr-2" />
                    <span>{itinerary.duration_days} jours{itinerary.total_distance_km && ` • ${itinerary.total_distance_km} km`}</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin size={14} className="mr-2" />
                    <span>Difficulté: {getDifficultyLabel(itinerary.difficulty)}</span>
                  </div>
                </div>

                <Button 
                   size="sm"
                  className="w-full h-9 text-xs font-bold"
                  onClick={() => navigate(`/itineraries/${itinerary.id}`)}
                >
                  Voir l'itinéraire
                </Button>
              </CardContent>
            </Card>
            ))}
          </div>
        )}

        <div className="text-center">
          <Button 
            size="lg" 
            variant="outline"
            className="bg-white/50 backdrop-blur-sm border-white/20"
            onClick={() => navigate("/itineraries")}
          >
            Explorer tous les itinéraires
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ItinerarySection;
