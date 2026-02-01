import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Euro, Zap, Heart, Star } from "lucide-react";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface CampervanCardProps {
  campervan: Campervan;
  index?: number;
}

const CampervanCard = ({ campervan, index = 0 }: CampervanCardProps) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  const rating = 4.5 + Math.random() * 0.5;
  const reviewCount = Math.floor(Math.random() * 50) + 5;

  return (
    <Card 
      className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer group"
      onClick={() => navigate(`/campervans/${campervan.id}`)}
    >
      <div className="relative h-48 md:h-52 overflow-hidden">
        <img
          src={imageError ? "/placeholder.svg" : (campervan.main_photo_url || "/placeholder.svg")}
          alt={`${campervan.brand} ${campervan.model}`}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-3 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors touch-manipulation active:scale-95"
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart
            className={`h-5 w-5 ${isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground"}`}
          />
        </button>

        <div className="absolute top-3 left-3 flex gap-1.5">
          {campervan.is_electric && (
            <Badge className="bg-green-500 text-white text-xs px-2">
              <Zap className="h-3 w-3" />
            </Badge>
          )}
        </div>

        <div className="absolute bottom-3 right-3">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm text-xs">
            <Star className="h-3 w-3 mr-1 fill-warning text-warning" />
            {rating.toFixed(1)}
            <span className="text-muted-foreground ml-1">({reviewCount})</span>
          </Badge>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="mb-2">
          <h3 className="font-semibold text-base line-clamp-1">{campervan.name}</h3>
          <p className="text-sm text-muted-foreground">{campervan.brand} {campervan.model}</p>
        </div>

        <div className="flex items-center gap-3 text-muted-foreground text-sm mb-3">
          <span className="flex items-center gap-1">
            <MapPin size={14} className="text-primary" />
            {campervan.location_city}
          </span>
          <span className="flex items-center gap-1">
            <Users size={14} />
            {campervan.capacity}
          </span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t">
          <div>
            <p className="text-xl font-bold text-primary flex items-center">
              <Euro size={16} />
              {campervan.price_per_day}
              <span className="text-xs font-normal text-muted-foreground ml-1">/jour</span>
            </p>
          </div>

          <Button 
            size="lg"
            className="min-h-[44px] min-w-[80px] touch-manipulation active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/campervans/${campervan.id}`);
            }}
          >
            Voir
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
