import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Zap, Heart, Shield } from "lucide-react";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { EliteBadge } from "./campervans/EliteBadge";

interface CampervanCardProps {
  campervan: Campervan;
  index?: number;
  isSaleMode?: boolean;
}

const CampervanCard = ({ campervan: rawCampervan, index = 0, isSaleMode = false }: CampervanCardProps) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  // 🛡️ EMERGENCY LOCK: Force all vehicles to showcase mode for simulation
  const campervan = { ...rawCampervan, is_showcase: true };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };



  return (
    <Card
      className="overflow-hidden border-none bg-card/60 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer group rounded-3xl"
      onClick={() => navigate(`/campervans/${campervan.id}`)}
    >
      <div className="relative h-64 overflow-hidden">
        <img
          src={imageError ? "/placeholder.svg" : (campervan.main_photo_url || "/placeholder.svg")}
          alt={`${campervan.brand} ${campervan.model}`}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

        <button
          onClick={handleFavoriteClick}
          className="absolute top-4 right-4 p-2.5 flex items-center justify-center rounded-2xl bg-white/20 backdrop-blur-md border border-white/20 hover:bg-white/40 transition-all duration-300 shadow-lg active:scale-90"
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        >
          <Heart
            className={`h-5 w-5 ${isFavorite ? "fill-white text-white" : "text-white"}`}
          />
        </button>

        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {campervan.is_featured && (
            <Badge className="bg-amber-500/80 backdrop-blur-md text-white border-none text-[10px] font-bold py-1 px-2.5 rounded-full shadow-lg">
              COUP DE CŒUR
            </Badge>
          )}
          {campervan.is_electric && (
            <Badge className="bg-green-500/80 backdrop-blur-md text-white border-none text-[10px] font-bold py-1 px-2.5 rounded-full shadow-lg">
              <Zap className="h-3 w-3 mr-1" />
              ÉLECTRIQUE
            </Badge>
          )}
          {campervan.is_for_sale && (
            <Badge className="bg-amber-500/80 backdrop-blur-md text-white border-none text-[10px] font-bold py-1 px-2.5 rounded-full shadow-lg">
              À VENDRE
            </Badge>
          )}
          {campervan.is_fleet && (
            <Badge className="bg-primary backdrop-blur-md text-white border-none text-[10px] font-bold py-1 px-2.5 rounded-full shadow-lg">
              FLOTTE NOMADLY
            </Badge>
          )}
          {campervan.is_showcase && (
            <Badge className="bg-blue-500/80 backdrop-blur-md text-white border-none text-[10px] font-bold py-1 px-2.5 rounded-full shadow-lg">
              BIENTÔT
            </Badge>
          )}
        </div>


      </div>

      <CardContent className="p-4 sm:p-6">
        {campervan.is_elite_host && <EliteBadge className="mb-2" />}
        <div className="flex justify-between items-start mb-4">
          <div className="space-y-1">
            <h3 className="font-bold text-lg md:text-xl leading-tight group-hover:text-primary transition-colors duration-300 line-clamp-1">
              {campervan.name}
            </h3>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <MapPin size={14} className="text-primary/70" />
              <span className="text-sm font-medium">{campervan.location_city}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-baseline gap-0.5">
              <span className="text-xl md:text-2xl font-black text-primary">
                {isSaleMode ? campervan.sale_price?.toLocaleString() : campervan.price_per_day}€
              </span>
              {!isSaleMode && <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">/j</span>}
            </div>
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">
              {isSaleMode ? "Prix de vente" : "Assurance incluse"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-muted/50">
          <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Users size={16} className="text-primary/60" />
              <span className="text-sm font-bold">{campervan.capacity}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield size={16} className="text-primary/60" />
              <span className="text-sm font-bold uppercase tracking-tighter">Gold</span>
            </div>
          </div>

          <Button
            className="rounded-2xl px-6 font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 scale-100 hover:scale-105 active:scale-95"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/campervans/${campervan.id}`);
            }}
          >
            {isSaleMode ? "Acheter" : (campervan.is_showcase ? "Détails" : "Réserver")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
