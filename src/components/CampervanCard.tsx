import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, MapPin, Zap, Heart, Shield, CheckCircle2, Bed } from "lucide-react";
import { Campervan } from "@/hooks/useCampervans";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

interface CampervanCardProps {
  campervan: Campervan;
  index?: number;
  isSaleMode?: boolean;
}

const CampervanCard = ({ campervan: rawCampervan, index = 0, isSaleMode = false }: CampervanCardProps) => {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Unified data structure (consistent with "Produit Fini" standards)
  const campervan = { ...rawCampervan, is_showcase: rawCampervan.is_showcase || false };

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFavorite(!isFavorite);
  };

  return (
    <Card
      className="w-full max-w-full overflow-hidden border border-slate-100 bg-white shadow-xl shadow-slate-200/40 hover:shadow-2xl transition-all duration-700 cursor-pointer group rounded-2xl sm:rounded-[2rem]"
      onClick={() => navigate(`/campervans/${campervan.slug || campervan.id}`)}

    >
      <div className="relative h-48 sm:h-56 md:h-64 overflow-hidden">
        <img
          src={imageError ? "/placeholder.svg" : (campervan.main_photo_url || "/placeholder.svg")}
          alt={`${campervan.brand} ${campervan.model}`}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
          loading="lazy"
        />

        {/* High Contrast Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />

        <button
          onClick={handleFavoriteClick}
          className="absolute top-4 right-4 p-2.5 flex items-center justify-center rounded-xl bg-white/90 backdrop-blur-md border border-slate-200 text-slate-900 hover:bg-white transition-all shadow-sm active:scale-90"
        >
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-slate-900" : ""}`} />
        </button>

        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {campervan.is_featured && (
            <Badge className="bg-slate-900 text-white border-none text-[9px] font-bold py-1 px-3 rounded-full uppercase tracking-widest shadow-lg">
              Sélection
            </Badge>
          )}
          {campervan.is_fleet && (
            <Badge className="bg-white text-slate-900 border border-slate-200 text-[9px] font-bold py-1 px-3 rounded-full uppercase tracking-widest shadow-sm">
              Flotte Certifiée
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6">
        <div className="flex justify-between items-start gap-2">
          <div className="space-y-1 min-w-0 flex-1">
            <h3 className="font-bold text-base sm:text-xl text-slate-900 tracking-tight leading-tight group-hover:text-slate-600 transition-colors line-clamp-1">
              {campervan.name}
            </h3>
            <div className="flex items-center gap-1.5 text-slate-400">
              <MapPin size={10} className="shrink-0" />
              <span className="text-[10px] font-bold uppercase tracking-wider truncate">{campervan.location_city}</span>
            </div>
          </div>
          <div className="text-right shrink-0 min-w-[70px]">
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">
              {isSaleMode ? "Prix ferme" : "À partir de"}
            </p>
            <div className="flex items-baseline gap-0.5 justify-end">
              <span className="text-xl sm:text-2xl font-black text-slate-900 tabular-nums">
                {isSaleMode ? campervan.sale_price?.toLocaleString() : campervan.price_per_day}€
              </span>
              {!isSaleMode && <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">/j</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 sm:pt-5 border-t border-slate-100">
          <div className="flex items-center gap-3 sm:gap-4 text-slate-500">
            <div className="flex items-center gap-1">
              <Users size={12} className="text-slate-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold">{campervan.capacity}</span>
            </div>
            <div className="flex items-center gap-1">
              <Bed size={12} className="text-slate-400 shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold">{(campervan as any).bed_count || campervan.capacity}</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle2 size={12} className="text-slate-400 shrink-0" />
              <span className="text-[9px] font-bold uppercase tracking-widest hidden sm:inline">Certifié</span>
            </div>
          </div>

          <Button
            className={`h-10 rounded-xl px-4 sm:px-8 text-white text-sm font-bold transition-all shadow-none shrink-0 ${
              campervan.external_booking_url ? "bg-amber-600 hover:bg-amber-700" : "bg-slate-900 hover:bg-slate-800"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              if (campervan.external_booking_url && !isSaleMode) {
                window.open(campervan.external_booking_url, '_blank', 'noopener,noreferrer,nofollow');
              } else {
                navigate(`/campervans/${campervan.slug || campervan.id}`);
              }
            }}
          >
            {isSaleMode ? "Acheter" : campervan.external_booking_url ? "Réserver" : "Détails"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanCard;
