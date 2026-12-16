import { useEffect, useRef, useState } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import { NOMADLY_SILVER_STYLE } from "@/lib/MapStyles";
import { Card } from "@/components/ui/card";
import { MapPin } from "lucide-react";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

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

const MapItineraryCreator = ({ stops, onStopsChange }: MapItineraryCreatorProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!mapRef.current || !GOOGLE_MAPS_API_KEY) return;

    (setOptions as any)({
      apiKey: GOOGLE_MAPS_API_KEY,
      version: "weekly",
    });

    Promise.all([
      importLibrary("maps"),
      importLibrary("marker")
    ]).then(async ([mapsLib, markerLib]: [any, any]) => {
      const Map = mapsLib.Map;
      const AdvancedMarkerElement = markerLib.AdvancedMarkerElement;
      
      if (!mapRef.current) return;

      const map = new Map(mapRef.current, {
        center: stops.length > 0 ? { lat: stops[0].latitude, lng: stops[0].longitude } : { lat: 39.3999, lng: -8.2245 },
        zoom: stops.length > 0 ? 8 : 6,
        styles: NOMADLY_SILVER_STYLE,
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: "greedy",
        mapId: "ITINERARY_CREATOR_MAP_" + Math.random().toString(36).substr(2, 9),
      });

      // Add click listener to map
      map.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          const lat = e.latLng.lat();
          const lng = e.latLng.lng();
          
          const newStop: Stop = {
            place_name: `Étape ${stops.length + 1}`,
            latitude: lat,
            longitude: lng,
            suggested_duration_hours: 2,
            activities: [],
          };
          onStopsChange([...stops, newStop]);
        }
      });

      mapInstanceRef.current = map;
      setIsLoaded(true);
    });
  }, []);

  // Update markers and polyline when stops change
  useEffect(() => {
    if (!mapInstanceRef.current || !isLoaded) return;

    // Clear existing markers
    markersRef.current.forEach(m => m.map = null);
    markersRef.current = [];

    // Clear existing polyline
    if (polylineRef.current) {
        polylineRef.current.setMap(null);
    }

    const pathCoordinates: google.maps.LatLngLiteral[] = [];

    stops.forEach((stop, index) => {
      const position = { lat: stop.latitude, lng: stop.longitude };
      pathCoordinates.push(position);

      const markerTag = document.createElement("div");
      markerTag.innerHTML = `
        <div style="
          background: #2563eb;
          border: 3px solid white;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 900;
          font-size: 16px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          cursor: grab;
        ">
          ${index + 1}
        </div>
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapInstanceRef.current,
        position,
        content: markerTag,
        title: stop.place_name,
        gmpDraggable: true,
      });

      marker.addListener("dragend", () => {
        const pos = marker.position as google.maps.LatLngLiteral;
        if (pos) {
          const updatedStops = [...stops];
          updatedStops[index] = {
            ...updatedStops[index],
            latitude: pos.lat,
            longitude: pos.lng,
          };
          onStopsChange(updatedStops);
        }
      });

      markersRef.current.push(marker);
    });

    // Draw Polyline
    if (pathCoordinates.length > 1) {
        polylineRef.current = new google.maps.Polyline({
            path: pathCoordinates,
            geodesic: true,
            strokeColor: "#2563eb",
            strokeOpacity: 0.6,
            strokeWeight: 4,
            map: mapInstanceRef.current,
        });
    }

  }, [stops, isLoaded]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-slate-200 shadow-2xl shadow-slate-900/10">
      {!GOOGLE_MAPS_API_KEY && (
        <div className="absolute inset-0 bg-white z-50 flex flex-col items-center justify-center p-6 text-center">
            <MapPin className="w-12 h-12 text-slate-200 animate-pulse mb-4" />
            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Configurez l'API Google Maps</p>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" />
      
      {stops.length === 0 && GOOGLE_MAPS_API_KEY && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-xl border-2 border-slate-100 z-10 animate-in fade-in slide-in-from-top-4 duration-500">
          <p className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center gap-3">
            <span className="animate-bounce">🗺️</span>
            Cliquez sur la carte pour ajouter des étapes
          </p>
        </div>
      )}
    </div>
  );
};

export default MapItineraryCreator;
