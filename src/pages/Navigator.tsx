import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Navigation, 
  Settings, 
  Search, 
  MapPin, 
  ArrowLeft, 
  Truck, 
  Compass, 
  ChevronRight, 
  Check,
  AlertTriangle,
  Clock,
  Gauge,
  Mountain,
  Eye,
  EyeOff,
  Navigation2,
  Play,
  X,
  Map as MapIcon,
  ShieldCheck,
  Euro,
  Home,
  CheckCircle2,
  Settings2,
  MoreVertical,
  ShieldAlert,
  Tent,
  ParkingSquare,
  Fuel,
  ParkingCircle,
  Car,
  Zap,
  Info,
  Loader2
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import SEOHead from "@/components/SEOHead";

// --- Types & Globals ---
declare global {
  interface Window {
    maplibregl: any;
  }
}

// Bypass Supabase's FunctionsClient to avoid DOMException issues on corrupted sessions (Safari WebKit regex/base64 bugs)
const routeFetch = async (body: any) => {
  try {
    const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
    const ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    
    // Safety check URL
    if (!SUPABASE_URL || !ANON_KEY) throw new Error("Variables d'environnement manquantes");

    const res = await fetch(`${SUPABASE_URL}/functions/v1/gps-gateway`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ANON_KEY}` },
      body: JSON.stringify(body)
    });
    
    if (!res.ok) throw new Error(`Erreur réseau HTTP ${res.status}`);
    
    // Read text directly to prevent silent JSON parse errors inside Edge Function masking
    const text = await res.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch(e) {
        throw new Error("Réponse serveur invalide: " + text.substring(0, 50));
    }

    if (data.error) throw new Error("Depuis Edge Server: " + data.error);
    return { data, error: null };
  } catch (err: any) {
    console.error("[routeFetch] Caught error:", err);
    // Add V2 trace to ensure we know client is running new code
    const enhancedMessage = err.message.includes("V2") ? err.message : `(Patch V2) ${err.message}`;
    err.message = enhancedMessage;
    return { data: null, error: err };
  }
};

interface VehicleProfile {
  height: number;
  weight: number;
  width: number;
  name: string;
}

interface Maneuver {
  instruction: string;
  distance: number;
  type: number;
}

interface POI {
  id: string;
  lat: number;
  lon: number;
  name: string;
  type: 'fuel' | 'parking' | 'camper_stop';
  address?: string;
  services?: string[];
  isLocal?: boolean;
}

const DEFAULT_PROFILE: VehicleProfile = {
  height: 2.8,
  weight: 3.5,
  width: 2.3,
  name: "Mon Camp'Art"
};

const Navigator = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  // States
  const [profile, setProfile] = useState<VehicleProfile>(() => {
    const saved = localStorage.getItem("nomadly_van_profile");
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });
  
  const [avoidTolls, setAvoidTolls] = useState(() => {
    return localStorage.getItem("nomadly_avoid_tolls") === "true";
  });
  
  const [isEcoMode, setIsEcoMode] = useState(() => {
    return localStorage.getItem("nomadly_eco_mode") === "true";
  });
  
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [showMarketplace, setShowMarketplace] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState(searchParams.get("dest") || "");
  const [isNavigating, setIsNavigating] = useState(() => {
    return localStorage.getItem("nomadly_navigating") === "true" || searchParams.has("stops");
  });
  const [isRouteReady, setIsRouteReady] = useState(false);
  const [destination, setDestination] = useState<[number, number] | null>(null);
  const [waypoints, setWaypoints] = useState<[number, number][]>(() => {
    const stopsParam = searchParams.get("stops");
    if (stopsParam) {
      return stopsParam.split(";").map(s => s.split(",").map(Number) as [number, number]);
    }
    return [];
  });
  const [currentManeuver, setCurrentManeuver] = useState<Maneuver | null>(null);
  const [routingEngine, setRoutingEngine] = useState<string | null>(null);
  const [hasTolls, setHasTolls] = useState(false);
  const [routeWarnings, setRouteWarnings] = useState<string[]>([]);
  const [eta, setEta] = useState<string | null>(null);
  const [distanceLeft, setDistanceLeft] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<string | null>(null);
  const [speed, setSpeed] = useState(0);
  const [altitude, setAltitude] = useState(0);
  const [isNightMode, setIsNightMode] = useState(() => {
    const hours = new Date().getHours();
    return hours >= 20 || hours <= 7;
  });
  
  const [nearbyPOIs, setNearbyPOIs] = useState<POI[]>([]);
  const [selectedPOI, setSelectedPOI] = useState<POI | null>(null);
  const [isSearchingPOI, setIsSearchingPOI] = useState(false);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);
  
  // Refs
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastLocation = useRef<[number, number] | null>(null);
  const routeShapeRef = useRef<[number, number][]>([]);
  const poiMarkersRef = useRef<any[]>([]);
  const destMarkerRef = useRef<any>(null);
  const hasCenteredOnce = useRef(false);
  const maneuversRef = useRef<any[]>([]);
  const currentManeuverIndexRef = useRef(0);
  const lastRerouteTimeRef = useRef(0);

  // Helper: get effective position (GPS or map center)
  const getEffectiveLocation = (): [number, number] | null => {
    if (lastLocation.current) return lastLocation.current;
    if (mapRef.current) {
      const center = mapRef.current.getCenter();
      return [center.lng, center.lat];
    }
    return null;
  };

  const placeDestinationMarker = (coords: [number, number]) => {
    if (!mapRef.current) return;
    if (destMarkerRef.current) destMarkerRef.current.remove();
    const el = document.createElement('div');
    el.innerHTML = `
      <div style="background:#ef4444;border:3px solid white;border-radius:50%;width:20px;height:20px;box-shadow:0 4px 12px rgba(239,68,68,0.5);">
        <div style="background:white;border-radius:50%;width:8px;height:8px;margin:3px auto;"></div>
      </div>
    `;
    destMarkerRef.current = new window.maplibregl.Marker({ element: el })
      .setLngLat(coords)
      .addTo(mapRef.current);
  };

  const centerOnUser = () => {
    if (lastLocation.current && mapRef.current) {
        mapRef.current.easeTo({ center: lastLocation.current, zoom: 14, duration: 1500 });
    } else {
        toast({ title: "Localisation en cours...", description: "Veuillez autoriser la géolocalisation." });
    }
  };

  // --- Logic : Persistence ---
  const saveNavigationState = (dest: [number, number] | null, navigating: boolean, steps: [number, number][]) => {
    if ((dest || steps.length > 0) && navigating) {
      if (dest) localStorage.setItem("nomadly_gps_destination", JSON.stringify(dest));
      localStorage.setItem("nomadly_gps_waypoints", JSON.stringify(steps));
      localStorage.setItem("nomadly_navigating", "true");
    } else {
      localStorage.removeItem("nomadly_gps_destination");
      localStorage.removeItem("nomadly_gps_waypoints");
      localStorage.removeItem("nomadly_navigating");
    }
  };

  // Sync Settings & Persistence
  useEffect(() => {
    localStorage.setItem("nomadly_avoid_tolls", avoidTolls.toString());
    localStorage.setItem("nomadly_eco_mode", isEcoMode.toString());
    if ((isNavigating || isRouteReady) && (destination || waypoints.length > 0)) {
        calculateRoute(destination || waypoints[waypoints.length-1], waypoints);
    }
  }, [avoidTolls, isEcoMode]);

  useEffect(() => {
    if (isNavigating && (destination || waypoints.length > 0)) {
      calculateRoute(destination || waypoints[waypoints.length-1], waypoints);
    }
  }, [isNavigating]);

  useEffect(() => {
    saveNavigationState(destination, isNavigating, waypoints);
  }, [destination, isNavigating, waypoints]);

  // Recalcul sur changement de profil (SÉCURITÉ GABARIT)
  useEffect(() => {
    if ((isNavigating || isRouteReady) && destination) {
        toast({ title: "Gabarit modifié", description: "Recalcul du trajet pour garantir votre sécurité." });
        calculateRoute(destination);
    }
  }, [profile.height, profile.weight, profile.width]);

  // --- Logic : Initialization & Restoration ---
  useEffect(() => {
    let cancelled = false;
    let loadingTimeout: ReturnType<typeof setTimeout> | null = null;

    const ensureMapLibre = (): Promise<any> => {
      if (window.maplibregl) return Promise.resolve(window.maplibregl);
      return new Promise((resolve, reject) => {
        const existing = document.querySelector('script[src*="maplibre-gl"]') as HTMLScriptElement | null;
        const onReady = () => {
          if (window.maplibregl) resolve(window.maplibregl);
          else reject(new Error("MapLibre GL indisponible"));
        };
        if (existing) {
          let checks = 0;
          const poll = setInterval(() => {
            if (window.maplibregl) {
              clearInterval(poll);
              resolve(window.maplibregl);
            } else if (++checks > 40) {
              clearInterval(poll);
              reject(new Error("Délai dépassé lors du chargement de la carte."));
            }
          }, 150);
          return;
        }
        const script = document.createElement("script");
        script.src = "https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";
        script.async = true;
        script.onload = onReady;
        script.onerror = () => reject(new Error("Impossible de charger MapLibre GL."));
        document.head.appendChild(script);
      });
    };

    const initMap = async () => {
      try {
        await ensureMapLibre();
      } catch (err: any) {
        if (!cancelled) {
          console.error("MapLibre GL not found on window", err);
          setMapError("Impossible de charger le moteur de carte. Vérifiez votre connexion.");
          setIsMapLoading(false);
        }
        return;
      }

      if (cancelled || !mapContainer.current) return;

      // Check for saved session
      const savedDest = localStorage.getItem("nomadly_gps_destination");
      const wasNavigating = localStorage.getItem("nomadly_navigating") === "true";
      let initialDest: [number, number] | null = null;
      
      if (savedDest) {
          try {
              initialDest = JSON.parse(savedDest);
              if (initialDest) {
                  setDestination(initialDest);
                  if (wasNavigating) {
                      setIsNavigating(true);
                  } else {
                      setIsRouteReady(true);
                  }
              }
          } catch (e) { console.error("Error restoring navigation", e); }
      }

      const mapStyle = isNightMode 
        ? 'https://tiles.basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
        : 'https://tiles.basemaps.cartocdn.com/gl/voyager-gl-style/style.json';

      try {
        loadingTimeout = setTimeout(() => {
          if (!cancelled) setIsMapLoading(false);
        }, 4000);

        mapRef.current = new window.maplibregl.Map({
          container: mapContainer.current,
          style: mapStyle,
          center: initialDest || [-8.61099, 41.14961], 
          zoom: 13,
          pitch: isNavigating ? 65 : 0,
          antialias: true,
          maxPitch: 85
        });

        mapRef.current.on('load', () => {
          if (loadingTimeout) clearTimeout(loadingTimeout);
          setIsMapLoading(false);
          setMapError(null);
          if (!mapRef.current.getSource('route')) {
            mapRef.current.addSource('route', {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: [] }
            });
          }
          if (!mapRef.current.getLayer('route-line')) {
            mapRef.current.addLayer({
              id: 'route-line',
              source: 'route',
              type: 'line',
              layout: { 'line-join': 'round', 'line-cap': 'round' },
              paint: { 
                'line-color': '#10b981', 
                'line-width': 10,
                'line-opacity': 0.9,
                'line-blur': 1
              }
            });
          }
          if (searchQuery) handleSearch();
          else if (initialDest) calculateRoute(initialDest);
        });

        mapRef.current.on('error', (e: any) => {
          console.warn("Map tile/style warning:", e);
        });
      } catch (err) {
        console.error("Failed to initialize map:", err);
        setMapError("Échec de l'initialisation de la carte.");
        setIsMapLoading(false);
      }
    };

    initMap();

    // --- Logic : Snapping (Instinct Pro) ---
    const getNearestPointOnSegment = (p: [number, number], a: [number, number], b: [number, number]): [number, number] => {
      const atob = [b[0] - a[0], b[1] - a[1]];
      const atop = [p[0] - a[0], p[1] - a[1]];
      const len = atob[0] * atob[0] + atob[1] * atob[1];
      let dot = atop[0] * atob[0] + atop[1] * atob[1];
      const t = Math.min(1, Math.max(0, dot / len));
      return [a[0] + atob[0] * t, a[1] + atob[1] * t];
    };

    const snapToRoute = (pos: [number, number]): [number, number] => {
      if (!routeShapeRef.current || routeShapeRef.current.length < 2) return pos;
      let minDist = Infinity;
      let closest: [number, number] = pos;

      for (let i = 0; i < routeShapeRef.current.length - 1; i++) {
        const p1 = routeShapeRef.current[i];
        const p2 = routeShapeRef.current[i+1];
        const pt = getNearestPointOnSegment(pos, p1, p2);
        const d = Math.sqrt(Math.pow(pt[0] - pos[0], 2) + Math.pow(pt[1] - pos[1], 2));
        if (d < minDist) {
          minDist = d;
          closest = pt;
        }
      }
      return minDist < 0.001 ? closest : pos;
    };

    // Haversine distance in meters
    const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371000;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    };

    if ("geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, heading, speed: s, altitude: a } = pos.coords;
          setSpeed(Math.round((s || 0) * 3.6));
          setAltitude(Math.round(a || 0));
          
          let displayPos: [number, number] = [longitude, latitude];
          const snappedPos = snapToRoute([longitude, latitude]);
          if (isNavigating) {
            displayPos = snappedPos;
          }
          
          updateMarker(displayPos[1], displayPos[0], heading || 0);
          lastLocation.current = [longitude, latitude];

          // --- LIVE MANEUVER TRACKING ---
          if (isNavigating && maneuversRef.current.length > 0) {
            const idx = currentManeuverIndexRef.current;
            const maneuver = maneuversRef.current[idx];
            
            if (maneuver) {
              // Calculate distance from user to the maneuver's begin point
              const shape = routeShapeRef.current;
              const maneuverCoord = shape[maneuver.begin_shape_index] || shape[0];
              const distToManeuver = haversineDistance(latitude, longitude, maneuverCoord[1], maneuverCoord[0]);
              
              // Update current maneuver distance display
              setCurrentManeuver({
                instruction: maneuver.instruction,
                distance: distToManeuver / 1000, // convert to km
                type: maneuver.type
              });
              
              // If we're past this maneuver (within 30m), advance to the next one
              if (distToManeuver < 30 && idx < maneuversRef.current.length - 1) {
                currentManeuverIndexRef.current = idx + 1;
                const next = maneuversRef.current[idx + 1];
                if (next) {
                  setCurrentManeuver({
                    instruction: next.instruction,
                    distance: next.length,
                    type: next.type
                  });
                }
              }
            }
            
            // --- ROUTE DEVIATION DETECTION ---
            const snapDist = haversineDistance(latitude, longitude, snappedPos[1], snappedPos[0]);
            const now = Date.now();
            if (snapDist > 150 && (now - lastRerouteTimeRef.current) > 15000 && destination) {
              // User is >150m off-route, hasn't rerouted in 15s
              lastRerouteTimeRef.current = now;
              toast({ title: "🔄 Recalcul de l'itinéraire...", description: `Vous vous êtes éloigné de ${Math.round(snapDist)}m du tracé.` });
              calculateRoute(destination, waypoints);
            }
          }

          // Auto-center on first location if not navigating and no initial dest
          if (!hasCenteredOnce.current) {
            if (!initialDest && !isNavigating && mapRef.current) {
              mapRef.current.easeTo({ center: [longitude, latitude], zoom: 14, duration: 2000 });
            }
            hasCenteredOnce.current = true;

            const stopsParam = new URLSearchParams(window.location.search).get("stops");
            if (stopsParam) {
               const pts = stopsParam.split(";").map(s => s.split(",").map(Number) as [number, number]);
               if (pts.length > 0) calculateRoute(pts[pts.length-1], pts);
            } else if (initialDest && isNavigating) {
               calculateRoute(initialDest);
            }
          }
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    return () => {
      cancelled = true;
      if (loadingTimeout) clearTimeout(loadingTimeout);
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
      if (mapRef.current) mapRef.current.remove();
    };
  }, [isNightMode]);

  const updateMarker = (lat: number, lon: number, head: number) => {
    if (!mapRef.current) return;
    if (isNavigating) {
      mapRef.current.easeTo({ center: [lon, lat], bearing: head, pitch: 65, zoom: 17, duration: 1500 });
    }
    if (!markerRef.current) {
      const el = document.createElement('div');
      el.className = 'waze-marker';
      el.innerHTML = `
        <div class="marker-container" style="transform: rotate(${head}deg); transition: transform 0.2s ease-out;">
          <div class="marker-aura"></div>
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter: drop-shadow(0 4px 8px rgba(0,0,0,0.4));">
            <!-- Corps du Van -->
            <rect x="18" y="10" width="24" height="40" rx="6" fill="#10b981" />
            <rect x="18" y="15" width="24" height="30" fill="#10b981" />
            <!-- Pare-brise -->
            <path d="M19 18C19 15.2386 21.2386 13 24 13H36C38.7614 13 41 15.2386 41 18V22H19V18Z" fill="white" fill-opacity="0.9" />
            <!-- Fenêtres Latérales -->
            <rect x="19" y="24" width="2" height="12" rx="1" fill="white" fill-opacity="0.3" />
            <rect x="39" y="24" width="2" height="12" rx="1" fill="white" fill-opacity="0.3" />
            <!-- Lanterneau/Toit -->
            <rect x="23" y="25" width="14" height="14" rx="2" fill="white" fill-opacity="0.2" />
            <!-- Phares avant -->
            <rect x="20" y="11" width="4" height="2" rx="1" fill="#fef08a" />
            <rect x="36" y="11" width="4" height="2" rx="1" fill="#fef08a" />
          </svg>
        </div>
      `;
      markerRef.current = new window.maplibregl.Marker({ element: el }).setLngLat([lon, lat]).addTo(mapRef.current);
    } else {
      markerRef.current.setLngLat([lon, lat]);
      const arrow = markerRef.current.getElement().querySelector('.marker-container');
      if (arrow) arrow.style.transform = `rotate(${head}deg)`;
    }
  };

  // --- Logic : Nearby Services (POI) ---
  const fetchNearbyPOIs = async (type: 'fuel' | 'parking' | 'camper_stop') => {
    const loc = getEffectiveLocation();
    if (!loc) {
        toast({ variant: "destructive", title: "Position introuvable", description: "Veuillez autoriser la géolocalisation ou déplacez la carte." });
        return;
    }
    
    setIsSearchingPOI(true);
    const [lon, lat] = loc;
    
    // Determine if we search around the point or along the route
    let isAlongRoute = false;
    let polylineString = "";
    
    if (routeShapeRef.current && routeShapeRef.current.length > 2) {
      isAlongRoute = true;
      // Simplify route for Overpass (take every 5th or 10th point to avoid too long URLs)
      const simplified = routeShapeRef.current.filter((_, i) => i % 10 === 0);
      // Overpass polyline format is "lat1 lon1 lat2 lon2 ..."
      polylineString = simplified.map(p => `${p[1]} ${p[0]}`).join(" ");
    }
    
    try {
      const payload: any = { type, lat, lon };
      if (isAlongRoute) {
        payload.polyline = polylineString;
      }

      const { data, error } = await routeFetch({ action: 'poi', payload });
      
      if (error) throw error;
      
      const defaultName = type === 'fuel' ? 'Station-Service' : type === 'parking' ? 'Parking' : 'Aire Camping-Car';
      
      const pois: POI[] = data.elements.map((el: any) => {
        const services: string[] = [];
        if (el.tags?.['sanitary_dump_station'] === 'yes' || el.tags?.amenity === 'sanitary_dump_station') services.push('Vidange');
        if (el.tags?.['drinking_water'] === 'yes' || el.tags?.amenity === 'drinking_water') services.push('Eau potable');
        if (el.tags?.['power_supply'] === 'yes') services.push('Électricité');
        if (el.tags?.fee === 'no') services.push('Gratuit');
        if (el.tags?.fee === 'yes') services.push('Payant');
        
        return {
          id: el.id,
          lat: el.lat,
          lon: el.lon,
          name: el.tags?.name || defaultName,
          type: type,
          address: el.tags?.['addr:street'] ? `${el.tags['addr:street']} ${el.tags['addr:housenumber'] || ''}` : (el.tags?.['addr:city'] || undefined),
          services: services.length > 0 ? services : undefined,
          isLocal: !!el.tags?.is_local
        };
      });
      
      setNearbyPOIs(pois);
      displayPOIsOnMap(pois);
      setIsSearchExpanded(false); // Close search when results found
      
      if (pois.length === 0) {
        toast({ title: `Aucune ${defaultName.toLowerCase()} trouvée à proximité.` });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Erreur lors de la recherche des services" });
    } finally {
      setIsSearchingPOI(false);
    }
  };

  const displayPOIsOnMap = (pois: POI[]) => {
    if (!mapRef.current) return;
    
    // Nettoyer les marqueurs existants
    poiMarkersRef.current.forEach(m => m.remove());
    poiMarkersRef.current = [];
    
    pois.forEach(poi => {
      const el = document.createElement('div');
      el.className = 'poi-marker';
      const color = poi.type === 'fuel' ? '#f59e0b' : poi.type === 'camper_stop' ? '#059669' : '#3b82f6';
      const icon = poi.type === 'fuel' ? '⛽' : poi.type === 'camper_stop' ? '⛺' : '🅿️';
      
      el.innerHTML = `
        <div style="background: ${color}; border: 3px solid white; border-radius: 12px; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3); font-size: 20px; cursor: pointer;">
          ${icon}
        </div>
      `;
      
      el.onclick = () => setSelectedPOI(poi);
      
      const marker = new window.maplibregl.Marker({ element: el })
        .setLngLat([poi.lon, poi.lat])
        .addTo(mapRef.current);
        
      poiMarkersRef.current.push(marker);
    });
    
    // Zoomer pour voir les POIs
    if (pois.length > 0) {
      const bounds = new window.maplibregl.LngLatBounds();
      pois.forEach(p => bounds.extend([p.lon, p.lat]));
      bounds.extend(lastLocation.current || [0,0]);
      mapRef.current.fitBounds(bounds, { padding: 50, maxZoom: 15 });
    }
  };

  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery || isSearching) return;
    setIsSearching(true);
    try {
      const { data, error } = await routeFetch({ action: 'search', payload: { query: searchQuery } });
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        const coords: [number, number] = [parseFloat(data[0].lon), parseFloat(data[0].lat)];
        setDestination(coords);
        placeDestinationMarker(coords);
        
        // Zoom to show destination
        if (mapRef.current) {
          mapRef.current.flyTo({ center: coords, zoom: 12, duration: 2000 });
        }
        
        await calculateRoute(coords);
      } else {
        toast({ 
            variant: "destructive", 
            title: "Lieu introuvable", 
            description: "Vérifiez l'orthographe ou essayez d'ajouter le pays (ex: 'Rennes, France')." 
        });
      }
    } catch (err: any) {
      toast({ variant: "destructive", title: "Erreur réseau", description: err?.message || "Le navigateur backend n'a pas pu valider cette adresse." });
    } finally {
      setIsSearching(false);
      setIsSearchExpanded(false); // Hide bar after search
    }
  };

  const calculateRoute = async (destCoords: [number, number], steps: [number, number][] = [], useFallback = false) => {
    if (!mapRef.current) return;
    
    const startPos = getEffectiveLocation();
    if (!startPos) {
      toast({ variant: "destructive", title: "Position de départ introuvable", description: "Déplacez la carte vers votre position puis réessayez." });
      return;
    }
    
    if (!lastLocation.current) {
      toast({ title: "📍 Position approximative", description: "Le GPS n'est pas actif. Utilisation du centre de la carte comme point de départ." });
    }
    
    // Build locations array: Current Position -> Waypoints -> Final Destination
    const locations = [
      { lat: startPos[1], lon: startPos[0] },
      ...steps.map(s => ({ lat: s[1], lon: s[0] })),
      { lat: destCoords[1], lon: destCoords[0] }
    ];

    // Build costing options with actual vehicle profile
    const costing = useFallback ? "auto" : "truck";
    const costing_options = costing === "truck" 
      ? { truck: { height: profile.height, weight: profile.weight, width: profile.width, use_tolls: avoidTolls ? 0 : 1, use_highways: avoidTolls ? 0.1 : 1.0 } }
      : avoidTolls ? { auto: { use_tolls: 0, use_highways: 0.1 } } : {};

    try {
      const routingAction = isEcoMode && steps.length > 0 ? 'route_optimized' : 'route';
      
      const { data, error } = await routeFetch({ action: routingAction, payload: { locations, useFallback, costing, costing_options } });
      
      if (error) {
        toast({ variant: "destructive", title: "Serveur de routage hors-ligne", description: `Le proxy GPS a renvoyé l'erreur: ${error.message}` });
        return;
      }
      
      if (data.error_code === 154 || (data.error && data.error.includes("distance exceeds"))) {
          toast({ 
              variant: "destructive", 
              title: "Trajet trop long", 
              description: "Le serveur limite les trajets. Veuillez viser une étape plus proche."
          });
          return;
      }

      // If truck mode fails, fall back to auto mode
      if (!data.trip && !useFallback) {
        console.warn("Truck routing failed, falling back to auto mode.", data.error);
        toast({ title: "Mode camion non disponible", description: "Calcul en mode standard...", });
        return calculateRoute(destCoords, steps, true);
      }

      // Show which routing engine and mode was used
      if (data._engine) {
        setRoutingEngine(data._engine);
        const costingUsed = data._costing || 'auto';
        if (costingUsed === 'auto_fallback') {
          toast({ title: "⚠️ Mode camping-car indisponible", description: "Itinéraire calculé en mode standard. Les restrictions de gabarit ne sont pas prises en compte." });
        } else if (costingUsed === 'truck') {
          toast({ title: "🚐 Mode camping-car actif", description: `Gabarit : ${profile.height}m × ${profile.width}m, ${profile.weight}t` });
        }
      }

      // Normalization: Support both Valhalla (data.trip) and OSRM (data.routes)
      if (data.trip || data.routes) {
        let fullShape: [number, number][] = [];
        let tripHasTolls = false;
        let warnings: string[] = [];
        
        if (data.trip) {
          // Valhalla Format: extract all maneuvers for live tracking
          const allManeuvers: any[] = [];
          data.trip.legs.forEach((leg: any) => {
              fullShape = [...fullShape, ...decodePolyline(leg.shape) as [number, number][]];
              if (leg.maneuvers) {
                allManeuvers.push(...leg.maneuvers);
                
                // Scan maneuvers for toll booths or unpaved roads (often bad for campervans)
                leg.maneuvers.forEach((m: any) => {
                    if (m.toll) tripHasTolls = true;
                    if (m.rough || m.unpaved) warnings.push("Routes non goudronnées");
                });
              }
          });
          
          // Store all maneuvers for real-time progression tracking
          maneuversRef.current = allManeuvers;
          currentManeuverIndexRef.current = 0;
          
          const summary = data.trip.summary;
          if (summary.has_toll) tripHasTolls = true;
          if (summary.has_highway) warnings.push("Autoroute");
          
          setHasTolls(tripHasTolls);
          setRouteWarnings([...new Set(warnings)]);
          
          const maneuver = allManeuvers[0];
          
          if (maneuver) {
            setCurrentManeuver({ 
              instruction: maneuver.instruction, 
              distance: maneuver.length, 
              type: maneuver.type 
            });
          }
          setEta(new Date(Date.now() + summary.time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          setDistanceLeft(`${Math.round(summary.length)} km`);
          setTimeLeft(`${Math.round(summary.time / 60)} min`);
        } else if (data.routes && data.routes[0]) {
          // OSRM Format: convert steps to maneuver-like objects
          const route = data.routes[0];
          fullShape = route.geometry.coordinates;
          
          // Build maneuvers from OSRM steps for live tracking
          const osrmManeuvers: any[] = [];
          if (route.legs) {
            route.legs.forEach((leg: any) => {
              if (leg.steps) {
                leg.steps.forEach((step: any) => {
                  osrmManeuvers.push({
                    instruction: step.maneuver?.instruction || step.name || 'Continuer',
                    length: step.distance / 1000,
                    type: 0,
                    begin_shape_index: 0 // OSRM doesn't provide this, tracking via distance only
                  });
                });
              }
            });
          }
          
          maneuversRef.current = osrmManeuvers;
          currentManeuverIndexRef.current = 0;
          
          setDistanceLeft(`${Math.round(route.distance / 1000)} km`);
          setTimeLeft(`${Math.round(route.duration / 60)} min`);
          setEta(new Date(Date.now() + route.duration * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          
          if (osrmManeuvers[0]) {
            setCurrentManeuver({
              instruction: osrmManeuvers[0].instruction,
              distance: osrmManeuvers[0].length,
              type: 0
            });
          }
          
          setHasTolls(false); 
          setRouteWarnings([]);
        }

        const geojson = { type: 'Feature', geometry: { type: 'LineString', coordinates: fullShape } };
        
        if (mapRef.current && mapRef.current.getSource('route')) {
          mapRef.current.getSource('route').setData(geojson);
          routeShapeRef.current = fullShape; 
          setIsRouteReady(true);
          
          if (useFallback) {
            toast({ title: "⚠️ Mode standard actif", description: "Le gabarit camping-car n'a pas été pris en compte." });
          }
          
          const bounds = new window.maplibregl.LngLatBounds();
          fullShape.forEach(coord => bounds.extend(coord));
          mapRef.current.fitBounds(bounds, { padding: 80, maxZoom: 16 });
        }
      } else {
        toast({ variant: "destructive", title: "Erreur de routage", description: data.error || "L'itinéraire n'a pas pu être calculé." });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Erreur technique", description: "Connexion au serveur de routage impossible." });
    }
  };

  const decodePolyline = (str: string, precision = 6) => {
    let index = 0, lat = 0, lng = 0, coordinates = [], shift = 0, result = 0, byte = null, factor = Math.pow(10, precision);
    while (index < str.length) {
      byte = null; shift = 0; result = 0;
      do { byte = str.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
      lat += ((result & 1) ? ~(result >> 1) : (result >> 1));
      byte = null; shift = 0; result = 0;
      do { byte = str.charCodeAt(index++) - 63; result |= (byte & 0x1f) << shift; shift += 5; } while (byte >= 0x20);
      lng += ((result & 1) ? ~(result >> 1) : (result >> 1));
      coordinates.push([lng / factor, lat / factor]);
    }
    return coordinates;
  };

  const startNavigation = () => {
    setIsNavigating(true);
    setIsRouteReady(false);
    setSelectedPOI(null);
    setNearbyPOIs([]);
    // Remove destination marker when navigating
    if (destMarkerRef.current) destMarkerRef.current.remove();
    const loc = getEffectiveLocation();
    if (mapRef.current && loc) {
        mapRef.current.easeTo({ center: loc, zoom: 17, pitch: 65, duration: 1000 });
    }
  };

  const rerouteToPOI = (poi: POI) => {
    const coords: [number, number] = [poi.lon, poi.lat];
    setDestination(coords);
    placeDestinationMarker(coords);
    setSelectedPOI(null);
    setNearbyPOIs([]);
    poiMarkersRef.current.forEach(m => m.remove());
    calculateRoute(coords);
  };

  const openFullInfo = (poi: POI) => {
    const query = encodeURIComponent(`${poi.name} ${poi.address || ""}`);
    window.open(`https://www.google.com/search?q=${query}`, '_blank');
  };

  return (
    <div className={`flex flex-col h-screen ${isNightMode ? 'bg-[#0f172a]' : 'bg-[#f0f4f8]'} overflow-hidden select-none`}>
      <SEOHead title="Navigateur GPS | Nomadly" description="GPS Nomadly." noIndex={true} />

      {/* Bouton retour vers l'organisateur Nomadly */}
      <button
        type="button"
        onClick={() => navigate("/")}
        className="fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] left-3 z-[60] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 backdrop-blur-md text-slate-900 text-xs font-bold border border-slate-200 shadow-lg hover:bg-white transition-all"
        aria-label="Quitter le GPS"
      >
        <ArrowLeft className="w-4 h-4 text-primary" />
        <span>Retour</span>
      </button>
      
      {/* --- HUD : Direction Banner --- */}
      <AnimatePresence>
        {isNavigating && currentManeuver && (
          <motion.div initial={{ y: -100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="fixed top-2 left-2 right-2 z-20 flex justify-center">
            <div className="w-full max-w-xl bg-emerald-600 shadow-xl rounded-3xl text-white flex items-center p-4 gap-4 border-b-4 border-emerald-800/30">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
                <Navigation2 className="w-8 h-8 -rotate-45" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold leading-tight uppercase tracking-tight">{currentManeuver.instruction}</h2>
                <p className="text-emerald-100 font-bold text-sm">dans {Math.round(currentManeuver.distance * 1000)} m</p>
              </div>
              
              {/* Safety Badge HUD */}
              <div className="bg-white/10 px-3 py-1 rounded-full flex items-center gap-2 border border-white/10">
                 <ShieldCheck className="w-4 h-4 text-emerald-300" />
                 <p className="text-[10px] font-black">{profile.height}m • ↔️ {profile.width}m</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- HUD : Bottom Dashboard (Waze Pill Mode) --- */}
      <AnimatePresence>
        {isNavigating && (
          <motion.div initial={{ y: 150 }} animate={{ y: 0 }} className="fixed bottom-4 left-4 right-4 z-20 flex flex-col items-center gap-4">
            <div className="bg-[#0f172a]/90 backdrop-blur-xl shadow-2xl rounded-[3rem] flex items-center px-4 py-2 gap-4 border border-white/10">
                <div className="bg-emerald-500 px-6 py-3 rounded-full flex flex-col items-center shadow-lg shadow-emerald-500/20">
                    <p className="text-[10px] text-white/60 font-bold uppercase tracking-wider mb-1">Arrivée</p>
                    <p className="text-2xl font-black text-white leading-none">{eta}</p>
                </div>
                
                <div className="flex gap-6 mr-2">
                    <div className="text-center">
                        <p className="text-xs font-bold text-white tracking-widest">{timeLeft}</p>
                        <p className="text-[8px] text-white/40 uppercase font-bold">Temps</p>
                    </div>
                    <div className="text-center">
                        <p className="text-xs font-bold text-white tracking-widest">{distanceLeft}</p>
                        <p className="text-[8px] text-white/40 uppercase font-bold">Dist</p>
                    </div>
                </div>

                <div className="flex gap-2 pl-4 border-l border-white/10">
                   <Button size="icon" onClick={() => fetchNearbyPOIs('fuel')} className="rounded-xl bg-white/5 hover:bg-amber-500 text-amber-500 hover:text-white w-9 h-9 border border-white/10 transition-all">
                       <Fuel className="w-5 h-5"/>
                   </Button>
                   <Button size="icon" onClick={() => fetchNearbyPOIs('parking')} className="rounded-xl bg-white/5 hover:bg-blue-500 text-blue-500 hover:text-white w-9 h-9 border border-white/10 transition-all">
                       <ParkingCircle className="w-5 h-5"/>
                   </Button>
                   <Button size="icon" onClick={() => fetchNearbyPOIs('camper_stop')} className="rounded-xl bg-white/5 hover:bg-emerald-500 text-emerald-500 hover:text-white w-9 h-9 border border-white/10 transition-all">
                       <Tent className="w-5 h-5"/>
                   </Button>
                </div>
            </div>
            
            <Button variant="secondary" onClick={() => setIsNavigating(false)} className="h-8 rounded-full px-6 bg-white/5 text-white/40 border-none text-[8px] font-bold uppercase tracking-[0.2em]">Arrêter</Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- PREVIEW : POI Details --- */}
      <AnimatePresence>
        {selectedPOI && (
          <motion.div initial={{ y: 200 }} animate={{ y: 0 }} exit={{ y: 200 }} className="fixed bottom-6 left-4 right-4 z-30 flex justify-center">
             <Card className="w-full max-w-xl bg-[#0f172a] p-6 rounded-[2.5rem] border-4 border-emerald-500 shadow-3xl text-white">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                        <div className={`p-4 rounded-2xl ${selectedPOI.type === 'fuel' ? 'bg-amber-500' : selectedPOI.type === 'camper_stop' ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                           {selectedPOI.type === 'fuel' ? <Fuel className="w-6 h-6" /> : selectedPOI.type === 'camper_stop' ? <Tent className="w-6 h-6" /> : <ParkingCircle className="w-6 h-6" />}
                        </div>
                        <div>
                            <h3 className="font-black text-xl leading-none">{selectedPOI.name}</h3>
                            {selectedPOI.isLocal && (
                                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold mt-1 italic">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                    Vérifiée par Nomadly
                                </div>
                            )}
                            <p className="text-white/40 text-xs mt-1">{selectedPOI.address || "Adresse non spécifiée"}</p>
                            {selectedPOI.services && selectedPOI.services.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {selectedPOI.services.map((s, i) => (
                                  <span key={i} className="px-2 py-0.5 bg-white/10 rounded-full text-[9px] font-bold text-white/60 uppercase tracking-wider">{s}</span>
                                ))}
                              </div>
                            )}
                        </div>
                    </div>
                    <Button variant="ghost" onClick={() => setSelectedPOI(null)} className="rounded-full text-white/20"><X /></Button>
                </div>
                <div className="flex gap-3">
                   <Button onClick={() => rerouteToPOI(selectedPOI)} className="flex-1 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-2">
                       <Navigation className="w-5 h-5"/> Y ALLER 
                   </Button>
                   <Button variant="secondary" onClick={() => openFullInfo(selectedPOI)} className="h-14 rounded-2xl bg-white/5 text-white border-white/10 px-8">PLUS D'INFOS</Button>
                </div>
             </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- DASHBOARD : Search & Discovery (Home) --- */}
      <AnimatePresence>
        {((!isNavigating && !isRouteReady) || isSearchExpanded) && (
          <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} className="fixed bottom-8 left-4 right-4 z-[60] flex flex-col gap-4 items-center">
             <div className="w-full max-w-xl bg-white dark:bg-[#0f172a] p-3 rounded-[2rem] border-4 border-emerald-500 shadow-2xl flex items-center gap-3">
                <div className="bg-emerald-500 p-3 rounded-full text-white shadow-lg"><Search className="w-6 h-6" /></div>
                <Input 
                  autoFocus={isSearchExpanded}
                  placeholder="Où allez-vous ?" 
                  className="flex-1 bg-transparent border-none text-xl font-bold focus-visible:ring-0 h-14" 
                  value={searchQuery} 
                  onChange={(e) => setSearchQuery(e.target.value)} 
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()} 
                />
                <div className="flex gap-1">
                  {isSearchExpanded && (
                    <Button variant="ghost" onClick={() => setIsSearchExpanded(false)} className="h-14 w-14 rounded-full text-white/20">
                      <X className="w-6 h-6" />
                    </Button>
                  )}
                  <Button onClick={handleSearch} disabled={isSearching} className="h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-400">
                    {isSearching ? <Loader2 className="w-8 h-8 animate-spin" /> : <ChevronRight className="w-8 h-8" />}
                  </Button>
                </div>
             </div>
             
             {/* Fast Services */}
             <div className="flex gap-4 py-2 bg-white/10 backdrop-blur-xl px-4 rounded-3xl border border-white/20 shadow-2xl">
                <Button onClick={() => fetchNearbyPOIs('fuel')} className="h-12 w-12 rounded-xl bg-amber-500 hover:bg-amber-400 text-white transition-all flex items-center justify-center p-0 shadow-lg">
                   <Fuel className="w-6 h-6"/>
                </Button>
                <Button onClick={() => fetchNearbyPOIs('parking')} className="h-12 w-12 rounded-xl bg-blue-500 hover:bg-blue-400 text-white transition-all flex items-center justify-center p-0 shadow-lg">
                   <ParkingCircle className="w-6 h-6"/>
                </Button>
                <Button onClick={() => fetchNearbyPOIs('camper_stop')} className="h-12 w-12 rounded-xl bg-emerald-600 hover:bg-emerald-400 text-white transition-all flex items-center justify-center p-0 shadow-lg">
                   <Tent className="w-6 h-6"/>
                </Button>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- START PREVIEW CARD : Design Elite --- */}
      <AnimatePresence>
        {isRouteReady && (
          <motion.div initial={{ y: 150, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="fixed bottom-6 left-4 right-4 z-30 flex justify-center">
             <Card className="w-full max-w-xl bg-white dark:bg-[#0f172a] p-8 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(16,185,129,0.3)] border border-gray-200 dark:border-white/10 relative">
                
                {/* Fermeture / Annulation */}
                <Button 
                    variant="ghost" 
                    onClick={() => { setIsRouteReady(false); setDestination(null); setSearchQuery(""); if (mapRef.current) mapRef.current.getSource('route').setData({ type: 'FeatureCollection', features: [] }); }} 
                    className="absolute top-6 right-6 rounded-full w-10 h-10 p-0 text-gray-400 hover:text-red-500 hover:bg-red-50"
                >
                    <X className="w-6 h-6" />
                </Button>

                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-5">
                        <div className="bg-emerald-500 p-4 rounded-2xl text-white shadow-lg shadow-emerald-500/20"><MapPin className="w-8 h-8" /></div>
                        <div>
                            <p className="font-black text-2xl tracking-tighter italic uppercase">C'est prêt !</p>
                            <p className="text-emerald-600 dark:text-emerald-400 font-bold text-sm italic">{distanceLeft} • {timeLeft}</p>
                        </div>
                    </div>
                    
                    {/* Safety Badge Pro */}
                    <div className="bg-emerald-500/10 px-5 py-3 rounded-2xl border border-emerald-500/20 flex items-center gap-3">
                       <ShieldCheck className="w-7 h-7 text-emerald-500" />
                       <div className="text-left">
                          <p className="text-[9px] font-black text-emerald-500 uppercase leading-none mb-1">GABARIT SÛR</p>
                          <p className="text-xs font-bold leading-none dark:text-white uppercase">{profile.height}m / ↔️ {profile.width}m</p>
                       </div>
                    </div>
                </div>

                <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/10 mb-8 flex gap-3">
                   <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
                   <div>
                       <p className="text-[10px] font-black text-amber-600 uppercase mb-1">Information Sécurité</p>
                       <p className="text-[9px] text-gray-500 dark:text-gray-400 leading-tight">Itinéraire calculé pour un profil Camping-Car professionnel. La signalisation réelle prévaut sur le GPS.</p>
                   </div>
                </div>

                <Button onClick={startNavigation} className="w-full h-18 rounded-[1.5rem] bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xl shadow-xl shadow-emerald-500/40 flex items-center justify-center gap-4 transition-all active:scale-95 group">
                   <Play className="fill-white w-6 h-6 group-hover:scale-110 transition-transform" /> DÉMARRER LE VOYAGE
                </Button>
             </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SIDEBAR WIDGETS --- */}
      <div className="fixed top-24 right-4 z-40 flex flex-col gap-3">
        <Button onClick={() => setIsSearchExpanded(!isSearchExpanded)} className={`w-12 h-12 rounded-full shadow-lg flex items-center justify-center p-0 transition-all ${isSearchExpanded ? 'bg-emerald-500 text-white' : 'bg-white dark:bg-[#0f172a] text-emerald-600 dark:text-emerald-400 border border-gray-200 dark:border-white/10'}`}>
          <Search className="w-6 h-6" />
        </Button>

        <Button onClick={centerOnUser} className="w-12 h-12 rounded-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-white/10 text-emerald-600 dark:text-emerald-400 shadow-lg flex items-center justify-center p-0">
          <Compass className="w-6 h-6" />
        </Button>

        <Sheet>
          <SheetTrigger asChild>
            <Button className="w-12 h-12 rounded-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-white/10 text-emerald-500 shadow-lg flex items-center justify-center p-0">
               <Settings2 className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[85vw] max-w-sm rounded-l-3xl bg-white dark:bg-[#0f172a] p-8 border-none shadow-2xl">
            <SheetHeader>
               <SheetTitle className="text-xl font-bold flex items-center gap-2 italic uppercase"><Truck className="text-emerald-500" /> Réglages</SheetTitle>
            </SheetHeader>
               <div className="flex justify-between items-end mb-6 bg-emerald-500/10 p-5 rounded-3xl border border-emerald-500/20 relative overflow-hidden">
                 {hasTolls && (
                   <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl tracking-wider uppercase">
                     Péages
                   </div>
                 )}
                 <div>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Trajet estimé</p>
                    <p className="text-4xl font-black text-emerald-400 font-sans tracking-tight leading-none">{timeLeft}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-white font-bold text-xl">{distanceLeft}</p>
                    <p className="text-white/40 text-xs font-medium">Arrivée {eta}</p>
                 </div>
               </div>
               
               {routeWarnings.length > 0 && (
                 <div className="flex flex-wrap gap-2 mb-6">
                   {routeWarnings.map((warning, i) => (
                     <div key={i} className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full text-amber-500 text-xs font-bold">
                       <ShieldAlert className="w-3.5 h-3.5" />
                       {warning}
                     </div>
                   ))}
                 </div>
               )}
                <div className="py-10 space-y-10">
                   <div className="flex justify-between items-center"><Label className="font-bold">Mode Éco (Trajet)</Label><Switch checked={isEcoMode} onCheckedChange={setIsEcoMode} /></div>
                   <div className="flex justify-between items-center"><Label className="font-bold">Marketplace (Communauté)</Label><Switch checked={showMarketplace} onCheckedChange={setShowMarketplace} /></div>
                   <div className="flex justify-between items-center"><Label className="font-bold">Éviter les péages</Label><Switch checked={avoidTolls} onCheckedChange={setAvoidTolls} /></div>
                   <div>
                      <Label className="font-bold block mb-4">Hauteur du van (m)</Label>
                      <Input type="number" step="0.1" value={profile.height} onChange={(e) => setProfile({...profile, height: parseFloat(e.target.value)})} className="h-12 text-xl font-bold rounded-2xl" />
                   </div>
                   <div>
                      <Label className="font-bold block mb-4">Largeur du van (m)</Label>
                      <Input type="number" step="0.1" value={profile.width} onChange={(e) => setProfile({...profile, width: parseFloat(e.target.value)})} className="h-12 text-xl font-bold rounded-2xl" />
                   </div>
                   <Button className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-500 font-bold" onClick={() => localStorage.setItem("nomadly_van_profile", JSON.stringify(profile))}>Enregistrer</Button>
                </div>
          </SheetContent>
        </Sheet>

        <div className="w-12 h-16 bg-emerald-600 rounded-3xl flex flex-col items-center justify-center text-white shadow-lg border-b-4 border-emerald-800/30">
          <span className="text-lg font-black leading-none">{speed}</span>
          <span className="text-[6px] font-bold uppercase opacity-60">km/h</span>
        </div>
        
        <Button onClick={() => setIsNightMode(!isNightMode)} className="w-12 h-12 rounded-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white shadow-lg flex items-center justify-center p-0">
          {isNightMode ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
        </Button>
      </div>

      {/* --- MAIN MAP --- */}
      <div className="flex-1 relative">
        <div ref={mapContainer} className="absolute inset-0" />
        
        {/* Map Loading Overlay */}
        <AnimatePresence>
          {isMapLoading && !mapError && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center text-slate-900"

            >
              <div className="relative w-24 h-24 mb-6">
                <div className="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <Compass className="absolute inset-0 m-auto w-10 h-10 text-emerald-400 animate-pulse" />
              </div>
              <h3 className="text-xl font-bold italic uppercase tracking-widest animate-pulse">Chargement du GPS...</h3>
              <p className="text-white/40 text-xs mt-2 font-bold uppercase tracking-widest">Initialisation des satellites Nomadly</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Map Error Overlay */}
        <AnimatePresence>
          {mapError && (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center text-slate-900 p-6 text-center"

            >
              <div className="bg-red-500/20 p-6 rounded-full mb-6 border border-red-500/30">
                <AlertTriangle className="w-12 h-12 text-red-500" />
              </div>
              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Signal Perdu</h3>
              <p className="text-slate-600 max-w-xs mb-8 font-medium">{mapError}</p>
              <Button 
                onClick={() => window.location.reload()} 
                className="h-14 px-10 rounded-2xl bg-white text-slate-900 font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
              >
                <Zap className="w-5 h-5 fill-slate-900" /> RÉESSAYER
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`
        .maplibregl-canvas { outline: none; }
        .marker-aura { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 100px; height: 100px; background: radial-gradient(circle, rgba(16, 185, 129, 0.3) 0%, transparent 65%); animation: waze-pulse 2s infinite; }
        @keyframes waze-pulse { 0% { transform: translate(-50%, -50%) scale(0.6); opacity: 0.8; } 100% { transform: translate(-50%, -50%) scale(1.3); opacity: 0; } }
        .poi-marker { transition: transform 0.2s ease; }
        .poi-marker:hover { transform: scale(1.2); z-index: 10; }
      `}</style>
    </div>
  );
};

export default Navigator;
