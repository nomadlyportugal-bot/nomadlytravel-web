
import React, { useState, useEffect } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MediaUploader } from './MediaUploader';
import { Grip, MapPin, Trash } from 'lucide-react';
import { ItineraryStep } from '@/types';
import { Label } from '@/components/ui/label';

interface ItineraryStepEditorProps {
  step: Partial<ItineraryStep>;
  index: number;
  itineraryId: string;
  onStepChange: (index: number, step: Partial<ItineraryStep>) => void;
  onStepDelete: (index: number) => void;
  showMapPicker?: (index: number, lat: number | null, lng: number | null, onSelect: (lat: number, lng: number) => void) => void;
}

export function ItineraryStepEditor({ 
  step, 
  index, 
  itineraryId,
  onStepChange, 
  onStepDelete,
  showMapPicker
}: ItineraryStepEditorProps) {
  const [media, setMedia] = useState<string[]>(step.media || []);
  
  useEffect(() => {
    // Synchronize media array with parent component
    if (JSON.stringify(media) !== JSON.stringify(step.media)) {
      onStepChange(index, { ...step, media });
    }
  }, [media, step.media]);

  const handleFieldChange = (field: keyof ItineraryStep, value: any) => {
    onStepChange(index, { ...step, [field]: value });
  };

  const handleLocationPickerClick = () => {
    if (showMapPicker) {
      showMapPicker(index, step.latitude || null, step.longitude || null, 
        (lat, lng) => {
          onStepChange(index, { 
            ...step, 
            latitude: lat, 
            longitude: lng 
          });
        }
      );
    }
  };

  return (
    <Draggable draggableId={`step-${index}`} index={index}>
      {(provided) => (
        <Card 
          className="mb-4 border-2 hover:border-nomadly-green/50"
          ref={provided.innerRef}
          {...provided.draggableProps}
        >
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div className="flex items-center gap-2">
              <div {...provided.dragHandleProps} className="cursor-move">
                <Grip className="h-5 w-5 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold flex items-center gap-2">
                Jour {step.day_number || index + 1}
              </h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onStepDelete(index)}
              className="h-8 w-8 text-destructive hover:text-destructive/90"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor={`step-${index}-title`}>Titre</Label>
                <Input
                  id={`step-${index}-title`}
                  value={step.title || ''}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                  placeholder="Titre de l'étape"
                />
              </div>
              <div>
                <Label htmlFor={`step-${index}-location`}>Lieu</Label>
                <Input
                  id={`step-${index}-location`}
                  value={step.location || ''}
                  onChange={(e) => handleFieldChange('location', e.target.value)}
                  placeholder="Nom du lieu"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor={`step-${index}-description`}>Description</Label>
              <Textarea
                id={`step-${index}-description`}
                value={step.description || ''}
                onChange={(e) => handleFieldChange('description', e.target.value)}
                placeholder="Description de l'étape"
                className="min-h-[100px]"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor={`step-${index}-type`}>Type d'étape</Label>
                <Select
                  value={step.step_type || 'visit'}
                  onValueChange={(value) => handleFieldChange('step_type', value)}
                >
                  <SelectTrigger id={`step-${index}-type`}>
                    <SelectValue placeholder="Type d'étape" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="visit">Visite</SelectItem>
                    <SelectItem value="food">Gastronomie</SelectItem>
                    <SelectItem value="accommodation">Hébergement</SelectItem>
                    <SelectItem value="activity">Activité</SelectItem>
                    <SelectItem value="parking">Parking</SelectItem>
                    <SelectItem value="gas">Essence</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label>Position GPS</Label>
                <div className="flex items-center gap-2">
                  <Input
                    value={step.latitude !== null && step.latitude !== undefined ? step.latitude : ''}
                    onChange={(e) => handleFieldChange('latitude', parseFloat(e.target.value) || null)}
                    placeholder="Latitude"
                    className="w-1/3"
                  />
                  <Input
                    value={step.longitude !== null && step.longitude !== undefined ? step.longitude : ''}
                    onChange={(e) => handleFieldChange('longitude', parseFloat(e.target.value) || null)}
                    placeholder="Longitude"
                    className="w-1/3"
                  />
                  <Button 
                    type="button" 
                    variant="outline"
                    onClick={handleLocationPickerClick}
                    className="flex-1"
                  >
                    <MapPin className="h-4 w-4 mr-2" />
                    Carte
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {step.latitude && step.longitude 
                    ? `Position: ${step.latitude.toFixed(6)}, ${step.longitude.toFixed(6)}` 
                    : "Aucune position définie"}
                </p>
              </div>
            </div>
            
            <MediaUploader
              itineraryId={itineraryId}
              stepId={step.id}
              files={media}
              onFilesChange={setMedia}
              label="Médias de l'étape"
              maxFiles={10}
            />
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
}
