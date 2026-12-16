import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ItineraryMap } from '@/components/admin/ItineraryMap';
import { FallbackMap } from '@/components/admin/FallbackMap';
import { LocationPicker } from '@/components/admin/LocationPicker';
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from '@/components/ui/resizable';
import { PlusCircle, Trash2, MapPin, Calendar, Clock, DollarSign, Flag, Grip } from 'lucide-react';
import { ItineraryStep } from '@/types';
import { useToast } from '@/hooks/use-toast';

// Step type options for the itinerary
const stepTypeOptions = [
  { value: 'parking', label: '🚐 Parking', icon: '🚐' },
  { value: 'restaurant', label: '🍽 Restaurant', icon: '🍽' },
  { value: 'activity', label: '🎯 Activité', icon: '🎯' },
  { value: 'local', label: '🛍 Lieu local', icon: '🛍' },
  { value: 'night', label: '🏕️ Nuit', icon: '🏕️' },
  { value: 'gas', label: '⛽ Essence', icon: '⛽' },
];

const ItineraryCreate = () => {
  const { toast } = useToast();
  const [steps, setSteps] = useState<Partial<ItineraryStep>[]>([]);
  const [itineraryTitle, setItineraryTitle] = useState('');
  const [itineraryDescription, setItineraryDescription] = useState('');
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [selectedStepIndex, setSelectedStepIndex] = useState<number | null>(null);
  const [totalDistance, setTotalDistance] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState(0);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [mapError, setMapError] = useState(false);

  // Fonction pour ajouter une nouvelle étape
  const addStep = () => {
    const newStep = {
      day_number: steps.length + 1,
      title: `Étape ${steps.length + 1}`,
      location: '',
      description: '',
      step_type: 'activity',
      latitude: null,
      longitude: null,
      duration: 60, // minutes
      cost: 0,
      is_recommended: false,
      media: []
    };
    
    setSteps([...steps, newStep]);
    toast({
      title: "Nouvelle étape ajoutée",
      description: `L'étape ${steps.length + 1} a été ajoutée à votre itinéraire.`,
    });
  };

  // Fonction pour mettre à jour une étape
  const updateStep = (index: number, updatedData: Partial<ItineraryStep>) => {
    const updatedSteps = [...steps];
    updatedSteps[index] = { ...updatedSteps[index], ...updatedData };
    setSteps(updatedSteps);
  };

  // Fonction pour supprimer une étape
  const removeStep = (index: number) => {
    const updatedSteps = steps.filter((_, i) => i !== index);
    
    // Reindex day_numbers
    const reindexedSteps = updatedSteps.map((step, i) => ({
      ...step,
      day_number: i + 1
    }));
    
    setSteps(reindexedSteps);
    toast({
      title: "Étape supprimée",
      description: "L'étape a été supprimée de votre itinéraire.",
    });
  };

  // Gérer le Drag and Drop
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const reorderedSteps = Array.from(steps);
    const [removed] = reorderedSteps.splice(result.source.index, 1);
    reorderedSteps.splice(result.destination.index, 0, removed);
    
    // Reindex day_numbers après réorganisation
    const reindexedSteps = reorderedSteps.map((step, index) => ({
      ...step,
      day_number: index + 1
    }));
    
    setSteps(reindexedSteps);
  };

  // Afficher le sélecteur de position sur la carte
  const openMapForStep = (index: number) => {
    setSelectedStepIndex(index);
    setMapModalOpen(true);
  };

  // Fonction pour sélectionner une position sur la carte
  const handleLocationSelect = (lat: number, lng: number) => {
    if (selectedStepIndex !== null) {
      updateStep(selectedStepIndex, { 
        latitude: lat,
        longitude: lng
      });
      setMapModalOpen(false);
    }
  };

  // Simulation de calcul des statistiques du voyage (à implémenter réellement plus tard)
  React.useEffect(() => {
    if (steps.length > 1) {
      // Ces calculs sont simplistes, à remplacer par de vrais algorithmes
      let totalDist = 0;
      let totalTime = 0;
      let totalCost = 0;
      
      // Calculer les distances entre les points (simulation)
      for (let i = 0; i < steps.length - 1; i++) {
        if (steps[i].latitude && steps[i].longitude && 
            steps[i+1].latitude && steps[i+1].longitude) {
          // Distance approximative entre deux points (à vol d'oiseau * facteur route)
          const dist = calculateDistance(
            steps[i].latitude!, steps[i].longitude!,
            steps[i+1].latitude!, steps[i+1].longitude!
          ) * 1.3; // Facteur route approximatif
          
          totalDist += dist;
          totalTime += (dist / 60) * 60; // 60 km/h en moyenne
          totalCost += (dist * 0.15); // 0.15€/km estimation
        }
        
        // Ajouter coûts éventuels des étapes
        if (steps[i].cost) {
          totalCost += steps[i].cost;
        }
        
        // Ajouter durées des étapes
        if (steps[i].duration) {
          totalTime += steps[i].duration;
        }
      }
      
      setTotalDistance(Math.round(totalDist));
      setEstimatedTime(Math.round(totalTime));
      setEstimatedCost(Math.round(totalCost));
    } else {
      setTotalDistance(0);
      setEstimatedTime(0);
      setEstimatedCost(0);
    }
  }, [steps]);

  // Fonction de calcul de distance simplifiée (Haversine)
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Rayon de la terre en km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    const d = R * c; // Distance en km
    return d;
  };
  
  const deg2rad = (deg: number) => {
    return deg * (Math.PI/180);
  };

  const handleSaveItinerary = () => {
    // Logique de sauvegarde à implémenter
    toast({
      title: "Itinéraire sauvegardé",
      description: "Votre itinéraire a été sauvegardé avec succès.",
    });
  };

  // Attempt to reload the map component if it fails
  const handleRetryMap = () => {
    setMapError(false);
  };

  return (
    <div className="container mx-auto py-8 max-w-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-nomadly-green mb-2">Créer un nouvel itinéraire</h1>
        <p className="text-nomadly-text-light">Planifiez votre voyage étape par étape et partagez-le avec la communauté Nomadly.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="itinerary-title">Titre de l'itinéraire</Label>
            <Input
              id="itinerary-title"
              value={itineraryTitle}
              onChange={(e) => setItineraryTitle(e.target.value)}
              placeholder="Ex: Tour de la Bretagne en van"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="itinerary-status">Statut</Label>
            <Select defaultValue="draft">
              <SelectTrigger id="itinerary-status" className="mt-1">
                <SelectValue placeholder="Sélectionner un statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Brouillon</SelectItem>
                <SelectItem value="private">Privé</SelectItem>
                <SelectItem value="public">Public</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div>
          <Label htmlFor="itinerary-description">Description</Label>
          <Textarea
            id="itinerary-description"
            value={itineraryDescription}
            onChange={(e) => setItineraryDescription(e.target.value)}
            placeholder="Décrivez votre itinéraire en quelques lignes..."
            className="mt-1"
            rows={3}
          />
        </div>
      </div>

      <ResizablePanelGroup direction="horizontal" className="min-h-[600px] border rounded-lg">
        {/* Colonne gauche: Liste des étapes */}
        <ResizablePanel defaultSize={30} minSize={25}>
          <div className="p-4 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-nomadly-green">Étapes du voyage</h2>
              <Button onClick={addStep} variant="outline" size="sm">
                <PlusCircle className="h-4 w-4 mr-1" />
                Ajouter
              </Button>
            </div>
            
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="steps">
                {(provided) => (
                  <div 
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    className="space-y-3"
                  >
                    {steps.map((step, index) => (
                      <Draggable key={`step-${index}`} draggableId={`step-${index}`} index={index}>
                        {(provided) => (
                          <Card
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className="border-l-4 border-l-nomadly-blue bg-white"
                          >
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div {...provided.dragHandleProps} className="mr-2 cursor-move">
                                    <Grip className="h-4 w-4 text-nomadly-text-light" />
                                  </div>
                                  <div>
                                    <span className="font-medium">{step.title}</span>
                                    <div className="flex items-center text-xs text-nomadly-text-light mt-1">
                                      {stepTypeOptions.find(opt => opt.value === step.step_type)?.icon || '🚐'} {step.location || 'Emplacement non défini'}
                                    </div>
                                  </div>
                                </div>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  onClick={() => removeStep(index)}
                                  className="h-8 w-8 p-0 text-nomadly-text-light hover:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              
                              <div className="mt-2 space-y-2">
                                <Input
                                  value={step.title || ''}
                                  onChange={(e) => updateStep(index, { title: e.target.value })}
                                  placeholder="Titre de l'étape"
                                  className="text-sm"
                                />
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <Select 
                                    value={step.step_type || 'activity'} 
                                    onValueChange={(value) => updateStep(index, { step_type: value })}
                                  >
                                    <SelectTrigger className="text-sm h-8">
                                      <SelectValue placeholder="Type d'étape" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {stepTypeOptions.map(option => (
                                        <SelectItem key={option.value} value={option.value}>
                                          {option.icon} {option.label}
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-xs h-8"
                                    onClick={() => openMapForStep(index)}
                                  >
                                    <MapPin className="h-3 w-3 mr-1" /> 
                                    {step.latitude ? 'Modifier lieu' : 'Choisir lieu'}
                                  </Button>
                                </div>
                                
                                <Input
                                  value={step.location || ''}
                                  onChange={(e) => updateStep(index, { location: e.target.value })}
                                  placeholder="Adresse / Lieu"
                                  className="text-sm"
                                />
                                
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="flex items-center">
                                    <Clock className="h-3 w-3 mr-1" />
                                    <Input
                                      type="number"
                                      value={step.duration || 0}
                                      onChange={(e) => updateStep(index, { duration: parseInt(e.target.value) })}
                                      placeholder="Durée (min)"
                                      className="text-xs h-6 py-0"
                                    />
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="h-3 w-3 mr-1" />
                                    <Input
                                      type="number"
                                      value={step.cost || 0}
                                      onChange={(e) => updateStep(index, { cost: parseInt(e.target.value) })}
                                      placeholder="Coût (€)"
                                      className="text-xs h-6 py-0"
                                    />
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    
                    {steps.length === 0 && (
                      <div className="text-center p-8 border border-dashed rounded-lg">
                        <p className="text-nomadly-text-light mb-2">Aucune étape pour le moment</p>
                        <Button onClick={addStep} variant="outline" size="sm">
                          <PlusCircle className="h-4 w-4 mr-1" />
                          Ajouter votre première étape
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle />
        
        {/* Colonne centrale: Carte */}
        <ResizablePanel defaultSize={40}>
          <div className="h-full overflow-hidden">
            {mapError ? (
              <FallbackMap height="100%" onRetry={handleRetryMap} />
            ) : (
              <ItineraryMap 
                steps={steps}
                selectedStepIndex={selectedStepIndex}
                onStepClick={setSelectedStepIndex}
                height="100%"
                onMapClick={(lat, lng) => {
                  if (selectedStepIndex !== null) {
                    updateStep(selectedStepIndex, { latitude: lat, longitude: lng });
                  }
                }}
              />
            )}
          </div>
        </ResizablePanel>
        
        <ResizableHandle withHandle />
        
        {/* Colonne droite: Aperçu et stats */}
        <ResizablePanel defaultSize={30}>
          <div className="p-4 h-full overflow-y-auto">
            <h2 className="text-xl font-semibold text-nomadly-green mb-4">Aperçu du voyage</h2>
            
            <div className="bg-white rounded-lg p-4 mb-6 shadow-sm">
              <h3 className="font-medium text-lg mb-2">{itineraryTitle || 'Sans titre'}</h3>
              <p className="text-nomadly-text-light text-sm mb-3">
                {itineraryDescription || 'Aucune description'}
              </p>
              
              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="bg-nomadly-beige p-2 rounded">
                  <p className="text-xs text-nomadly-text-light">Distance</p>
                  <p className="font-semibold">{totalDistance} km</p>
                </div>
                <div className="bg-nomadly-beige p-2 rounded">
                  <p className="text-xs text-nomadly-text-light">Durée</p>
                  <p className="font-semibold">{Math.floor(estimatedTime / 60)}h {estimatedTime % 60}m</p>
                </div>
                <div className="bg-nomadly-beige p-2 rounded">
                  <p className="text-xs text-nomadly-text-light">Budget</p>
                  <p className="font-semibold">{estimatedCost} €</p>
                </div>
              </div>
              
              <div className="space-y-2">
                {steps.map((step, index) => (
                  <div key={index} className="flex items-center text-sm border-b pb-2">
                    <div className="w-6 h-6 rounded-full bg-nomadly-blue flex items-center justify-center text-xs mr-2 flex-shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{step.title}</p>
                      <p className="text-nomadly-text-light text-xs">
                        {stepTypeOptions.find(opt => opt.value === step.step_type)?.icon} {step.location || 'Emplacement non défini'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <Button onClick={handleSaveItinerary} variant="cta" className="w-full">
                <Flag className="h-4 w-4 mr-1" /> 
                Sauvegarder l'itinéraire
              </Button>
              
              <Button variant="outline" className="w-full">
                Aperçu PDF
              </Button>
            </div>
            
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium mb-2">Conseils Nomadly</h3>
                <ul className="text-sm space-y-2 text-nomadly-text-light">
                  <li className="flex items-start">
                    <span className="text-nomadly-green mr-2">•</span>
                    Ajoutez des arrêts toutes les 2-3 heures pour votre confort.
                  </li>
                  <li className="flex items-start">
                    <span className="text-nomadly-green mr-2">•</span>
                    Pensez à inclure des parkings camping-car pour les nuits.
                  </li>
                  <li className="flex items-start">
                    <span className="text-nomadly-green mr-2">•</span>
                    Les points d'eau et stations de vidange sont essentiels pour les longs voyages.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      {/* Remplacer MapLocationSelector par LocationPicker */}
      <LocationPicker
        isOpen={mapModalOpen}
        onClose={() => setMapModalOpen(false)}
        selectedStepIndex={selectedStepIndex}
        initialLat={selectedStepIndex !== null && steps[selectedStepIndex]?.latitude ? steps[selectedStepIndex].latitude! : null}
        initialLng={selectedStepIndex !== null && steps[selectedStepIndex]?.longitude ? steps[selectedStepIndex].longitude! : null}
        onLocationSelect={handleLocationSelect}
        steps={steps}
      />
    </div>
  );
};

export default ItineraryCreate;
