import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui/card";
import { Map as MapIcon, Layers, Plus, Minus, CheckCircle, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DraggableLocationMapProps {
    lat: number;
    lng: number;
    onLocationChange: (lat: number, lng: number) => void;
    className?: string;
}

// ✨ PREMIUM ADVENTURE PIN (Custom SVG)
const premiumPinIcon = L.divIcon({
    className: 'custom-premium-pin',
    html: `
        <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; filter: drop-shadow(0 8px 15px rgba(0,0,0,0.4));">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 42C22 42 38 30 38 18C38 9.16344 30.8366 2 22 2C13.1634 2 6 9.16344 6 18C6 30 22 42 22 42Z" fill="#0f172a" stroke="white" stroke-width="3"/>
                <circle cx="22" cy="18" r="7" fill="white"/>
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
                type="button" // 🚀 CRITICAL FIX: Prevent form submission
                size="icon" 
                variant="outline" 
                onClick={() => map.zoomIn()}
                className="w-10 h-10 rounded-xl bg-white/95 border-2 border-slate-900 shadow-xl hover:bg-slate-900 hover:text-white transition-all"
            >
                <Plus className="w-5 h-5" />
            </Button>
            <Button 
                type="button" // 🚀 CRITICAL FIX: Prevent form submission
                size="icon" 
                variant="outline" 
                onClick={() => map.zoomOut()}
                className="w-10 h-10 rounded-xl bg-white/95 border-2 border-slate-900 shadow-xl hover:bg-slate-900 hover:text-white transition-all"
            >
                <Minus className="w-5 h-5" />
            </Button>
        </div>
    );
};

const LocationMarker = ({ lat, lng, onLocationChange }: DraggableLocationMapProps) => {
    const map = useMapEvents({
        dragend() {
            const center = map.getCenter();
            onLocationChange(center.lat, center.lng);
        },
    });

    useEffect(() => {
        if (lat && lng) {
            map.setView([lat, lng], map.getZoom());
        }
    }, [lat, lng, map]);

    return (
        <Marker 
            position={[lat, lng]} 
            icon={premiumPinIcon}
            draggable={true}
            eventHandlers={{
                dragend: (e) => {
                    const marker = e.target;
                    const position = marker.getLatLng();
                    onLocationChange(position.lat, position.lng);
                },
            }}
        />
    );
};

const DraggableLocationMap = ({ lat, lng, onLocationChange, className }: DraggableLocationMapProps) => {
    const [mapType, setMapType] = useState<'street' | 'satellite'>('street');
    const initialPos: [number, number] = [lat || 37.123, lng || -8.101];

    return (
        <Card className={`relative overflow-hidden group border-2 border-slate-900 shadow-2xl transition-all duration-500 rounded-3xl ${className}`}>
            <MapContainer 
                center={initialPos} 
                zoom={lat && lng ? 15 : 6} 
                scrollWheelZoom={true}
                className="w-full h-full min-h-[400px] z-10"
                zoomControl={false}
                attributionControl={false}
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

                <LocationMarker lat={lat} lng={lng} onLocationChange={onLocationChange} />
                <CustomZoomControl />
                
                {/* 🏷️ Premium UI Header */}
                <div className="absolute top-4 left-4 z-[1000] flex items-center gap-2">
                    <div className="bg-slate-900 text-white px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl border border-white/20 flex items-center gap-3">
                        <Navigation className="w-3.5 h-3.5 text-white animate-pulse" />
                        Ajustage Localisation
                    </div>
                </div>

                {/* 🛰️ CUSTOM LAYER SWITCHER - LUXE DESIGN */}
                <div className="absolute top-4 right-4 z-[1000] bg-white/90 backdrop-blur-xl p-1.5 rounded-2xl border-2 border-slate-900 shadow-2xl flex gap-1">
                    <Button
                        type="button" // 🚀 CRITICAL FIX: Prevent form submission
                        size="sm"
                        variant={mapType === 'street' ? 'default' : 'ghost'}
                        onClick={() => setMapType('street')}
                        className={`h-8 px-4 rounded-xl text-[10px] font-black uppercase transition-all ${mapType === 'street' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
                    >
                        PLAN
                    </Button>
                    <Button
                        type="button" // 🚀 CRITICAL FIX: Prevent form submission
                        size="sm"
                        variant={mapType === 'satellite' ? 'default' : 'ghost'}
                        onClick={() => setMapType('satellite')}
                        className={`h-8 px-4 rounded-xl text-[10px] font-black uppercase transition-all ${mapType === 'satellite' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}
                    >
                        SATELLITE
                    </Button>
                </div>

                {/* 🏁 DISCREET INSTRUCTION FOOTER */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-[1000] w-fit">
                    <div className="bg-slate-900/40 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 shadow-2xl flex items-center gap-3 group-hover:bg-slate-900/90 transition-all duration-300">
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-[11px] font-bold text-white uppercase tracking-widest whitespace-nowrap">
                            Glissez le marqueur pour préciser l'emplacement
                        </span>
                    </div>
                </div>
            </MapContainer>
        </Card>
    );
};

export default DraggableLocationMap;
