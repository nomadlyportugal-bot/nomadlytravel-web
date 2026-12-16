
import React, { useEffect, useRef } from 'react';
import { MapMarker, MapEvents } from '@/types/mapTypes';

interface MapMarkerLayerProps {
  map: google.maps.Map;
  markers: MapMarker[];
  onMarkerClick?: (markerId: string | number) => void;
  mapEvents?: MapEvents;
}

export const MapMarkerLayer: React.FC<MapMarkerLayerProps> = ({ 
  map, 
  markers, 
  onMarkerClick,
  mapEvents 
}) => {
  const markersRef = useRef<google.maps.Marker[]>([]);

  // Gérer les marqueurs sur la carte
  useEffect(() => {
    if (!map) return;

    // Nettoyer les anciens marqueurs
    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    // Ajouter les nouveaux marqueurs
    const bounds = new google.maps.LatLngBounds();
    const newMarkers = markers.map(markerData => {
      const { position, label, title, icon, id, draggable = false, clickable = true, visible = true } = markerData;
      
      const markerPosition = new google.maps.LatLng(position.lat, position.lng);
      bounds.extend(markerPosition);

      // Créer les options du marqueur sans les propriétés non supportées
      const markerOptions: google.maps.MarkerOptions = {
        position: markerPosition,
        map,
        label,
        title,
        icon,
        draggable,
        clickable,
        visible,
        animation: google.maps.Animation.DROP
      };

      const marker = new google.maps.Marker(markerOptions);

      // Ajouter l'écouteur de clic si nécessaire
      if (onMarkerClick && id !== undefined && clickable) {
        marker.addListener('click', () => onMarkerClick(id));
      }

      // Gérer l'événement de fin de glissement si nécessaire
      if (mapEvents?.onMarkerDragEnd && draggable && id !== undefined) {
        marker.addListener('dragend', () => {
          const position = marker.getPosition();
          if (position && mapEvents.onMarkerDragEnd && id !== undefined) {
            const newPosition = {
              lat: position.lat(),
              lng: position.lng()
            };
            mapEvents.onMarkerDragEnd(id, newPosition);
          }
        });
      }

      // Ajouter une infobulle si un titre est fourni
      if (title) {
        const infoWindow = new google.maps.InfoWindow({
          content: `<div class="p-2"><h3 class="font-semibold">${title}</h3></div>`
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
      }

      return marker;
    });

    markersRef.current = newMarkers;

    // Ajuster les limites de la carte si nécessaire
    if (markers.length > 1) {
      map.fitBounds(bounds);
      
      // Ajouter un peu de padding
      const padding = { top: 50, right: 50, bottom: 50, left: 50 };
      map.fitBounds(bounds, padding);
    } else if (markers.length === 1) {
      map.setCenter(new google.maps.LatLng(markers[0].position.lat, markers[0].position.lng));
      map.setZoom(14);
    }

    // Nettoyer lors du démontage du composant
    return () => {
      markersRef.current.forEach(marker => marker.setMap(null));
    };
  }, [map, markers, onMarkerClick, mapEvents]);

  // Composant sans rendu visuel (logique pure)
  return null;
};
