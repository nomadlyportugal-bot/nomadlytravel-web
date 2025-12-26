import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Euro, Zap, Heart, Star, Wifi, Thermometer, Navigation } from "lucide-react";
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

  // Mock rating - in real app, this would come from reviews
  const rating = 4.5 + Math.random() * 0.5;
  const reviewCount = Math.floor(Math.random() * 50) + 5;

  return (
    <Card 
      className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up cursor-pointer active:scale-[0.98] group"
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => navigate(`/campervans/${campervan.id}`)}
    >
      {/* Image */}
      <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
        <img
          src={imageError ? "/placeholder.svg" : (campervan.main_photo_url || "/placeholder.svg")}
          alt={`Location camping-car ${campervan.brand} ${campervan.model} ${campervan.year} - ${campervan.location_city}, ${campervan.location_country || 'Portugal'} - ${campervan.capacity} places`}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          width={800}
          height={600}
        />
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Favorite button */}
        <button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors z-10"
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart
            className={`h-5 w-5 transition-colors ${
              isFavorite ? "fill-destructive text-destructive" : "text-muted-foreground hover:text-destructive"
            }`}
          />
        </button>

        {/* Badges - Top Left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <Badge className="bg-primary text-primary-foreground text-xs">
            {campervan.year}
          </Badge>
          {campervan.is_electric && (
            <Badge className="bg-green-500 hover:bg-green-600 text-white text-xs">
              <Zap className="h-3 w-3 mr-1" />
              Électrique
            </Badge>
          )}
        </div>

        {/* Badges - Bottom */}
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {campervan.is_featured && (
            <Badge className="bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-md text-xs">
              🔥 Populaire
            </Badge>
          )}
          {campervan.is_active && (
            <Badge className="bg-green-500/90 hover:bg-green-600 text-white shadow-md text-xs backdrop-blur-sm">
              Disponible
            </Badge>
          )}
        </div>

        {/* Rating - Bottom Right */}
        <div className="absolute bottom-3 right-3">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm text-foreground shadow-md">
            <Star className="h-3 w-3 mr-1 fill-warning text-warning" />
            <span className="font-semibold">{rating.toFixed(1)}</span>
            <span className="text-muted-foreground ml-1">({reviewCount})</span>
          </Badge>
        </div>
      </div>

      {/* Content */}
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold line-clamp-1">{campervan.name}</h3>
            <p className="text-sm text-muted-foreground">
              {campervan.brand} {campervan.model}
            </p>
          </div>
        </div>

        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin size={14} className="mr-1 flex-shrink-0 text-primary" />
          <span className="text-sm truncate">{campervan.location_city}, {campervan.location_country}</span>
        </div>

        {/* Amenities icons */}
        <div className="flex items-center gap-3 mb-3 text-muted-foreground">
          <div className="flex items-center gap-1" title="Capacité">
            <Users size={14} />
            <span className="text-xs">{campervan.capacity}</span>
          </div>
          <div className="flex items-center gap-1" title="WiFi inclus">
            <Wifi size={14} />
          </div>
          <div className="flex items-center gap-1" title="Climatisation">
            <Thermometer size={14} />
          </div>
          <div className="flex items-center gap-1" title="GPS inclus">
            <Navigation size={14} />
          </div>
        </div>

        {campervan.description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2 hidden sm:block">
            {campervan.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-border">
          <div className="text-left">
            <p className="text-2xl sm:text-2xl font-bold text-primary flex items-center">
              <Euro size={18} />
              {campervan.price_per_day}
            </p>
            <p className="text-xs text-muted-foreground">par jour</p>
          </div>

          <Button 
            size="sm"
            className="h-9"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/campervans/${campervan.id}`);
            }}
          >
            Réserver
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
