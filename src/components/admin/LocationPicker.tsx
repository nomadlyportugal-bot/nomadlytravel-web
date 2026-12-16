
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { GoogleMap } from '@/components/maps/GoogleMap';
import { ItineraryStep } from '@/types/itineraryTypes';
import { MapMarker, Coordinates, MapEvents } from '@/types/mapTypes';
import { GOOGLE_MAPS_API_KEY } from '@/utils/constants';

interface LocationPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onLocationSelect: (lat: number, lng: number, address?: string) => void;
  selectedStepIndex: number | null;
  initialLat: number | null;
  initialLng: number | null;
  steps: Partial<ItineraryStep>[];
}

export function LocationPicker({
  isOpen,
  onClose,
  onLocationSelect,
  selectedStepIndex,
  initialLat,
  initialLng,
  steps
}: LocationPickerProps) {
  // État local
  const [selectedPosition, setSelectedPosition] = useState<Coordinates | null>(
    initialLat !== null && initialLng !== null ? { lat: initialLat, lng: initialLng } : null
  );
  const [address, setAddress] = useState<string>('');
  const [searchValue, setSearchValue] = useState<string>('');
  const [placesLoaded, setPlacesLoaded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<boolean>(false);
  
  // Références
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  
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
      title: address || 'Position sélectionnée',
      id: 'selected',
      draggable: true
    });
  }

  // Charger l'API Places pour l'autocomplétion
  useEffect(() => {
    if (!isOpen || placesLoaded || !GOOGLE_MAPS_API_KEY || !window.google) return;
    
    setPlacesLoaded(true);
  }, [isOpen, placesLoaded, GOOGLE_MAPS_API_KEY]);

  // Initialiser l'autocomplétion une fois l'API Places chargée
  useEffect(() => {
    if (!placesLoaded || !searchInputRef.current || !window.google || !window.google.maps || !window.google.maps.places) return;

    try {
      autocompleteRef.current = new google.maps.places.Autocomplete(searchInputRef.current, {
        types: ['geocode', 'establishment']
      });

      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current!.getPlace();
        if (place.geometry && place.geometry.location) {
          const lat = place.geometry.location.lat();
          const lng = place.geometry.location.lng();
          setSelectedPosition({ lat, lng });
          setAddress(place.formatted_address || place.name || '');
        }
      });
    } catch (error) {
      console.error('Erreur lors de l\'initialisation de l\'autocomplete:', error);
      setMapError(true);
    }
  }, [placesLoaded, searchInputRef.current]);

  const handleMapClick = (lat: number, lng: number) => {
    setSelectedPosition({ lat, lng });
    
    // Essayer d'obtenir l'adresse via geocoding inversé
    if (window.google && window.google.maps) {
      const geocoder = new google.maps.Geocoder();
      geocoder.geocode({ location: { lat, lng } }, (results, status) => {
        if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
          setAddress(results[0].formatted_address);
        } else {
          setAddress(`Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`);
        }
      });
    }
  };

  const handleMarkerDragEnd = (markerId: string | number, newPosition: Coordinates) => {
    if (markerId === 'selected') {
      setSelectedPosition(newPosition);
      
      // Mise à jour de l'adresse avec géocodage inversé
      if (window.google && window.google.maps) {
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: newPosition }, (results, status) => {
          if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
            setAddress(results[0].formatted_address);
          } else {
            setAddress(`Lat: ${newPosition.lat.toFixed(6)}, Lng: ${newPosition.lng.toFixed(6)}`);
          }
        });
      }
    }
  };

  const handleConfirm = () => {
    if (selectedPosition) {
      onLocationSelect(selectedPosition.lat, selectedPosition.lng, address);
    }
    onClose();
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchValue || !window.google) return;

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: searchValue }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results && results[0]) {
        const location = results[0].geometry.location;
        setSelectedPosition({
          lat: location.lat(),
          lng: location.lng()
        });
        setAddress(results[0].formatted_address);
      }
    });
  };

  // Custom map events pour LocationPicker
  const mapEvents: MapEvents = {
    onMarkerDragEnd: handleMarkerDragEnd
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            Sélectionner un emplacement pour l'étape {selectedStepIndex !== null ? selectedStepIndex + 1 : ''}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSearchSubmit} className="flex gap-2 mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              ref={searchInputRef}
              placeholder="Rechercher une adresse..."
              className="pl-8"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
          <Button type="submit">Rechercher</Button>
        </form>
        
        <div className="h-[500px]">
          <GoogleMap
            center={selectedPosition || undefined}
            zoom={selectedPosition ? 14 : 5}
            markers={markers}
            onMapClick={handleMapClick}
            height="100%"
            interactive={true}
            onError={() => setMapError(true)}
            mapEvents={mapEvents}
          />
        </div>
        
        <div className="flex justify-between pt-4 items-center">
          {selectedPosition ? (
            <p className="text-sm text-muted-foreground">
              {address || `Position: ${selectedPosition.lat.toFixed(6)}, ${selectedPosition.lng.toFixed(6)}`}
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
