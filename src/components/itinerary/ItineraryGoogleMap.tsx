
import React, { useEffect, useState } from 'react';
import { GoogleMap } from '@/components/maps/GoogleMap';
import { NavigationButtons } from '@/components/maps/NavigationButtons';
import { Card } from '@/components/ui/card';
import { ItineraryStep } from '@/types';
import { GOOGLE_MAPS_API_KEY } from '@/utils/constants';

interface ItineraryGoogleMapProps {
  steps: ItineraryStep[];
  height?: string;
  onStepClick?: (id: string) => void;
  selectedStep?: string;
}

const ItineraryGoogleMap: React.FC<ItineraryGoogleMapProps> = ({ 
  steps, 
  height = '400px',
  onStepClick,
  selectedStep
}) => {
  const [mapError, setMapError] = useState<boolean>(false);

  if (!steps || steps.length === 0) {
    return (
      <Card className="overflow-hidden">
        <div 
          style={{ height, width: '100%' }}
          className="rounded-md bg-secondary/10 flex flex-col items-center justify-center"
        >
          <p className="text-sm text-muted-foreground">Aucune étape disponible</p>
        </div>
      </Card>
    );
  }

  // Préparer les marqueurs pour la carte
  const markers = steps.map(step => {
    const isSelected = selectedStep === step.id;
    
    return {
      position: { lat: step.latitude, lng: step.longitude },
      label: step.day_number.toString(),
      title: step.title || `Jour ${step.day_number}`,
      icon: isSelected 
        ? 'https://maps.google.com/mapfiles/ms/icons/green-dot.png' 
        : undefined,
      id: step.id
    };
  });

  const handleMarkerClick = (markerId: string | number) => {
    if (onStepClick && typeof markerId === 'string') {
      onStepClick(markerId);
    }
  };

  return (
    <div className="relative">
      <GoogleMap
        center={selectedStep ? 
          markers.find(m => m.id === selectedStep)?.position : 
          { lat: steps[0].latitude, lng: steps[0].longitude }}
        zoom={selectedStep ? 12 : 10}
        markers={markers}
        height={height}
        onMarkerClick={handleMarkerClick}
        showPolyline={true}
      />
      
      {selectedStep && steps.length > 0 && (
        <div className="absolute bottom-4 right-4">
          <NavigationButtons
            latitude={steps.find(s => s.id === selectedStep)?.latitude || 0}
            longitude={steps.find(s => s.id === selectedStep)?.longitude || 0}
            address={steps.find(s => s.id === selectedStep)?.location}
            label="Naviguer"
            className="bg-white shadow-lg border-0"
          />
        </div>
      )}
    </div>
  );
};

export default ItineraryGoogleMap;
