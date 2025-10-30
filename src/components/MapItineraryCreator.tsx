import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMapEvents, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "../styles/leaflet-custom.css";

interface Stop {
  place_name: string;
  latitude: number;
  longitude: number;
  description?: string;
  suggested_duration_hours?: number;
  activities?: string[];
}

interface MapItineraryCreatorProps {
  stops: Stop[];
  onStopsChange: (stops: Stop[]) => void;
}

// Composant pour gérer les événements de clic sur la carte
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

// Créer une icône de marqueur numéroté personnalisée
const createNumberedIcon = (number: number) => {
  return L.divIcon({
    className: "custom-marker",
    html: `<div class="marker-content">${number}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });
};

const MapItineraryCreator = ({ stops, onStopsChange }: MapItineraryCreatorProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const [map, setMap] = useState<L.Map | null>(null);

  // Gérer le clic sur la carte pour ajouter une étape
  const handleMapClick = (lat: number, lng: number) => {
    const newStop: Stop = {
      place_name: `Étape ${stops.length + 1}`,
      latitude: lat,
      longitude: lng,
      suggested_duration_hours: 2,
      activities: [],
    };
    onStopsChange([...stops, newStop]);
  };

  // Gérer le drag d'un marqueur
  const handleMarkerDrag = (index: number, e: L.DragEndEvent) => {
    const marker = e.target;
    const position = marker.getLatLng();
    const updatedStops = [...stops];
    updatedStops[index] = {
      ...updatedStops[index],
      latitude: position.lat,
      longitude: position.lng,
    };
    onStopsChange(updatedStops);
  };

  // Ajuster la vue pour afficher toutes les étapes
  useEffect(() => {
    if (map && stops.length > 0) {
      const bounds = L.latLngBounds(stops.map((stop) => [stop.latitude, stop.longitude]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [stops, map]);

  // Préparer les coordonnées pour la polyline
  const polylinePositions: [number, number][] = stops.map((stop) => [
    stop.latitude,
    stop.longitude,
  ]);

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={[48.8566, 2.3522]}
        zoom={5}
        className="absolute inset-0 rounded-lg overflow-hidden"
        ref={setMap}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler onMapClick={handleMapClick} />

        {/* Marqueurs pour chaque étape */}
        {stops.map((stop, index) => (
          <Marker
            key={`${stop.latitude}-${stop.longitude}-${index}`}
            position={[stop.latitude, stop.longitude]}
            icon={createNumberedIcon(index + 1)}
            draggable={true}
            eventHandlers={{
              dragend: (e) => handleMarkerDrag(index, e),
            }}
          >
            <Popup>
              <div className="p-2">
                <strong className="text-sm font-semibold">{stop.place_name}</strong>
                {stop.description && (
                  <p className="text-xs mt-1 text-muted-foreground">{stop.description}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Ligne de trajet entre les étapes */}
        {stops.length > 1 && (
          <Polyline
            positions={polylinePositions}
            pathOptions={{
              color: "hsl(var(--primary))",
              weight: 3,
              opacity: 0.8,
            }}
          />
        )}
      </MapContainer>

      {/* Message d'aide si aucune étape */}
      {stops.length === 0 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-background/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg border border-border z-[1000]">
          <p className="text-sm font-medium">
            🗺️ Cliquez sur la carte pour ajouter des étapes
          </p>
        </div>
      )}
    </div>
  );
};

export default MapItineraryCreator;
