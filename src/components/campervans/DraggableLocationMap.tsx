import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card } from "@/components/ui/card";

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

interface DraggableLocationMapProps {
    lat: number;
    lng: number;
    onLocationChange: (lat: number, lng: number) => void;
    className?: string;
}

const DraggableLocationMap = ({ lat, lng, onLocationChange, className }: DraggableLocationMapProps) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (!mapRef.current || mapInstanceRef.current) return;

        const initialCenter: [number, number] = [lat || 39.3999, lng || -8.2245];
        const initialZoom = lat && lng ? 15 : 6;

        mapInstanceRef.current = L.map(mapRef.current).setView(initialCenter, initialZoom);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapInstanceRef.current);

        // Initial marker
        markerRef.current = L.marker(initialCenter, { draggable: true }).addTo(mapInstanceRef.current);

        markerRef.current.on('dragend', () => {
            const position = markerRef.current?.getLatLng();
            if (position) {
                onLocationChange(position.lat, position.lng);
            }
        });

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    // Sync external changes (like from search) to map
    useEffect(() => {
        if (mapInstanceRef.current && markerRef.current && lat && lng) {
            const newPos: [number, number] = [lat, lng];
            markerRef.current.setLatLng(newPos);
            mapInstanceRef.current.setView(newPos, mapInstanceRef.current.getZoom());
        }
    }, [lat, lng]);

    return (
        <Card className={`relative overflow-hidden ${className}`}>
            <div ref={mapRef} className="w-full h-full min-h-[300px]" />
            <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-widest shadow-sm border border-slate-100">
                Déplacez le marqueur pour plus de précision
            </div>
        </Card>
    );
};

export default DraggableLocationMap;
