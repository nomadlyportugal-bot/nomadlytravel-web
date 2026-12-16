
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ItineraryStep, Itinerary, ItineraryTag } from '@/types';
import { ItineraryMap } from './ItineraryMap';
import { NavigationButtons } from '@/components/maps/NavigationButtons';
import { Calendar, Clock, MapPin, Star, Users, ChevronRight } from 'lucide-react';

interface ItineraryPreviewProps {
  itinerary: Itinerary;
  steps: Partial<ItineraryStep>[];
  selectedTags: string[];
  allTags: ItineraryTag[];
}

export const ItineraryPreview: React.FC<ItineraryPreviewProps> = ({
  itinerary,
  steps,
  selectedTags,
  allTags
}) => {
  const [activeStep, setActiveStep] = useState<number | null>(steps.length > 0 ? 0 : null);
  const [activeTab, setActiveTab] = useState('overview');

  const selectedStep = activeStep !== null ? steps[activeStep] : null;
  
  // Obtenir les tags sélectionnés
  const tags = allTags.filter(tag => selectedTags.includes(tag.id));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{itinerary.title || 'Sans titre'}</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                  <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
                  <TabsTrigger value="details">Détails</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  {itinerary.thumbnail_url && (
                    <img 
                      src={itinerary.thumbnail_url} 
                      alt={itinerary.title} 
                      className="w-full h-64 object-cover rounded-md mb-4"
                    />
                  )}
                  
                  <p className="text-gray-600">{itinerary.short_description || 'Aucune description'}</p>
                  
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map(tag => (
                      <Badge key={tag.id} variant="outline">{tag.name}</Badge>
                    ))}
                  </div>
                  
                  <div className="flex flex-wrap gap-4 text-sm mt-4">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-nomadly-green" />
                      <span>{itinerary.duration || 1} jours</span>
                    </div>
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1 text-nomadly-green" />
                      <span>{itinerary.type || 'Non spécifié'}</span>
                    </div>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-nomadly-green" />
                      <span>{itinerary.difficulty || 'Facile'}</span>
                    </div>
                    <div className="flex items-center">
                      <Badge variant={itinerary.status === 'premium' ? 'default' : 'outline'}
                        className={itinerary.status === 'premium' ? 'bg-amber-500' : ''}>
                        {itinerary.status === 'premium' ? 'Premium' : 'Gratuit'}
                      </Badge>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="details">
                  <p className="mb-4">{itinerary.description || 'Description détaillée non disponible'}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <h3 className="text-sm font-medium mb-1">Durée</h3>
                      <p>{itinerary.duration || 1} jours</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-1">Type</h3>
                      <p>{itinerary.type || 'Non spécifié'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-1">Difficulté</h3>
                      <p>{itinerary.difficulty || 'Non spécifié'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-1">Statut</h3>
                      <Badge variant={itinerary.status === 'premium' ? 'default' : 'outline'}
                        className={itinerary.status === 'premium' ? 'bg-amber-500' : ''}>
                        {itinerary.status === 'premium' ? 'Premium' : 'Gratuit'}
                      </Badge>
                    </div>
                  </div>
                  
                  {itinerary.is_public !== undefined && (
                    <div className="mb-4">
                      <h3 className="text-sm font-medium mb-1">Visibilité</h3>
                      <Badge variant={itinerary.is_public ? 'default' : 'outline'}
                        className={itinerary.is_public ? 'bg-green-500' : ''}>
                        {itinerary.is_public ? 'Public' : 'Privé'}
                      </Badge>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
        
        <div>
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Aperçu de la carte</h3>
              
              <div className="mb-4">
                <ItineraryMap
                  steps={steps}
                  selectedStepIndex={activeStep}
                  height="200px"
                  interactive={true}
                  onStepClick={setActiveStep}
                />
              </div>
              
              <div className="mt-4">
                <h3 className="text-sm font-medium mb-2">Étapes de l'itinéraire</h3>
                <div className="space-y-2">
                  {steps.map((step, idx) => (
                    <div 
                      key={idx} 
                      className={`p-2 rounded-md cursor-pointer flex items-center justify-between text-sm ${
                        activeStep === idx ? 'bg-nomadly-green/10 text-nomadly-green' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setActiveStep(idx)}
                    >
                      <div className="flex items-center">
                        <Badge className="mr-2" variant={activeStep === idx ? 'default' : 'outline'}>
                          {step.day_number || idx + 1}
                        </Badge>
                        <span>{step.title || `Étape ${idx + 1}`}</span>
                      </div>
                      <ChevronRight className="h-4 w-4" />
                    </div>
                  ))}
                  
                  {steps.length === 0 && (
                    <p className="text-sm text-gray-500">Aucune étape définie</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Détail de l'étape sélectionnée */}
      {selectedStep && (
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                Jour {selectedStep.day_number || activeStep! + 1}: {selectedStep.title || `Étape ${activeStep! + 1}`}
              </h2>
              
              {selectedStep.latitude && selectedStep.longitude && (
                <NavigationButtons
                  latitude={selectedStep.latitude}
                  longitude={selectedStep.longitude}
                  address={selectedStep.location}
                />
              )}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <p className="mb-4">{selectedStep.description || 'Aucune description'}</p>
                
                {selectedStep.location && (
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    {selectedStep.location}
                  </div>
                )}
                
                <div className="flex flex-wrap gap-4 text-sm">
                  {selectedStep.step_type && (
                    <div className="flex items-center">
                      <Badge variant="outline">{selectedStep.step_type}</Badge>
                    </div>
                  )}
                  
                  {selectedStep.duration && (
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-nomadly-green" />
                      <span>{selectedStep.duration} minutes</span>
                    </div>
                  )}
                  
                  {selectedStep.cost !== undefined && selectedStep.cost !== null && (
                    <div className="flex items-center">
                      <span className="font-medium text-nomadly-green">{selectedStep.cost} €</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                {selectedStep.latitude && selectedStep.longitude ? (
                  <div>
                    <h3 className="text-sm font-medium mb-2">Localisation</h3>
                    <ItineraryMap
                      steps={[selectedStep]}
                      height="200px"
                      interactive={false}
                    />
                  </div>
                ) : (
                  <div className="bg-gray-50 p-4 rounded-md text-sm text-gray-500 flex items-center justify-center h-[200px]">
                    <MapPin className="h-5 w-5 mr-2 text-gray-400" />
                    Aucune position définie
                  </div>
                )}
              </div>
            </div>
            
            {selectedStep.media && selectedStep.media.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium mb-2">Galerie</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                  {selectedStep.media.map((image, idx) => (
                    <img
                      key={idx}
                      src={image}
                      alt={`${selectedStep.title || 'Étape'} - Image ${idx + 1}`}
                      className="w-full h-32 object-cover rounded-md"
                    />
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
