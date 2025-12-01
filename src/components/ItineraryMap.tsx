import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin } from "lucide-react";
import { useEffect } from "react";

// Fix for default marker icons in React-Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// Custom icons
const createStopIcon = (number: number) => {
  return L.divIcon({
    className: "custom-stop-marker",
    html: `
      <div style="
        background: hsl(var(--primary));
        border: 3px solid white;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: bold;
        font-size: 16px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">
        ${number}
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });
};

const campingIcon = L.divIcon({
  className: "custom-camping-marker",
  html: `
    <div style="
      background: hsl(var(--secondary));
      border: 2px solid white;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 16px;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    ">
      🚐
    </div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15],
});

interface Stop {
  id: string;
  place_name: string;
  description?: string;
  latitude: number;
  longitude: number;
  stop_order: number;
  suggested_duration_hours?: number;
  activities?: string[];
  camping_spots?: Array<{
    name: string;
    type: string;
    services: string;
  }>;
}

interface ItineraryMapProps {
  stops: Stop[];
  height?: string;
}

// Component to fit bounds after map loads
const FitBounds = ({ stops }: { stops: Stop[] }) => {
  const map = useMap();

  useEffect(() => {
    if (stops.length > 0) {
      const bounds = L.latLngBounds(
        stops.map(stop => [stop.latitude, stop.longitude])
      );
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [stops, map]);

  return null;
};

export default function ItineraryMap({ stops, height = "500px" }: ItineraryMapProps) {
  if (!stops || stops.length === 0) {
    return (
      <div 
        className="bg-muted rounded-lg flex items-center justify-center"
        style={{ height }}
      >
        <div className="text-center text-muted-foreground">
          <MapPin className="h-12 w-12 mx-auto mb-2" />
          <p>Aucune étape à afficher</p>
        </div>
      </div>
    );
  }

  // Calculate center point
  const centerLat = stops.reduce((sum, stop) => sum + stop.latitude, 0) / stops.length;
  const centerLng = stops.reduce((sum, stop) => sum + stop.longitude, 0) / stops.length;

  // Create polyline coordinates
  const polylinePositions: [number, number][] = stops
    .sort((a, b) => a.stop_order - b.stop_order)
    .map(stop => [stop.latitude, stop.longitude]);

  return (
    <div className="rounded-lg overflow-hidden border border-border shadow-lg" style={{ height }}>
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={8}
        style={{ height: "100%", width: "100%" }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Route line */}
        <Polyline
          positions={polylinePositions}
          color="hsl(var(--primary))"
          weight={4}
          opacity={0.7}
        />

        {/* Stop markers */}
        {stops.map((stop, index) => (
          <Marker
            key={stop.id}
            position={[stop.latitude, stop.longitude]}
            icon={createStopIcon(stop.stop_order)}
          >
            <Popup maxWidth={300} className="custom-popup">
              <div className="p-2 space-y-2">
                <h3 className="font-bold text-base">{stop.place_name}</h3>
                {stop.description && (
                  <p className="text-sm text-muted-foreground">{stop.description}</p>
                )}
                
                {stop.suggested_duration_hours && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Durée suggérée: {stop.suggested_duration_hours}h</span>
                  </div>
                )}

                {stop.activities && stop.activities.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold">Activités:</p>
                    <div className="flex flex-wrap gap-1">
                      {stop.activities.slice(0, 3).map((activity, idx) => (
                        <Badge key={idx} variant="secondary" className="text-[10px] h-5">
                          {activity}
                        </Badge>
                      ))}
                      {stop.activities.length > 3 && (
                        <Badge variant="secondary" className="text-[10px] h-5">
                          +{stop.activities.length - 3}
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {stop.camping_spots && stop.camping_spots.length > 0 && (
                  <div className="space-y-1 pt-2 border-t">
                    <p className="text-xs font-semibold">🚐 Aires camping-car:</p>
                    <div className="text-xs text-muted-foreground">
                      {stop.camping_spots.length} aire{stop.camping_spots.length > 1 ? 's' : ''} disponible{stop.camping_spots.length > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Camping spot markers */}
        {stops.map((stop) =>
          stop.camping_spots?.map((camping, campingIndex) => (
            <Marker
              key={`${stop.id}-camping-${campingIndex}`}
              position={[
                stop.latitude + (Math.random() - 0.5) * 0.01, // Slight offset to avoid overlap
                stop.longitude + (Math.random() - 0.5) * 0.01,
              ]}
              icon={campingIcon}
            >
              <Popup maxWidth={250}>
                <div className="p-2 space-y-1">
                  <h4 className="font-semibold text-sm">🚐 {camping.name}</h4>
                  <div className="flex gap-2 items-center">
                    <Badge variant="outline" className="text-[10px] h-4 px-1">
                      {camping.type}
                    </Badge>
                  </div>
                  {camping.services && (
                    <p className="text-xs text-muted-foreground">
                      Services: {camping.services}
                    </p>
                  )}
                </div>
              </Popup>
            </Marker>
          ))
        )}

        <FitBounds stops={stops} />
      </MapContainer>
    </div>
  );
}
