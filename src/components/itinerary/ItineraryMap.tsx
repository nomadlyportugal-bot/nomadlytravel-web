
import React, { useEffect, useRef } from 'react';
import { ItineraryStep } from '@/types';

// Importation de Google Maps
declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

interface ItineraryMapProps {
  steps: ItineraryStep[];
  height?: string;
}

const ItineraryMap: React.FC<ItineraryMapProps> = ({ steps, height = '400px' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const polylineRef = useRef<any>(null);

  useEffect(() => {
    // Script pour charger Google Maps API
    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&callback=initMap`;
      script.async = true;
      script.defer = true;
      
      window.initMap = () => {
        if (steps.length > 0) {
          initializeMap();
        }
      };
      
      document.head.appendChild(script);
      
      return () => {
        document.head.removeChild(script);
        delete window.initMap;
      };
    } else if (steps.length > 0) {
      initializeMap();
    }
  }, []);
  
  useEffect(() => {
    if (window.google && mapInstanceRef.current) {
      updateMap();
    }
  }, [steps]);
  
  const initializeMap = () => {
    if (!mapRef.current) return;
    
    const firstStep = steps[0];
    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center: { lat: firstStep.latitude, lng: firstStep.longitude },
      zoom: 8,
      mapTypeId: 'roadmap',
      mapTypeControl: true,
      fullscreenControl: true,
      streetViewControl: true,
      zoomControl: true,
    });
    
    updateMap();
  };
  
  const updateMap = () => {
    if (!mapInstanceRef.current) return;
    
    // Clear previous markers
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];
    
    // Clear previous polyline
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
    }
    
    // Get bounds for adjusting the view
    const bounds = new window.google.maps.LatLngBounds();
    
    // Add markers for each step
    const path = steps.map(step => {
      const position = { lat: step.latitude, lng: step.longitude };
      bounds.extend(position);
      
      const marker = new window.google.maps.Marker({
        position,
        map: mapInstanceRef.current,
        title: step.title,
        animation: window.google.maps.Animation.DROP,
        label: {
          text: step.day_number.toString(),
          color: '#FFFFFF'
        }
      });
      
      // Add info window for each marker
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-2">
            <h3 class="font-semibold text-lg">${step.title}</h3>
            <p class="text-sm mt-1">${step.description.substring(0, 100)}...</p>
            <p class="text-xs mt-2 text-nomadly-green">${step.location}</p>
          </div>
        `
      });
      
      marker.addListener('click', () => {
        infoWindow.open(mapInstanceRef.current, marker);
      });
      
      markersRef.current.push(marker);
      
      return position;
    });
    
    // Create a polyline to connect all steps
    polylineRef.current = new window.google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: '#2A9D8F',
      strokeOpacity: 1.0,
      strokeWeight: 3,
      map: mapInstanceRef.current
    });
    
    // Adjust the map view to show all markers
    mapInstanceRef.current.fitBounds(bounds);
    
    // Add some padding to bounds
    const padding = { top: 30, right: 30, bottom: 30, left: 30 };
    mapInstanceRef.current.fitBounds(bounds, padding);
  };
  
  return <div ref={mapRef} className="rounded-md overflow-hidden shadow-md w-full" style={{ height }} />;
};

export default ItineraryMap;
