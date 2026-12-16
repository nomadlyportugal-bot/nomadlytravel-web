
import React, { useEffect, useRef } from 'react';
import { MapMarker, PolylineOptions } from '@/types/mapTypes';
import { COLORS } from '@/utils/constants';

interface MapPolylineLayerProps {
  map: google.maps.Map | null;
  markers: MapMarker[];
  showPolyline?: boolean;
  polylineOptions?: PolylineOptions;
}

export const MapPolylineLayer: React.FC<MapPolylineLayerProps> = ({
  map,
  markers,
  showPolyline = false,
  polylineOptions
}) => {
  const polylineRef = useRef<google.maps.Polyline | null>(null);
  
  // Gérer le dessin de la polyline sur la carte
  useEffect(() => {
    if (!map) return;
    
    // Nettoyer la polyline existante si elle existe
    if (polylineRef.current) {
      polylineRef.current.setMap(null);
      polylineRef.current = null;
    }
    
    // Dessiner une polyline si demandé
    if (showPolyline && markers.length > 1) {
      const path = markers.map(marker => 
        new google.maps.LatLng(marker.position.lat, marker.position.lng)
      );
      
      const polyOptions = {
        path,
        geodesic: polylineOptions?.geodesic ?? true,
        strokeColor: polylineOptions?.color ?? COLORS.POLYLINE,
        strokeOpacity: polylineOptions?.opacity ?? 0.8,
        strokeWeight: polylineOptions?.width ?? 3,
        editable: polylineOptions?.editable ?? false,
        map
      };
      
      polylineRef.current = new google.maps.Polyline(polyOptions);
      
      // Ajouter un effet d'animation si activé
      if (polylineOptions?.animate) {
        animatePolyline(path);
      }
    } 
    // Ou utiliser un chemin personnalisé s'il est fourni
    else if (polylineOptions?.path && polylineOptions.path.length > 1) {
      const path = polylineOptions.path.map(coord => 
        new google.maps.LatLng(coord.lat, coord.lng)
      );
      
      const polyOptions = {
        path,
        geodesic: polylineOptions?.geodesic ?? true,
        strokeColor: polylineOptions?.color ?? COLORS.POLYLINE,
        strokeOpacity: polylineOptions?.opacity ?? 0.8,
        strokeWeight: polylineOptions?.width ?? 3,
        editable: polylineOptions?.editable ?? false,
        map
      };
      
      polylineRef.current = new google.maps.Polyline(polyOptions);
      
      // Ajouter un effet d'animation si activé
      if (polylineOptions?.animate) {
        animatePolyline(path);
      }
    }
    
    // Nettoyer lors du démontage du composant
    return () => {
      if (polylineRef.current) {
        polylineRef.current.setMap(null);
      }
    };
  }, [map, markers, showPolyline, polylineOptions]);
  
  // Fonction pour animer la polyline progressive avec une approche simplifiée
  const animatePolyline = (path: google.maps.LatLng[]) => {
    if (!polylineRef.current) return;
    
    let count = 0;
    const animationSpeed = polylineOptions?.animationSpeed || 20; // ms entre chaque point
    
    // Initialiser avec un tableau vide
    polylineRef.current.setPath([]);
    
    const interval = window.setInterval(() => {
      if (count < path.length) {
        // Créer un nouveau tableau avec les points jusqu'à l'index actuel
        const currentPoints = path.slice(0, count + 1);
        
        // Appliquer ce tableau comme nouveau chemin
        if (polylineRef.current) {
          polylineRef.current.setPath(currentPoints);
        }
        count++;
      } else {
        window.clearInterval(interval);
      }
    }, animationSpeed);
  };
  
  // Composant sans rendu visuel (logique pure)
  return null;
};
