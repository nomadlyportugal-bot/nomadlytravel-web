import { useEffect, useRef, useState } from "react";
import { Campervan } from "@/hooks/useCampervans";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { MapPin, Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CampervansMapViewProps {
  campervans: Campervan[];
}

const CampervansMapView = ({ campervans }: CampervansMapViewProps) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const navigate = useNavigate();
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    if (!window.maplibregl) {
      console.error("MapLibre GL not found on window");
      setMapError("Impossible de charger le moteur de carte.");
      setIsMapLoading(false);
      return;
    }

    if (!mapContainerRef.current) return;

    try {
      // Style Voyager for a clean lookup
      const mapStyle = 'https://tiles.basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

      mapInstanceRef.current = new window.maplibregl.Map({
        container: mapContainerRef.current,
        style: mapStyle,
        center: [-8.2245, 39.3999], // Portugal
        zoom: 6,
        antialias: true
      });

      mapInstanceRef.current.on('load', () => {
        setIsMapLoading(false);
      });

      mapInstanceRef.current.on('error', (e: any) => {
        console.error("Map error on search page:", e);
        // Only set error if it's critical (e.g. style loading failed)
        if (e.error?.status === 401 || e.error?.status === 403) {
          setMapError("Erreur d'accès aux services de carte.");
        }
      });
    } catch (err) {
      console.error("Failed to initialize search map:", err);
      setMapError("Échec de l'initialisation de la carte.");
      setIsMapLoading(false);
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current || isMapLoading) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const bounds = new window.maplibregl.LngLatBounds();
    let hasCoords = false;

    campervans.forEach((campervan) => {
      if (campervan.latitude && campervan.longitude) {
        hasCoords = true;
        const position: [number, number] = [campervan.longitude, campervan.latitude];
        bounds.extend(position);

        // Custom HTML for the marker (Price Tag)
        const priceTag = document.createElement("div");
        priceTag.className = "price-tag cursor-pointer group";
        priceTag.innerHTML = `
          <div class="bg-emerald-600 text-white px-3 py-1 rounded-full text-xs font-black shadow-xl border-2 border-white group-hover:scale-110 transition-transform hover:bg-emerald-500">
            ${campervan.price_per_day}€
          </div>
        `;

        const popup = new window.maplibregl.Popup({
          offset: 25,
          className: 'campervan-popup',
          closeButton: false,
          maxWidth: '280px'
        }).setHTML(`
          <div class="p-0 overflow-hidden font-sans" style="cursor: pointer;">
            <img src="${campervan.main_photo_url || '/placeholder.svg'}" alt="${campervan.name}" class="w-full h-32 object-cover" />
            <div class="p-4">
              <h3 class="font-black text-sm text-slate-900 mb-1 leading-tight">${campervan.name}</h3>
              <div class="flex items-center gap-1.5 text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                <span class="flex items-center gap-1"><i class="lucide-map-pin w-3 h-3"></i> ${campervan.location_city}</span>
                <span>•</span>
                <span>${campervan.capacity} places</span>
              </div>
              <p class="text-base font-black text-emerald-600">${campervan.price_per_day}€<span class="text-[10px] font-bold text-slate-400 font-sans">/jour</span></p>
            </div>
          </div>
        `);

        // Handle click on popup to navigate
        popup.on('open', () => {
          const popupEl = popup.getElement();
          if (popupEl) {
            popupEl.addEventListener('click', () => {
              navigate(`/campervans/${campervan.id}`);
            });
          }
        });

        const marker = new window.maplibregl.Marker({ element: priceTag })
          .setLngLat(position)
          .setPopup(popup)
          .addTo(mapInstanceRef.current);

        markersRef.current.push(marker);
      }
    });

    if (hasCoords) {
      mapInstanceRef.current.fitBounds(bounds, { padding: 50, maxZoom: 14 });
    }
  }, [campervans, isMapLoading, navigate]);

  return (
    <Card className="h-[500px] md:h-[600px] overflow-hidden border-2 border-slate-200 shadow-xl relative">
      {/* Loading & Error States */}
      {isMapLoading && !mapError && (
        <div className="absolute inset-0 z-20 bg-slate-50/50 backdrop-blur-sm flex flex-col items-center justify-center">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin mb-4" />
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Chargement de la carte...</p>
        </div>
      )}

      {mapError && (
        <div className="absolute inset-0 z-30 bg-white flex flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
          <h3 className="text-lg font-black uppercase mb-2">Service indisponible</h3>
          <p className="text-sm text-slate-500 mb-6">{mapError}</p>
          <Button onClick={() => window.location.reload()} variant="outline">Réessayer</Button>
        </div>
      )}

      <div ref={mapContainerRef} className="w-full h-full" />
      
      <style>{`
        .maplibregl-popup-content {
          padding: 0;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
          border: 1px solid rgba(0,0,0,0.05);
        }
        .maplibregl-popup-tip {
          border-top-color: white !important;
        }
        .price-tag {
          transform-origin: center bottom;
        }
        .campervan-popup {
          z-index: 100 !important;
        }
      `}</style>
    </Card>
  );
};

export default CampervansMapView;
