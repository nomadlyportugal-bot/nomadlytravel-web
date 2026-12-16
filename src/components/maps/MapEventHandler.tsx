
import React, { useEffect } from 'react';
import { Coordinates, MapEvents } from '@/types/mapTypes';

interface MapEventHandlerProps {
  map: google.maps.Map | null;
  interactive?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
  mapEvents?: MapEvents;
}

export const MapEventHandler: React.FC<MapEventHandlerProps> = ({
  map,
  interactive = true,
  onMapClick,
  mapEvents
}) => {
  // Configuration des écouteurs d'événements
  useEffect(() => {
    if (!map) return;
    
    const listeners: google.maps.MapsEventListener[] = [];
    
    // Ajouter un écouteur de clic si nécessaire
    if (interactive && onMapClick) {
      const clickListener = map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          onMapClick(e.latLng.lat(), e.latLng.lng());
        }
      });
      listeners.push(clickListener);
    }

    // Ajouter les écouteurs pour les événements spécifiques
    if (mapEvents) {
      // Écouteur pour les changements de limites
      if (mapEvents.onBoundsChanged) {
        const boundsListener = map.addListener('bounds_changed', () => {
          if (map && mapEvents.onBoundsChanged) {
            mapEvents.onBoundsChanged(map.getBounds() as google.maps.LatLngBounds);
          }
        });
        listeners.push(boundsListener);
      }

      // Écouteur pour les changements de zoom
      if (mapEvents.onZoomChanged) {
        const zoomListener = map.addListener('zoom_changed', () => {
          if (map && mapEvents.onZoomChanged) {
            mapEvents.onZoomChanged(map.getZoom() as number);
          }
        });
        listeners.push(zoomListener);
      }

      // Écouteur pour les changements de centre
      if (mapEvents.onCenterChanged) {
        const centerListener = map.addListener('center_changed', () => {
          if (map && mapEvents.onCenterChanged) {
            const center = map.getCenter();
            if (center) {
              mapEvents.onCenterChanged({
                lat: center.lat(),
                lng: center.lng()
              });
            }
          }
        });
        listeners.push(centerListener);
      }
    }

    // Nettoyer tous les écouteurs lors du démontage
    return () => {
      listeners.forEach(listener => listener.remove());
    };
  }, [map, interactive, onMapClick, mapEvents]);

  // Composant sans rendu visuel (logique pure)
  return null;
};
