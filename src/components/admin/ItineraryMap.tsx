
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { ItineraryStep } from '@/types';
import { GoogleMap } from '@/components/maps/GoogleMap';
import { FallbackMap } from '@/components/admin/FallbackMap';

interface ItineraryMapProps {
  steps: Partial<ItineraryStep>[];
  selectedStepIndex?: number | null;
  onStepClick?: (index: number) => void;
  onMapClick?: (lat: number, lng: number) => void;
  interactive?: boolean;
  height?: string;
}

export function ItineraryMap({
  steps,
  selectedStepIndex,
  onStepClick,
  onMapClick,
  interactive = true,
  height = '400px'
}: ItineraryMapProps) {
  const [mapError, setMapError] = useState<boolean>(false);

  // Filtrer les étapes avec des coordonnées valides
  const validSteps = steps.filter(
    step => typeof step.latitude === 'number' && 
    typeof step.longitude === 'number'
  ) as { latitude: number; longitude: number; day_number?: number; title?: string }[];

  // Préparer les marqueurs pour la carte
  const markers = validSteps.map((step, index) => {
    const isSelected = selectedStepIndex === index;
    
    return {
      position: { lat: step.latitude, lng: step.longitude },
      label: (step.day_number || index + 1).toString(),
      title: step.title || `Étape ${index + 1}`,
      icon: isSelected 
        ? 'https://maps.google.com/mapfiles/ms/icons/green-dot.png' 
        : undefined,
      id: index
    };
  });

  // Calculer le centre initial de la carte
  const mapCenter = validSteps.length > 0 
    ? { lat: validSteps[0].latitude, lng: validSteps[0].longitude }
    : { lat: 46.8566, lng: 2.3522 }; // Centre de la France par défaut

  const handleMarkerClick = (markerId: string | number) => {
    if (onStepClick && typeof markerId === 'number') {
      onStepClick(markerId);
    }
  };

  return (
    <Card className="overflow-hidden">
      {mapError ? (
        <FallbackMap 
          height={height} 
          onRetry={() => setMapError(false)}
          message="Impossible de charger la carte. Vérifiez votre connexion et la clé API Google Maps."
        />
      ) : (
        <GoogleMap
          center={mapCenter}
          zoom={validSteps.length > 0 ? 10 : 5}
          markers={markers}
          height={height}
          onMarkerClick={handleMarkerClick}
          onMapClick={onMapClick}
          interactive={interactive}
          showPolyline={validSteps.length > 1}
        />
      )}
    </Card>
  );
}
