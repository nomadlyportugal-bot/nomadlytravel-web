
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ItineraryStep } from '@/types';
import { GoogleMap } from '@/components/maps/GoogleMap';
import { MapMarker, Coordinates } from '@/types/mapTypes';

interface MapLocationSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (lat: number, lng: number) => void;
  selectedStepIndex: number | null;
  initialLat: number | null;
  initialLng: number | null;
  steps: Partial<ItineraryStep>[];
}

export function MapLocationSelector({
  isOpen,
  onClose,
  onLocationSelect,
  selectedStepIndex,
  initialLat,
  initialLng,
  steps
}: MapLocationSelectorProps) {
  // État local pour la position sélectionnée
  const [selectedPosition, setSelectedPosition] = useState<Coordinates | null>(
    initialLat !== null && initialLng !== null ? {lat: initialLat, lng: initialLng} : null
  );
  const [mapError, setMapError] = useState<boolean>(false);
  
  // Préparer les marqueurs pour toutes les étapes
  const markers: MapMarker[] = steps
    .filter((step, index) => step.latitude && step.longitude && selectedStepIndex !== index)
    .map((step, index) => ({
      position: { lat: step.latitude!, lng: step.longitude! },
      label: (index + 1).toString(),
      title: step.title || `Étape ${index + 1}`,
      id: index
    }));

  // Ajouter le marqueur sélectionné s'il existe
  if (selectedPosition) {
    markers.push({
      position: selectedPosition,
      icon: 'https://maps.google.com/mapfiles/ms/icons/orange-dot.png',
      title: 'Position sélectionnée',
      id: 'selected'
    });
  }

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedPosition({ lat, lng });
  };

  const handleConfirm = () => {
    if (selectedPosition) {
      onLocationSelect(selectedPosition.lat, selectedPosition.lng);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            Sélectionner un emplacement pour l'étape {selectedStepIndex !== null ? selectedStepIndex + 1 : ''}
          </DialogTitle>
        </DialogHeader>
        
        <div className="h-[500px] rounded-md">
          <GoogleMap
            center={selectedPosition || undefined}
            zoom={selectedPosition ? 14 : 5}
            markers={markers}
            onMapClick={handleMapClick}
            height="100%"
            interactive={true}
            onError={() => setMapError(true)}
          />
        </div>
        
        <div className="flex justify-between pt-4 items-center">
          {selectedPosition ? (
            <p className="text-sm text-muted-foreground">
              Position: {selectedPosition.lat.toFixed(6)}, {selectedPosition.lng.toFixed(6)}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Cliquez sur la carte pour sélectionner une position
            </p>
          )}
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button 
              onClick={handleConfirm} 
              disabled={!selectedPosition}
              className="bg-nomadly-primary hover:bg-nomadly-primary/90"
            >
              Confirmer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
