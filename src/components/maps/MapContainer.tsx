
import React, { useRef, useEffect } from 'react';
import { Coordinates, MapStyleOptions, MapControlOptions } from '@/types/mapTypes';

interface MapContainerProps {
  mapRef: React.MutableRefObject<google.maps.Map | null>;
  center: Coordinates;
  zoom: number;
  styleOptions?: MapStyleOptions;
  controlOptions?: MapControlOptions;
  interactive?: boolean;
  onLoad?: (map: google.maps.Map) => void;
}

export const MapContainer: React.FC<MapContainerProps> = ({
  mapRef,
  center,
  zoom,
  styleOptions,
  controlOptions,
  interactive = true,
  onLoad
}) => {
  const mapElementRef = useRef<HTMLDivElement>(null);

  // Initialisation de la carte
  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return;

    // Configuration des options de la carte
    const mapOptions: google.maps.MapOptions = {
      center: center,
      zoom: zoom,
      mapTypeId: styleOptions?.mapType 
        ? google.maps.MapTypeId[styleOptions.mapType.toUpperCase()] 
        : google.maps.MapTypeId.ROADMAP,
      mapTypeControl: controlOptions?.mapTypeControl ?? styleOptions?.showControls ?? true,
      fullscreenControl: controlOptions?.fullscreenControl ?? styleOptions?.showControls ?? true,
      streetViewControl: controlOptions?.streetViewControl ?? styleOptions?.showControls ?? true,
      zoomControl: controlOptions?.zoomControl ?? styleOptions?.showControls ?? true,
      disableDefaultUI: styleOptions?.disableDefaultUI ?? !interactive,
      gestureHandling: interactive ? 'auto' : 'none',
      styles: styleOptions?.styles,
      
      // Options d'esthétique avancées
      clickableIcons: styleOptions?.clickableIcons || false,
    };

    // Créer la carte
    mapRef.current = new google.maps.Map(mapElementRef.current, mapOptions);

    // Appeler le callback onLoad si fourni
    if (onLoad && mapRef.current) {
      onLoad(mapRef.current);
    }
  }, [mapRef, center, zoom, styleOptions, controlOptions, interactive, onLoad]);

  // Mise à jour du centre et zoom si changés
  useEffect(() => {
    if (!mapRef.current) return;
    
    mapRef.current.setCenter(new google.maps.LatLng(center.lat, center.lng));
    mapRef.current.setZoom(zoom);
  }, [mapRef, center, zoom]);

  // Rendu du conteneur de carte
  return (
    <div 
      ref={mapElementRef} 
      className="w-full h-full rounded-md transition-all duration-300"
    />
  );
};
