import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Euro, Zap } from "lucide-react";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";

interface CampervanCardProps {
  campervan: Campervan;
  index?: number;
}

const CampervanCard = ({ campervan, index = 0 }: CampervanCardProps) => {
  const navigate = useNavigate();

  return (
    <Card 
      className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up cursor-pointer active:scale-[0.98]"
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => navigate(`/campervans/${campervan.id}`)}
    >
      {/* Image - Optimized with descriptive alt and dimensions */}
      <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
        <img
          src={campervan.main_photo_url || "/placeholder.svg"}
          alt={`Location camping-car ${campervan.brand} ${campervan.model} ${campervan.year} - ${campervan.location_city}, ${campervan.location_country || 'Portugal'} - ${campervan.capacity} places`}
          onError={(e) => {
            e.currentTarget.src = "/placeholder.svg";
          }}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
          loading="lazy"
          decoding="async"
          width={800}
          height={600}
        />
        
        {/* Badges - Slightly smaller on mobile */}
        <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex flex-col gap-1.5 sm:gap-2">
          {campervan.is_featured && (
            <Badge className="bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-md text-xs">
              🔥 Populaire
            </Badge>
          )}
          {campervan.is_active && (
            <Badge className="bg-green-500 hover:bg-green-600 text-white shadow-md text-xs">
              ⚡ Disponible
            </Badge>
          )}
        </div>

        <Badge className="absolute top-2 sm:top-4 left-2 sm:left-4 bg-primary text-primary-foreground text-xs">
          {campervan.year}
        </Badge>
        {campervan.is_electric && (
          <Badge className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4 bg-green-500 hover:bg-green-600 text-white text-xs">
            <Zap className="h-3 w-3 mr-1" />
            Électrique
          </Badge>
        )}
      </div>

      {/* Content - Optimized padding for mobile */}
      <CardContent className="p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold mb-1 sm:mb-2 line-clamp-1">{campervan.name}</h3>
        <p className="text-sm text-muted-foreground mb-1 sm:mb-2">
          {campervan.brand} {campervan.model}
        </p>
        <div className="flex items-center text-muted-foreground mb-3 sm:mb-4">
          <MapPin size={14} className="mr-1 flex-shrink-0" />
          <span className="text-sm truncate">{campervan.location_city}, {campervan.location_country}</span>
        </div>

        {campervan.description && (
          <p className="text-sm text-muted-foreground mb-3 sm:mb-4 line-clamp-2 hidden sm:block">
            {campervan.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center">
              <Users size={16} className="mr-1" />
              {campervan.capacity}
            </span>
          </div>
          <div className="text-right">
            <p className="text-xl sm:text-2xl font-bold text-primary flex items-center">
              <Euro size={18} className="sm:w-5 sm:h-5" />
              {campervan.price_per_day}
            </p>
            <p className="text-xs text-muted-foreground">par jour</p>
          </div>
        </div>

        {/* Button - Larger touch target on mobile */}
        <Button 
          className="w-full mt-3 sm:mt-4 h-11 sm:h-10 text-base sm:text-sm" 
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/campervans/${campervan.id}`);
          }}
        >
          Réserver
        </Button>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
