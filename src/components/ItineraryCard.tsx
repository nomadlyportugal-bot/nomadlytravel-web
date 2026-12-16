import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, TrendingUp, Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { ItineraryWithStops } from "@/hooks/useItineraries";

interface ItineraryCardProps {
  itinerary: ItineraryWithStops;
  index?: number;
}

const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "easy":
      return "bg-green-500/10 text-green-700 border-green-500/20";
    case "moderate":
      return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    case "hard":
      return "bg-red-500/10 text-red-700 border-red-500/20";
    default:
      return "bg-muted";
  }
};

const getDifficultyLabel = (difficulty: string) => {
  switch (difficulty) {
    case "easy":
      return "Facile";
    case "moderate":
      return "Modéré";
    case "hard":
      return "Difficile";
    default:
      return difficulty;
  }
};

const ItineraryCard = ({ itinerary, index = 0 }: ItineraryCardProps) => {
  const navigate = useNavigate();

  return (
    <Card
      className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up cursor-pointer"
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => navigate(`/itineraries/${itinerary.slug || itinerary.id}`)}

    >
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-primary/20 to-primary/5">
        <img
          src={itinerary.cover_photo_url || `https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80`}
          alt={`Itinéraire road trip ${itinerary.title} - ${itinerary.duration_days} jours au Portugal - ${itinerary.stops?.length || 0} étapes`}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          width={800}
          height={400}
        />
        {itinerary.is_featured && (
          <Badge className="absolute top-4 left-4 bg-primary">
            ⭐ Recommandé
          </Badge>
        )}
        <div className="absolute top-4 right-4">
          <Button
            size="icon"
            variant="secondary"
            className="rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              // Favorite toggle logic here when ready
            }}
          >
            <Heart className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <CardContent className="p-6">
        <h3 className="text-xl font-bold mb-2 line-clamp-1">{itinerary.title}</h3>
        
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {itinerary.description}
        </p>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="outline" className={getDifficultyColor(itinerary.difficulty)}>
            <TrendingUp className="h-3 w-3 mr-1" />
            {getDifficultyLabel(itinerary.difficulty)}
          </Badge>
          <Badge variant="outline">
            <Calendar className="h-3 w-3 mr-1" />
            {itinerary.duration_days} jours
          </Badge>
          <Badge variant="outline">
            <MapPin className="h-3 w-3 mr-1" />
            {itinerary.stops?.length || 0} étapes
          </Badge>
        </div>

        {itinerary.tags && itinerary.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {itinerary.tags.slice(0, 3).map((tag, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {itinerary.tags.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{itinerary.tags.length - 3}
              </Badge>
            )}
          </div>
        )}

        {itinerary.total_distance_km && (
          <p className="text-sm text-muted-foreground">
            Distance totale: {itinerary.total_distance_km} km
          </p>
        )}

        <Button
          className="w-full mt-4"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/itineraries/${itinerary.slug || itinerary.id}`);

          }}
        >
          Voir l'itinéraire
        </Button>
      </CardContent>
    </Card>
  );
};

export default ItineraryCard;
