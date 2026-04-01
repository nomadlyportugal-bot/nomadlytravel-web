import React, { useEffect, useRef, useState } from 'react';
import { Loader } from "@googlemaps/js-api-loader";

interface StreetViewMapProps {
    apiKey: string;
    properties: { id: string; lat: number; lng: number; price: string; title: string, area: number, thumbnailUrl: string }[];
    onPropertyClick: (propertyId: string) => void;
}

export const StreetViewMap: React.FC<StreetViewMapProps> = ({ apiKey, properties, onPropertyClick }) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const [streetViewPanorama, setStreetViewPanorama] = useState<google.maps.StreetViewPanorama | null>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        const loader = new Loader({
            apiKey: apiKey,
            version: "weekly",
            libraries: ["places", "geometry"]
        });

        loader.load().then(() => {
            // Default to slightly elevated nice default view (e.g. Paris or specific region)
            const defaultPos = { lat: 48.8566, lng: 2.3522 };

            const map = new google.maps.Map(document.createElement("div")); // dummy map to get street view
            const panorama = new google.maps.StreetViewPanorama(
                mapRef.current as HTMLElement,
                {
                    position: properties.length > 0 ? { lat: properties[0].lat, lng: properties[0].lng } : defaultPos,
                    pov: { heading: 165, pitch: 0 },
                    zoom: 1,
                    showRoadLabels: false,
                    disableDefaultUI: true, // we want full immersion
                    clickToGo: true,
                    linksControl: true,
                    panControl: true,
                }
            );

            setStreetViewPanorama(panorama);

            // Add custom HTML Markers for properties
            properties.forEach(prop => {
                // Native Markers in StreetView
                const marker = new google.maps.Marker({
                    position: { lat: prop.lat, lng: prop.lng },
                    map: panorama,
                    icon: {
                        url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80"><path fill="#2563EB" d="M30 0C13.4 0 0 13.4 0 30c0 22.5 30 50 30 50s30-27.5 30-50C60 13.4 46.6 0 30 0z"/><circle fill="white" cx="30" cy="30" r="20"/><text x="30" y="36" font-size="14" font-family="Arial" font-weight="bold" fill="#2563EB" text-anchor="middle">A Vendre</text></svg>`),
                        scaledSize: new google.maps.Size(60, 80),
                        anchor: new google.maps.Point(30, 80)
                    },
                    title: prop.price
                });

                // Add click listener
                marker.addListener('click', () => {
                    onPropertyClick(prop.id);
                });
            });

        });
    }, [apiKey, properties, onPropertyClick]);

    return (
        <div className="relative w-full h-screen bg-gray-900 overflow-hidden">
            {/* Container for the Google Street View */}
            <div ref={mapRef} className="absolute inset-0" />

            {/* Gradient overlay for UI elements */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent" />

            {/* Top Banner UI */}
            <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-xl px-6 py-3 rounded-full shadow-2xl border border-white/40 flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                <span className="font-bold text-gray-800 text-lg tracking-tight">Immersion Street View™</span>
                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-md ml-2">{properties.length} biens à proximité</span>
            </div>

            <div className="absolute bottom-10 left-10 pointer-events-none">
                <h2 className="text-4xl font-black text-white drop-shadow-md">Explorez le quartier.</h2>
                <p className="text-xl text-gray-200 mt-2 max-w-md drop-shadow-md">Cliquez sur les <span className="font-bold text-white bg-blue-600/50 px-2 rounded">Pancartes IWWO</span> pour visiter le Jumeau Numérique.</p>
            </div>
        </div>
    );
};
