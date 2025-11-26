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
      className="overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 animate-slide-up cursor-pointer"
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => navigate(`/campervans/${campervan.id}`)}
    >
      <div className="relative h-64 overflow-hidden">
        <img
          src={campervan.main_photo_url || "/placeholder.svg"}
          alt={`${campervan.brand} ${campervan.model}`}
          onError={(e) => {
            e.currentTarget.src = "/placeholder.svg";
          }}
          className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Badges d'urgence et statut */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          {campervan.is_featured && (
            <Badge className="bg-destructive hover:bg-destructive/90 text-destructive-foreground shadow-md">
              🔥 Populaire
            </Badge>
          )}
          {campervan.is_active && (
            <Badge className="bg-green-500 hover:bg-green-600 text-white shadow-md">
              ⚡ Disponible
            </Badge>
          )}
        </div>

        <Badge className="absolute top-4 left-4 bg-primary text-primary-foreground">
          {campervan.year}
        </Badge>
        {campervan.is_electric && (
          <Badge className="absolute bottom-4 left-4 bg-green-500 hover:bg-green-600 text-white">
            <Zap className="h-3 w-3 mr-1" />
            Électrique
          </Badge>
        )}
      </div>
      <CardContent className="p-6">
        <h3 className="text-xl font-bold mb-2">{campervan.name}</h3>
        <p className="text-sm text-muted-foreground mb-2">
          {campervan.brand} {campervan.model}
        </p>
        <div className="flex items-center text-muted-foreground mb-4">
          <MapPin size={16} className="mr-1" />
          <span className="text-sm">{campervan.location_city}, {campervan.location_country}</span>
        </div>

        {campervan.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {campervan.description}
          </p>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center">
              <Users size={16} className="mr-1" />
              {campervan.capacity}
            </span>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary flex items-center">
              <Euro size={20} />
              {campervan.price_per_day}
            </p>
            <p className="text-xs text-muted-foreground">par jour</p>
          </div>
        </div>

        <Button className="w-full mt-4" onClick={(e) => {
          e.stopPropagation();
          navigate(`/campervans/${campervan.id}`);
        }}>
          Réserver
        </Button>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
