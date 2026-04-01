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
  Fuel,
  ParkingCircle,
  Car,
  Zap,
  Info,
  Loader2
} from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import { useCampervans } from "@/hooks/useCampervans";

// --- Types & Globals ---
declare global {
  interface Window {
    maplibregl: any;
  }
}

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
  type: 'fuel' | 'parking';
  address?: string;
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
  
  // Community Data
  const { data: communityVans } = useCampervans();
  const communityMarkersRef = useRef<any[]>([]);
  
  // Refs
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);
  const lastLocation = useRef<[number, number] | null>(null);
  const routeShapeRef = useRef<[number, number][]>([]);
  const poiMarkersRef = useRef<any[]>([]);
  const hasCenteredOnce = useRef(false);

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
    if ((isNavigating || isRouteReady) && (destination || waypoints.length > 0)) {
        calculateRoute(destination || waypoints[waypoints.length-1], waypoints);
    }
  }, [avoidTolls]);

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
    if (!window.maplibregl || !mapContainer.current) return;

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
      mapRef.current.addSource('route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] }
      });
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
      if (searchQuery) handleSearch();
      else if (initialDest) calculateRoute(initialDest);
    });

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

    // hasCenteredOnce ref is declared at component level

    if ("geolocation" in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, heading, speed: s, altitude: a } = pos.coords;
          setSpeed(Math.round((s || 0) * 3.6));
          setAltitude(Math.round(a || 0));
          
          let displayPos: [number, number] = [longitude, latitude];
          if (isNavigating) {
            displayPos = snapToRoute([longitude, latitude]);
          }
          
          updateMarker(displayPos[1], displayPos[0], heading || 0);
          lastLocation.current = [longitude, latitude];

          // Auto-center on first location if not navigating and no initial dest
          if (!hasCenteredOnce.current && !initialDest && !isNavigating && mapRef.current) {
            mapRef.current.easeTo({ center: [longitude, latitude], zoom: 14, duration: 2000 });
            hasCenteredOnce.current = true;
          }
        },
        (err) => console.error(err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    return () => {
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
  const fetchNearbyPOIs = async (type: 'fuel' | 'parking') => {
    if (!lastLocation.current) {
        toast({ variant: "destructive", title: "Localisation introuvable" });
        return;
    }
    
    setIsSearchingPOI(true);
    const [lon, lat] = lastLocation.current;
    
    // API Overpass (OSM)
    const query = `
      [out:json];
      node["amenity"="${type}"](around:10000, ${lat}, ${lon});
      out body;
    `;
    
    try {
      const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
      const data = await res.json();
      
      const pois: POI[] = data.elements.map((el: any) => ({
        id: el.id,
        lat: el.lat,
        lon: el.lon,
        name: el.tags.name || (type === 'fuel' ? 'Station-Service' : 'Parking'),
        type: type,
        address: el.tags['addr:street'] ? `${el.tags['addr:street']} ${el.tags['addr:housenumber'] || ''}` : undefined
      }));
      
      setNearbyPOIs(pois);
      displayPOIsOnMap(pois);
      
      if (pois.length === 0) {
        toast({ title: `Aucun ${type} trouvé autour.` });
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
      const color = poi.type === 'fuel' ? '#f59e0b' : '#3b82f6';
      const icon = poi.type === 'fuel' ? '⛽' : '🅿️';
      
      el.innerHTML = `
        <div style="background: ${color}; border: 3px solid white; border-radius: 12px; width: 34px; height: 34px; display: flex; items-center justify-center; box-shadow: 0 4px 10px rgba(0,0,0,0.3); font-size: 18px; cursor: pointer;">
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

  // --- Logic : Community Mapping (Nomadly Network) ---
  useEffect(() => {
    if (!mapRef.current || !communityVans) return;
    
    // Nettoyer les anciens marqueurs
    communityMarkersRef.current.forEach(m => m.remove());
    communityMarkersRef.current = [];
    
    communityVans.forEach(van => {
        if (!van.latitude || !van.longitude) return;
        
        const el = document.createElement('div');
        el.className = 'community-van-marker';
        el.innerHTML = `
            <div style="background: #10b981; border: 2px solid white; border-radius: 50%; width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(16,185,129,0.5); cursor: pointer; transition: transform 0.2s;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-1.1 0-2 .9-2 2v7h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>
            </div>
        `;
        
        el.onclick = () => {
            setDestination([van.longitude!, van.latitude!]);
            calculateRoute([van.longitude!, van.latitude!]);
            toast({ title: `Van Nomadly : ${van.name}`, description: `Situé à ${van.location_city}. Lancement du guidage.` });
        };
        
        const marker = new window.maplibregl.Marker({ element: el })
            .setLngLat([van.longitude, van.latitude])
            .addTo(mapRef.current);
            
        communityMarkersRef.current.push(marker);
    });
  }, [communityVans, mapRef.current]);

  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery || isSearching) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      
      if (data && data.length > 0) {
        const coords: [number, number] = [parseFloat(data[0].lon), parseFloat(data[0].lat)];
        setDestination(coords);
        await calculateRoute(coords);
      } else {
        toast({ 
            variant: "destructive", 
            title: "Lieu introuvable", 
            description: "Vérifiez l'orthographe ou essayez d'ajouter le pays (ex: 'Rennes, France')." 
        });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Erreur de recherche", description: "Vérifiez votre connexion internet." });
    } finally {
      setIsSearching(false);
    }
  };

  const calculateRoute = async (destCoords: [number, number], steps: [number, number][] = [], useFallback = false) => {
    if (!mapRef.current || !lastLocation.current) return;
    
    // Build locations array: Current Position -> Waypoints -> Final Destination
    const locations = [
      { lat: lastLocation.current[1], lon: lastLocation.current[0] },
      ...steps.map(s => ({ lat: s[1], lon: s[0] })),
      { lat: destCoords[1], lon: destCoords[0] }
    ];

    const costing = useFallback ? "auto" : "truck";
    const body: any = {
      locations: locations,
      costing: costing,
      costing_options: costing === "truck" 
        ? { truck: { height: profile.height, weight: profile.weight, width: profile.width, avoid_tolls: avoidTolls, use_highways: avoidTolls ? 0.1 : 1.0 } }
        : { auto: { avoid_tolls: avoidTolls, use_highways: avoidTolls ? 0.1 : 1.0 } },
      directions_options: { units: "kilometers", language: "fr-FR" }
    };

    try {
      const res = await fetch('https://valhalla1.openstreetmap.de/route', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      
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

      if (data.trip) {
        // Concatenate shapes from all legs
        let fullShape: [number, number][] = [];
        data.trip.legs.forEach((leg: any) => {
            fullShape = [...fullShape, ...decodePolyline(leg.shape) as [number, number][]];
        });

        const geojson = { type: 'Feature', geometry: { type: 'LineString', coordinates: fullShape } };
        mapRef.current.getSource('route').setData(geojson);
        routeShapeRef.current = fullShape; 
        
        const summary = data.trip.summary;
        const maneuver = data.trip.legs[0].maneuvers[0];
        
        setCurrentManeuver({ instruction: maneuver.instruction, distance: maneuver.length, type: maneuver.type });
        setEta(new Date(Date.now() + summary.time * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        setDistanceLeft(`${Math.round(summary.length)} km`);
        setTimeLeft(`${Math.round(summary.time / 60)} min`);
        setIsRouteReady(true);
        
        if (useFallback) {
          toast({ title: "⚠️ Mode standard actif", description: "Le gabarit camping-car n'a pas été pris en compte pour ce trajet." });
        }
        
        const bounds = new window.maplibregl.LngLatBounds();
        fullShape.forEach(coord => bounds.extend(coord));
        mapRef.current.fitBounds(bounds, { padding: 80, maxZoom: 16 });
      } else {
        toast({ variant: "destructive", title: "Erreur de routage", description: data.error || "Impossible de tracer l'itinéraire." });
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
    if (mapRef.current && lastLocation.current) {
        mapRef.current.easeTo({ center: lastLocation.current, zoom: 17, pitch: 65, duration: 1000 });
    }
  };

  const rerouteToPOI = (poi: POI) => {
    setDestination([poi.lon, poi.lat]);
    calculateRoute([poi.lon, poi.lat]);
    setSelectedPOI(null);
    setNearbyPOIs([]);
    poiMarkersRef.current.forEach(m => m.remove());
    if (isNavigating) {
        startNavigation();
    }
  };

  const openFullInfo = (poi: POI) => {
    const query = encodeURIComponent(`${poi.name} ${poi.address || ""}`);
    window.open(`https://www.google.com/search?q=${query}`, '_blank');
  };

  return (
    <div className={`flex flex-col h-screen ${isNightMode ? 'bg-[#0f172a]' : 'bg-[#f0f4f8]'} overflow-hidden select-none`}>
      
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
                        <div className={`p-4 rounded-2xl ${selectedPOI.type === 'fuel' ? 'bg-amber-500' : 'bg-blue-500'}`}>
                           {selectedPOI.type === 'fuel' ? <Fuel className="w-6 h-6" /> : <ParkingCircle className="w-6 h-6" />}
                        </div>
                        <div>
                            <h3 className="font-black text-xl leading-none">{selectedPOI.name}</h3>
                            <p className="text-white/40 text-xs mt-1">{selectedPOI.address || "Adresse non spécifiée"}</p>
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
        {!isNavigating && !isRouteReady && (
          <motion.div initial={{ y: 100 }} animate={{ y: 0 }} className="fixed bottom-8 left-4 right-4 z-20 flex flex-col gap-4 items-center">
             <div className="w-full max-w-xl bg-white dark:bg-[#0f172a] p-3 rounded-full border border-gray-200 dark:border-white/10 shadow-2xl flex items-center gap-3">
                <div className="bg-emerald-500 p-3 rounded-full text-white shadow-lg"><Search className="w-6 h-6" /></div>
                <Input placeholder="Où allez-vous ?" className="flex-1 bg-transparent border-none text-xl font-bold focus-visible:ring-0 h-14" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
                <Button onClick={handleSearch} disabled={isSearching} className="h-14 w-14 rounded-full bg-emerald-500 hover:bg-emerald-400">
                  {isSearching ? <Loader2 className="w-8 h-8 animate-spin" /> : <ChevronRight className="w-8 h-8" />}
                </Button>
             </div>
             
             {/* Services rapides : Mode Minimaliste Iconique */}
             <div className="flex gap-4 py-2 bg-white/5 backdrop-blur-xl px-4 rounded-2xl border border-white/10 shadow-2xl">
                <Button onClick={() => fetchNearbyPOIs('fuel')} className="h-12 w-12 rounded-xl bg-amber-500/10 hover:bg-amber-500 text-amber-500 hover:text-white transition-all flex items-center justify-center p-0 border border-amber-500/20 shadow-lg">
                   <Fuel className="w-6 h-6"/>
                </Button>
                <Button onClick={() => fetchNearbyPOIs('parking')} className="h-12 w-12 rounded-xl bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white transition-all flex items-center justify-center p-0 border border-blue-500/20 shadow-lg">
                   <ParkingCircle className="w-6 h-6"/>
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
      <div className="absolute right-4 top-24 z-20 flex flex-col gap-3">
        <Button onClick={() => navigate(-1)} className="w-12 h-12 rounded-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-white/10 text-gray-700 dark:text-white shadow-lg flex items-center justify-center p-0">
          <ArrowLeft className="w-6 h-6" />
        </Button>

        <Button onClick={centerOnUser} className="w-12 h-12 rounded-full bg-white dark:bg-[#0f172a] border border-gray-200 dark:border-white/10 text-emerald-500 shadow-lg flex items-center justify-center p-0">
          <Compass className="w-6 h-6 animate-pulse" />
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
                <div className="py-10 space-y-10">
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
