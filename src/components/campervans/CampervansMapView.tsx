import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Campervan } from "@/hooks/useCampervans";
import { Card } from "@/components/ui/card";
import { Euro, Users, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Fix for default marker icons
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

interface CampervansMapViewProps {
  campervans: Campervan[];
}

const CampervansMapView = ({ campervans }: CampervansMapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Default center on Portugal
    const defaultCenter: [number, number] = [39.3999, -8.2245];
    const defaultZoom = 6;

    mapInstanceRef.current = L.map(mapRef.current).setView(defaultCenter, defaultZoom);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(mapInstanceRef.current);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    mapInstanceRef.current.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        mapInstanceRef.current?.removeLayer(layer);
      }
    });

    // Add markers for each campervan with coordinates
    const bounds: [number, number][] = [];

    campervans.forEach((campervan) => {
      if (campervan.latitude && campervan.longitude) {
        const position: [number, number] = [campervan.latitude, campervan.longitude];
        bounds.push(position);

        // Custom icon
        const customIcon = L.divIcon({
          className: "custom-marker",
          html: `
            <div class="relative">
              <div class="bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-bold shadow-lg whitespace-nowrap">
                ${campervan.price_per_day}€
              </div>
            </div>
          `,
          iconSize: [60, 30],
          iconAnchor: [30, 15],
        });

        const marker = L.marker(position, { icon: customIcon });

        // Popup content
        const popupContent = `
          <div class="p-2 min-w-[200px]">
            <img src="${campervan.main_photo_url || '/placeholder.svg'}" alt="${campervan.name}" class="w-full h-24 object-cover rounded-lg mb-2" />
            <h3 class="font-bold text-sm mb-1">${campervan.name}</h3>
            <p class="text-xs text-gray-600 mb-1">${campervan.brand} ${campervan.model}</p>
            <div class="flex items-center gap-2 text-xs text-gray-500 mb-2">
              <span>${campervan.location_city}</span>
              <span>•</span>
              <span>${campervan.capacity} places</span>
            </div>
            <p class="text-lg font-bold text-primary">${campervan.price_per_day}€<span class="text-xs font-normal text-gray-500">/jour</span></p>
          </div>
        `;

        marker.bindPopup(popupContent, {
          maxWidth: 250,
          className: "custom-popup",
        });

        marker.on("click", () => {
          marker.openPopup();
        });

        marker.on("popupopen", () => {
          // Add click handler to popup for navigation
          const popup = marker.getPopup();
          if (popup) {
            const popupElement = popup.getElement();
            if (popupElement) {
              popupElement.style.cursor = "pointer";
              popupElement.onclick = () => {
                navigate(`/campervans/${campervan.id}`);
              };
            }
          }
        });

        marker.addTo(mapInstanceRef.current!);
      }
    });

    // Fit bounds if we have markers
    if (bounds.length > 0) {
      mapInstanceRef.current.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 12,
      });
    }
  }, [campervans, navigate]);

  return (
    <Card className="h-[500px] md:h-[600px] overflow-hidden">
      <div ref={mapRef} className="w-full h-full" />
      <style>{`
        .custom-marker {
          background: transparent;
          border: none;
        }
        .custom-popup .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.15);
        }
        .custom-popup .leaflet-popup-tip {
          background: white;
        }
      `}</style>
    </Card>
  );
};

export default CampervansMapView;
