
import React, { useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { FallbackMap } from '@/components/admin/FallbackMap';
import { 
  MapMarker, 
  MapStyleOptions, 
  PolylineOptions, 
  MapEvents, 
  MapControlOptions,
  Coordinates 
} from '@/types/mapTypes';
import { useGoogleMapsLoader } from './useGoogleMapsLoader';
import { MapContainer } from './MapContainer';
import { MapMarkerLayer } from './MapMarkerLayer';
import { MapPolylineLayer } from './MapPolylineLayer';
import { MapEventHandler } from './MapEventHandler';
import { COLORS } from '@/utils/constants';

// Utilisation de la clé API depuis les variables d'environnement
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// Styles personnalisés pour les cartes Google Maps
const DEFAULT_MAP_STYLES = [
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{ color: '#e9e9e9' }, { lightness: 17 }]
  },
  {
    featureType: 'landscape',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }, { lightness: 20 }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.fill',
    stylers: [{ color: '#ffffff' }, { lightness: 17 }]
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#ffffff' }, { lightness: 29 }, { weight: 0.2 }]
  },
  {
    featureType: 'road.arterial',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }, { lightness: 18 }]
  },
  {
    featureType: 'road.local',
    elementType: 'geometry',
    stylers: [{ color: '#ffffff' }, { lightness: 16 }]
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{ color: '#f5f5f5' }, { lightness: 21 }]
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry',
    stylers: [{ color: '#dedede' }, { lightness: 21 }]
  },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#f2f2f2' }, { lightness: 19 }]
  },
  {
    featureType: 'administrative',
    elementType: 'geometry.stroke',
    stylers: [{ color: '#fefefe' }, { lightness: 17 }, { weight: 1.2 }]
  }
];

interface GoogleMapProps {
  center?: Coordinates;
  zoom?: number;
  markers?: MapMarker[];
  height?: string;
  width?: string;
  onMarkerClick?: (markerId: string | number) => void;
  onMapClick?: (lat: number, lng: number) => void;
  showPolyline?: boolean;
  interactive?: boolean;
  className?: string;
  onMapLoad?: (map: google.maps.Map) => void;
  onError?: () => void;
  styleOptions?: MapStyleOptions;
  polylineOptions?: PolylineOptions;
  mapEvents?: MapEvents;
  controlOptions?: MapControlOptions;
}

export function GoogleMap({
  center = { lat: 46.8566, lng: 2.3522 }, // Centre de la France par défaut
  zoom = 5,
  markers = [],
  height = '400px',
  width = '100%',
  onMarkerClick,
  onMapClick,
  showPolyline = false,
  interactive = true,
  className = '',
  onMapLoad,
  onError,
  styleOptions,
  polylineOptions,
  mapEvents,
  controlOptions
}: GoogleMapProps) {
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const [mapError, setMapError] = useState<boolean>(false);
  
  // Fusionner les styles par défaut avec les styles personnalisés
  const mergedStyleOptions: MapStyleOptions = {
    ...styleOptions,
    styles: styleOptions?.styles || DEFAULT_MAP_STYLES
  };
  
  // Fusionner les options de polyline par défaut avec les options personnalisées
  const mergedPolylineOptions: PolylineOptions = {
    ...polylineOptions,
    color: polylineOptions?.color || COLORS.POLYLINE,
    opacity: polylineOptions?.opacity || 0.8,
    width: polylineOptions?.width || 3
  };
  
  // Utiliser le hook personnalisé pour charger l'API Google Maps
  const { isLoaded, hasError } = useGoogleMapsLoader(GOOGLE_MAPS_API_KEY, () => {
    setMapError(true);
    if (onError) onError();
  });

  // Gérer les erreurs de carte
  const handleRetryMap = () => {
    setMapError(false);
  };

  // Combiner le gestionnaire d'événements de chargement de carte
  const handleMapLoad = (map: google.maps.Map) => {
    if (onMapLoad) {
      onMapLoad(map);
    }
    
    // Appeler également le gestionnaire d'événements onLoad dans mapEvents s'il existe
    if (mapEvents?.onLoad) {
      mapEvents.onLoad(map);
    }
  };

  // Rendu de la carte
  return (
    <Card className={`overflow-hidden shadow-md border-nomadly-blue/20 ${className}`}>
      {(mapError || hasError) ? (
        <FallbackMap 
          height={height}
          onRetry={handleRetryMap}
          message="Impossible de charger la carte. Vérifiez votre connexion et la clé API Google Maps."
        />
      ) : (
        <div 
          style={{ height, width }}
          className="rounded-md relative"
        >
          {/* Afficher un indicateur de chargement si l'API n'est pas encore chargée */}
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm">
              <div className="flex flex-col items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="mt-2 text-sm text-muted-foreground">Chargement de la carte...</p>
              </div>
            </div>
          )}
          
          {/* Rendu des composants de carte uniquement si l'API est chargée */}
          {isLoaded && (
            <>
              <MapContainer
                mapRef={mapInstanceRef}
                center={center}
                zoom={zoom}
                styleOptions={mergedStyleOptions}
                controlOptions={controlOptions}
                interactive={interactive}
                onLoad={handleMapLoad}
              />
              
              {/* Les couches sont conditionnellement rendues lorsque la carte est initialisée */}
              {mapInstanceRef.current && (
                <>
                  <MapMarkerLayer
                    map={mapInstanceRef.current}
                    markers={markers}
                    onMarkerClick={onMarkerClick}
                    mapEvents={mapEvents}
                  />
                  
                  <MapPolylineLayer
                    map={mapInstanceRef.current}
                    markers={markers}
                    showPolyline={showPolyline}
                    polylineOptions={mergedPolylineOptions}
                  />
                  
                  <MapEventHandler
                    map={mapInstanceRef.current}
                    interactive={interactive}
                    onMapClick={onMapClick}
                    mapEvents={mapEvents}
                  />
                </>
              )}
            </>
          )}
        </div>
      )}
    </Card>
  );
}
