import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertCircle, Save, Trash, BookOpen, Download } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { useNotifier } from '@/hooks/useNotifier';
import { useItineraryForm } from '@/hooks/admin/useItineraryForm';
import { ItineraryForm } from '@/components/admin/ItineraryForm';
import { StepListManager } from '@/components/admin/StepListManager';
import { LocationPicker } from '@/components/admin/LocationPicker';
import { ItineraryPreview } from '@/components/admin/ItineraryPreview';

const AdminItineraryEdit = () => {
  const { id } = useParams<{ id: string }>();
  const isCreating = id === 'new';
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { notifySuccess, notifyError } = useNotifier();
  
  // Custom hook for form state and operations
  const {
    itinerary,
    steps,
    allTags,
    selectedTags,
    mainMedia,
    loading,
    saving,
    isDeleting,
    updateItineraryField,
    toggleBooleanField,
    setMainMedia,
    toggleTag,
    addStep,
    updateStep,
    deleteStep,
    reorderSteps,
    saveItinerary,
    deleteItinerary
  } = useItineraryForm({ id, mode: isCreating ? 'create' : 'edit' });
  
  // UI state
  const [activeTab, setActiveTab] = useState('details');
  const [mapDialogOpen, setMapDialogOpen] = useState(false);
  const [mapDialogConfig, setMapDialogConfig] = useState<{
    stepIndex: number;
    initialLat: number | null;
    initialLng: number | null;
    onSelect: (lat: number, lng: number) => void;
  } | null>(null);

  // Check for admin access
  React.useEffect(() => {
    if (!user || !profile || !profile.is_admin) {
      navigate('/dashboard');
      return;
    }
  }, [user, profile, navigate]);

  const handleSaveItinerary = async () => {
    try {
      const savedId = await saveItinerary();
      if (savedId && isCreating) {
        navigate(`/admin/itineraries/${savedId}`);
      }
    } catch (error) {
      console.error('Error saving itinerary:', error);
    }
  };

  const handleShowMapPicker = useCallback((stepIndex: number, lat: number | null, lng: number | null, onSelect: (lat: number, lng: number) => void) => {
    setMapDialogConfig({
      stepIndex,
      initialLat: lat,
      initialLng: lng,
      onSelect
    });
    setMapDialogOpen(true);
  }, []);

  const handleMapSelect = (lat: number, lng: number) => {
    if (mapDialogConfig) {
      mapDialogConfig.onSelect(lat, lng);
      setMapDialogOpen(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-nomadly-green mx-auto"></div>
          <p className="mt-4 text-nomadly-soft-gray">Chargement de l'itinéraire...</p>
        </div>
      </div>
    );
  }

  // Not found state
  if (!itinerary && !isCreating) {
    return (
      <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-nomadly-accent mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-nomadly-soft-gray">Itinéraire introuvable</h2>
          <p className="text-nomadly-soft-gray/80 mb-6">L'itinéraire que vous essayez de modifier n'existe pas.</p>
          <Button asChild>
            <a href="/admin/itineraries">Retour à la liste des itinéraires</a>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 py-8 bg-nomadly-light-beige">
      <Card>
        <CardHeader className="flex flex-row items-center">
          <div className="flex-1">
            <CardTitle className="text-2xl font-bold">
              {isCreating ? "Créer un nouvel itinéraire" : "Modifier l'itinéraire"}
            </CardTitle>
          </div>
          <div className="flex gap-2">
            {!isCreating && (
              <>
                <Button asChild variant="outline">
                  <a href={`/itineraries/${id}`} target="_blank" rel="noopener noreferrer">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Aperçu
                  </a>
                </Button>
                <Button asChild variant="outline">
                  <a href="#" onClick={(e) => { e.preventDefault(); alert("Génération de PDF à implémenter"); }}>
                    <Download className="h-4 w-4 mr-2" />
                    PDF
                  </a>
                </Button>
              </>
            )}
            <Button onClick={handleSaveItinerary} disabled={saving} className="bg-nomadly-green hover:bg-nomadly-green/90">
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="details">Détails</TabsTrigger>
              <TabsTrigger value="steps">Étapes ({steps.length})</TabsTrigger>
              <TabsTrigger value="preview">Aperçu</TabsTrigger>
            </TabsList>
            
            <TabsContent value="details">
              {itinerary && (
                <ItineraryForm 
                  itinerary={itinerary}
                  allTags={allTags}
                  selectedTags={selectedTags}
                  mainMedia={mainMedia}
                  itineraryId={id || uuidv4()}
                  onFieldChange={updateItineraryField}
                  onToggleBooleanField={toggleBooleanField}
                  onToggleTag={toggleTag}
                  onMediaChange={setMainMedia}
                />
              )}
              
              {/* Danger Zone */}
              {!isCreating && (
                <div className="mt-6">
                  <Card className="border-destructive">
                    <CardHeader>
                      <CardTitle className="text-destructive">Zone de danger</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" className="w-full">
                            <Trash className="h-4 w-4 mr-2" />
                            Supprimer l'itinéraire
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Êtes-vous sûr ?</DialogTitle>
                            <DialogDescription>
                              Cette action ne peut pas être annulée. Cela supprimera définitivement l'itinéraire
                              et toutes les données associées.
                            </DialogDescription>
                          </DialogHeader>
                          <DialogFooter>
                            <Button variant="outline" onClick={() => {}}>Annuler</Button>
                            <Button 
                              variant="destructive" 
                              onClick={async () => {
                                try {
                                  await deleteItinerary();
                                  navigate('/admin/itineraries');
                                } catch (error) {
                                  console.error('Error deleting itinerary', error);
                                }
                              }} 
                              disabled={isDeleting}
                            >
                              {isDeleting ? "Suppression..." : "Supprimer définitivement"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="steps">
              <StepListManager 
                steps={steps}
                itineraryId={id || uuidv4()}
                onStepChange={updateStep}
                onStepDelete={deleteStep}
                onReorderSteps={reorderSteps}
                onAddStep={addStep}
                showMapPicker={handleShowMapPicker}
              />
            </TabsContent>
            
            <TabsContent value="preview">
              <ItineraryPreview
                itinerary={itinerary}
                steps={steps}
                selectedTags={selectedTags}
                allTags={allTags}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Map Selection Dialog */}
      {mapDialogConfig && (
        <LocationPicker
          steps={steps}
          isOpen={mapDialogOpen}
          onClose={() => setMapDialogOpen(false)}
          selectedStepIndex={mapDialogConfig.stepIndex}
          initialLat={mapDialogConfig.initialLat}
          initialLng={mapDialogConfig.initialLng}
          onLocationSelect={handleMapSelect}
        />
      )}
    </div>
  );
};

export default AdminItineraryEdit;
