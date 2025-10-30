import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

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
  mapboxToken?: string;
  onTokenChange?: (token: string) => void;
}

const MapItineraryCreator = ({
  stops,
  onStopsChange,
  mapboxToken,
  onTokenChange,
}: MapItineraryCreatorProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const [localToken, setLocalToken] = useState(mapboxToken || "");
  const [isMapReady, setIsMapReady] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !localToken || map.current) return;

    try {
      mapboxgl.accessToken = localToken;

      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/outdoors-v12",
        center: [-8.0, 39.5], // Portugal center
        zoom: 6,
      });

      map.current.addControl(new mapboxgl.NavigationControl(), "top-right");

      // Add click handler to add stops
      map.current.on("click", (e) => {
        const newStop: Stop = {
          place_name: `Étape ${stops.length + 1}`,
          latitude: e.lngLat.lat,
          longitude: e.lngLat.lng,
          suggested_duration_hours: 2,
          activities: [],
        };
        onStopsChange([...stops, newStop]);
      });

      map.current.on("load", () => {
        setIsMapReady(true);
      });
    } catch (error) {
      console.error("Erreur initialisation Mapbox:", error);
    }

    return () => {
      markers.current.forEach((marker) => marker.remove());
      markers.current = [];
      if (map.current) {
        map.current.remove();
        map.current = null;
      }
    };
  }, [localToken]);

  // Update markers and route when stops change
  useEffect(() => {
    if (!map.current || !isMapReady) return;

    // Clear existing markers
    markers.current.forEach((marker) => marker.remove());
    markers.current = [];

    // Add markers for each stop
    stops.forEach((stop, index) => {
      const el = document.createElement("div");
      el.className = "marker";
      el.style.backgroundColor = "hsl(var(--primary))";
      el.style.width = "32px";
      el.style.height = "32px";
      el.style.borderRadius = "50%";
      el.style.border = "3px solid white";
      el.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
      el.style.color = "white";
      el.style.fontWeight = "bold";
      el.style.fontSize = "14px";
      el.style.cursor = "pointer";
      el.textContent = `${index + 1}`;

      const marker = new mapboxgl.Marker({
        element: el,
        draggable: true,
      })
        .setLngLat([stop.longitude, stop.latitude])
        .setPopup(
          new mapboxgl.Popup({ offset: 25 }).setHTML(
            `<div style="padding: 8px;">
              <strong>${stop.place_name}</strong>
              ${stop.description ? `<p style="margin: 4px 0 0 0; font-size: 12px;">${stop.description}</p>` : ""}
            </div>`
          )
        )
        .addTo(map.current!);

      // Handle marker drag
      marker.on("dragend", () => {
        const lngLat = marker.getLngLat();
        const updatedStops = [...stops];
        updatedStops[index] = {
          ...updatedStops[index],
          latitude: lngLat.lat,
          longitude: lngLat.lng,
        };
        onStopsChange(updatedStops);
      });

      markers.current.push(marker);
    });

    // Draw route line
    if (stops.length > 1) {
      const coordinates = stops.map((stop) => [stop.longitude, stop.latitude]);

      if (map.current!.getSource("route")) {
        (map.current!.getSource("route") as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: coordinates,
          },
        });
      } else {
        map.current!.addSource("route", {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: coordinates,
            },
          },
        });

        map.current!.addLayer({
          id: "route",
          type: "line",
          source: "route",
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": "hsl(var(--primary))",
            "line-width": 3,
            "line-opacity": 0.8,
          },
        });
      }

      // Fit map to show all stops
      if (stops.length > 0) {
        const bounds = new mapboxgl.LngLatBounds();
        stops.forEach((stop) => {
          bounds.extend([stop.longitude, stop.latitude]);
        });
        map.current!.fitBounds(bounds, { padding: 50 });
      }
    } else if (map.current!.getLayer("route")) {
      map.current!.removeLayer("route");
      map.current!.removeSource("route");
    }
  }, [stops, isMapReady]);

  const handleTokenSubmit = () => {
    if (onTokenChange) {
      onTokenChange(localToken);
    }
  };

  if (!mapboxToken && !localToken) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6 bg-muted/30 rounded-lg border border-border">
        <div className="text-center space-y-2">
          <h3 className="text-lg font-semibold">Configuration Mapbox</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Pour activer la carte interactive, entrez votre token public Mapbox.
            <br />
            Obtenez-le gratuitement sur{" "}
            <a
              href="https://account.mapbox.com/access-tokens/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              mapbox.com
            </a>
          </p>
        </div>
        <div className="w-full max-w-md space-y-2">
          <Label htmlFor="mapbox-token">Token Mapbox</Label>
          <div className="flex gap-2">
            <Input
              id="mapbox-token"
              type="text"
              placeholder="pk.eyJ1..."
              value={localToken}
              onChange={(e) => setLocalToken(e.target.value)}
              className="flex-1"
            />
            <button
              onClick={handleTokenSubmit}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              Activer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="absolute inset-0 rounded-lg overflow-hidden" />
      {stops.length === 0 && isMapReady && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-background/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg border border-border z-10">
          <p className="text-sm font-medium">
            🗺️ Cliquez sur la carte pour ajouter des étapes
          </p>
        </div>
      )}
    </div>
  );
};

export default MapItineraryCreator;
