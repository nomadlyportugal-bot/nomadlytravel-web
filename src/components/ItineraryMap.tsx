import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui/card";
import { MapPin, Navigation, Plus, Minus, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Stop {
  id: string;
  place_name: string;
  description?: string;
  latitude: number;
  longitude: number;
  stop_order: number;
  camping_spots?: Array<{ name: string; type: string; services: string; }>;
}

interface ItineraryMapProps {
  stops: Stop[];
  height?: string;
}

// ✨ PREMIUM HD NUMBERED PINS
const createNumberedIcon = (number: number) => L.divIcon({
    className: 'custom-itinerary-icon',
    html: `
        <div style="position: relative; filter: drop-shadow(0 8px 15px rgba(0,0,0,0.4));">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 42C22 42 38 30 38 18C38 9.16344 30.8366 2 22 2C13.1634 2 6 9.16344 6 18C6 30 22 42 22 42Z" fill="#0f172a" stroke="white" stroke-width="3"/>
                <text x="22" y="24" font-family="Inter, sans-serif" font-weight="900" font-size="16px" fill="white" text-anchor="middle">${number}</text>
            </svg>
        </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 42],
});

const CustomZoomControl = () => {
    const map = useMapEvents({});
    return (
        <div className="absolute top-20 right-4 z-[1000] flex flex-col gap-1">
            <Button 
                type="button" 
                size="icon" 
                variant="outline" 
                onClick={() => map.zoomIn()} 
                className="w-10 h-10 rounded-xl bg-white/95 border-2 border-slate-900 shadow-xl hover:bg-slate-900 hover:text-white"
            >
                <Plus className="w-5 h-5" />
            </Button>
            <Button 
                type="button" 
                size="icon" 
                variant="outline" 
                onClick={() => map.zoomOut()} 
                className="w-10 h-10 rounded-xl bg-white/95 border-2 border-slate-900 shadow-xl hover:bg-slate-900 hover:text-white"
            >
                <Minus className="w-5 h-5" />
            </Button>
        </div>
    );
};

// Fit bounds component
function FitBounds({ stops }: { stops: Stop[] }) {
    const map = useMap();
    useEffect(() => {
        if (stops.length > 0) {
            const bounds = L.latLngBounds(stops.map(s => [s.latitude, s.longitude]));
            map.fitBounds(bounds, { padding: [80, 80] });
        }
    }, [stops, map]);
    return null;
}

export default function ItineraryMap({ stops, height = "500px" }: ItineraryMapProps) {
    const [mapType, setMapType] = useState<'street' | 'satellite'>('street');

    if (!stops || stops.length === 0) {
        return (
            <Card className="bg-slate-50 flex items-center justify-center border-2 border-dashed border-slate-200" style={{ height }}>
                <div className="text-center text-slate-300">
                    <MapPin className="h-10 w-10 mx-auto mb-3 opacity-20" />
                    <p className="font-bold text-[10px] uppercase tracking-widest leading-none">Aucun itinéraire</p>
                </div>
            </Card>
        );
    }

    const sortedStops = [...stops].sort((a, b) => a.stop_order - b.stop_order);
    const pathCoordinates: [number, number][] = sortedStops.map(s => [s.latitude, s.longitude]);
    const [osrmPath, setOsrmPath] = useState<[number, number][] | null>(null);

    useEffect(() => {
        if (!stops || stops.length < 2) return;
        let isMounted = true;
        const fetchRoute = async () => {
            try {
                // OSRM format requires lon,lat
                const coordsString = sortedStops.map(s => `${s.longitude},${s.latitude}`).join(';');
                const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coordsString}?overview=full&geometries=geojson`);
                const data = await res.json();
                
                if (data.code === 'Ok' && data.routes && data.routes[0]) {
                    const geojsonCoords = data.routes[0].geometry.coordinates; // returns [lon, lat]
                    if (isMounted) {
                        setOsrmPath(geojsonCoords.map((c: number[]) => [c[1], c[0]])); // leafet needs [lat, lon]
                    }
                }
            } catch (error) {
                console.error("OSRM Routing failed, fallback to straight line.", error);
            }
        };
        fetchRoute();
        return () => { isMounted = false; };
    }, [stops]);

    return (
        <Card className="rounded-[40px] overflow-hidden border-2 border-slate-900 shadow-2xl relative" style={{ height }}>
            <MapContainer 
                center={[stops[0].latitude, stops[0].longitude]} 
                zoom={10} 
                scrollWheelZoom={true}
                zoomControl={false}      
                attributionControl={false}
                className="w-full h-full"
            >
                {/* 🗺️ DYNAMIC LAYER TOGGLE */}
                {mapType === 'street' ? (
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                ) : (
                    <>
                        <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
                        <TileLayer url="https://stamen-tiles-{s}.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}{r}.png" opacity={0.7} />
                    </>
                )}
                
                {sortedStops.map((stop) => (
                    <Marker key={stop.id} position={[stop.latitude, stop.longitude]} icon={createNumberedIcon(stop.stop_order)} />
                ))}

                {osrmPath ? (
                    <>
                        {/* Shadow path outline */}
                        <Polyline positions={osrmPath} pathOptions={{ color: '#0f172a', weight: 6, opacity: 0.9, lineCap: 'round', lineJoin: 'round' }} />
                        {/* Emerald inner core path */}
                        <Polyline positions={osrmPath} pathOptions={{ color: '#10b981', weight: 3, opacity: 1, lineCap: 'round', lineJoin: 'round' }} />
                    </>
                ) : (
                    <Polyline 
                        positions={pathCoordinates} 
                        pathOptions={{ color: '#0f172a', weight: 4, opacity: 0.6, dashArray: '10, 15', lineCap: 'round' }} 
                    />
                )}
                
                <FitBounds stops={stops} />
                <CustomZoomControl />

                {/* 🏷️ Premium UI Header */}
                <div className="absolute top-4 left-4 z-[1000] flex flex-col gap-2">
                    <div className="bg-slate-900/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 shadow-2xl flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[11px] font-black text-white uppercase tracking-widest">ITINÉRAIRE NOMADLY</span>
                    </div>
                </div>

                {/* 🛰️ CUSTOM LAYER SWITCHER */}
                <div className="absolute top-4 right-4 z-[1000] bg-white/95 backdrop-blur-md p-1.5 rounded-2xl border-2 border-slate-900 shadow-2xl flex gap-1">
                    {['PLAN', 'SATELLITE'].map((type) => (
                        <Button
                            key={type}
                            type="button" // 🚀 CRITICAL FIX
                            size="sm"
                            variant={mapType === type.toLowerCase() ? 'default' : 'ghost'}
                            onClick={() => setMapType(type.toLowerCase() as any)}
                            className={`h-8 px-4 rounded-xl text-[10px] font-black uppercase transition-all ${mapType === type.toLowerCase() ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                        >
                            {type}
                        </Button>
                    ))}
                </div>

                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 backdrop-blur-md px-6 py-3 rounded-full border-2 border-slate-900 shadow-2xl flex items-center gap-3">
                    <Navigation className="w-4 h-4 text-slate-900" />
                    <span className="text-[11px] font-bold text-slate-900 uppercase tracking-widest">Utilisez la molette pour zoomer</span>
                </div>
            </MapContainer>
        </Card>
    );
}
