
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';
import { 
  Itinerary, 
  ItineraryStep, 
  ItineraryTag,
  EditorMode
} from '@/types/itineraryTypes';
import { parseItinerary, parseItinerarySteps, parseItineraryTags } from '@/utils/dataParser';
import { useNotifier } from '@/hooks/useNotifier';
import { TOAST_MESSAGES } from '@/utils/toastMessages';

interface UseItineraryFormProps {
  id?: string;
  mode: EditorMode;
}

interface UseItineraryFormReturn {
  itinerary: Itinerary | null;
  steps: Partial<ItineraryStep>[];
  allTags: ItineraryTag[];
  selectedTags: string[];
  mainMedia: string[];
  loading: boolean;
  saving: boolean;
  isDeleting: boolean;
  
  // Itinerary methods
  setItinerary: (itinerary: Itinerary) => void;
  updateItineraryField: <K extends keyof Itinerary>(field: K, value: Itinerary[K]) => void;
  toggleBooleanField: (field: 'is_premium' | 'is_for_children') => void;
  setMainMedia: (media: string[]) => void;
  
  // Tags methods
  toggleTag: (tagId: string) => void;
  
  // Steps methods
  addStep: () => void;
  updateStep: (index: number, updatedStep: Partial<ItineraryStep>) => void;
  deleteStep: (index: number) => void;
  reorderSteps: (result: any) => void;
  
  // Actions
  saveItinerary: () => Promise<string | undefined>;
  deleteItinerary: () => Promise<void>;
}

/**
 * Custom hook to manage itinerary form state and operations
 */
export const useItineraryForm = ({ id, mode }: UseItineraryFormProps): UseItineraryFormReturn => {
  const isCreating = mode === 'create';
  const { notifySuccess, notifyError } = useNotifier();
  
  // State
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [steps, setSteps] = useState<Partial<ItineraryStep>[]>([]);
  const [allTags, setAllTags] = useState<ItineraryTag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [mainMedia, setMainMedia] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  /**
   * Creates a new empty step
   */
  const createEmptyStep = (dayNumber: number): Partial<ItineraryStep> => ({
    day_number: dayNumber,
    title: '',
    description: '',
    location: '',
    latitude: null,
    longitude: null,
    media: [],
    step_type: 'visit',
  });

  /**
   * Fetches tags from the database
   */
  const fetchTags = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('itinerary_tags')
        .select('*')
        .order('name');
      
      if (error) throw error;
      
      // Use parseItineraryTags to ensure type safety
      setAllTags(parseItineraryTags(data || []));
    } catch (error: any) {
      console.error('Erreur lors du chargement des tags:', error.message);
      notifyError('Erreur lors du chargement des tags');
    }
  }, [notifyError]);

  /**
   * Fetches itinerary data if in edit mode
   */
  const fetchItinerary = useCallback(async () => {
    if (isCreating || !id) return;
    
    try {
      setLoading(true);
      // Fetch itinerary data
      const { data: itineraryData, error: itineraryError } = await supabase
        .from('itineraries')
        .select('*')
        .eq('id', id)
        .single();
      
      if (itineraryError) throw itineraryError;
      
      // Parse itinerary data to ensure proper typing
      const parsedItinerary = parseItinerary(itineraryData);
      setItinerary(parsedItinerary);
      
      // Fetch itinerary steps
      const { data: stepsData, error: stepsError } = await supabase
        .from('itinerary_steps')
        .select('*')
        .eq('itinerary_id', id)
        .order('day_number', { ascending: true });
      
      if (stepsError) throw stepsError;
      
      // Parse steps data to ensure proper typing
      if (stepsData) {
        const parsedSteps = parseItinerarySteps(stepsData);
        setSteps(parsedSteps);
      }
      
      // Fetch itinerary tags
      const { data: tagsRelations, error: tagsError } = await supabase
        .from('itinerary_tag_relations')
        .select('tag_id')
        .eq('itinerary_id', id);
      
      if (tagsError) throw tagsError;
      
      setSelectedTags(tagsRelations?.map(relation => relation.tag_id) || []);
      
      if (parsedItinerary?.thumbnail_url) {
        setMainMedia([parsedItinerary.thumbnail_url]);
      }
    } catch (error: any) {
      console.error('❌ Erreur lors du chargement de l\'itinéraire:', error.message);
      notifyError('Impossible de charger l\'itinéraire');
    } finally {
      setLoading(false);
    }
  }, [id, isCreating, notifyError]);

  /**
   * Initialize data on component mount
   */
  useEffect(() => {
    fetchTags();
    
    if (isCreating) {
      // Initialize new itinerary for creation mode
      const defaultItinerary: Itinerary = {
        id: '',
        title: '',
        short_description: '',
        duration: 1,
        type: 'Famille',
        difficulty: 'moderate',
        status: 'premium',
        thumbnail_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_premium: true,
        is_for_children: false
      };
      setItinerary(defaultItinerary);
      setSteps([createEmptyStep(1)]);
      setLoading(false);
    } else {
      // Fetch data for edit mode
      fetchItinerary();
    }
  }, [fetchItinerary, fetchTags, isCreating]);

  /**
   * Update a specific field in the itinerary object
   */
  const updateItineraryField = useCallback(<K extends keyof Itinerary>(field: K, value: Itinerary[K]) => {
    if (!itinerary) return;
    
    setItinerary(prevItinerary => {
      if (!prevItinerary) return prevItinerary;
      return {
        ...prevItinerary,
        [field]: value
      };
    });
  }, [itinerary]);

  /**
   * Toggle boolean fields like is_premium or is_for_children
   */
  const toggleBooleanField = useCallback((field: 'is_premium' | 'is_for_children') => {
    if (!itinerary) return;
    
    setItinerary({
      ...itinerary,
      [field]: !itinerary[field]
    });
  }, [itinerary]);

  /**
   * Add a new step to the itinerary
   */
  const addStep = useCallback(() => {
    const newDayNumber = steps.length > 0 
      ? Math.max(...steps.map(s => s.day_number || 0)) + 1 
      : 1;
    
    setSteps(prevSteps => [...prevSteps, createEmptyStep(newDayNumber)]);
  }, [steps]);

  /**
   * Update an existing step at the given index
   */
  const updateStep = useCallback((index: number, updatedStep: Partial<ItineraryStep>) => {
    setSteps(prevSteps => {
      const newSteps = [...prevSteps];
      newSteps[index] = { ...newSteps[index], ...updatedStep };
      return newSteps;
    });
  }, []);

  /**
   * Delete a step at the given index and reorder day numbers
   */
  const deleteStep = useCallback((index: number) => {
    setSteps(prevSteps => {
      const newSteps = [...prevSteps];
      newSteps.splice(index, 1);
      
      // Reorder day numbers
      return newSteps.map((step, idx) => ({
        ...step,
        day_number: idx + 1
      }));
    });
  }, []);

  /**
   * Handle drag and drop reordering of steps
   */
  const reorderSteps = useCallback((result: any) => {
    if (!result.destination) return;
    
    setSteps(prevSteps => {
      const reorderedSteps = Array.from(prevSteps);
      const [reorderedItem] = reorderedSteps.splice(result.source.index, 1);
      reorderedSteps.splice(result.destination.index, 0, reorderedItem);
      
      // Update day numbers after reordering
      return reorderedSteps.map((step, idx) => ({
        ...step,
        day_number: idx + 1
      }));
    });
  }, []);

  /**
   * Toggle a tag selection
   */
  const toggleTag = useCallback((tagId: string) => {
    setSelectedTags(prevTags => {
      if (prevTags.includes(tagId)) {
        return prevTags.filter(id => id !== tagId);
      } else {
        return [...prevTags, tagId];
      }
    });
  }, []);

  /**
   * Save the itinerary to the database
   * Returns the ID of the saved itinerary, or undefined if there was an error
   */
  const saveItinerary = useCallback(async () => {
    if (!itinerary) return;

    setSaving(true);
    try {
      let itineraryId = id;
      
      // Update thumbnail from mainMedia
      const updatedItinerary = {
        ...itinerary,
        thumbnail_url: mainMedia.length > 0 ? mainMedia[0] : null,
      };
      
      // Create or update itinerary
      if (isCreating) {
        const { data, error } = await supabase
          .from('itineraries')
          .insert(updatedItinerary)
          .select('id')
          .single();
        
        if (error) throw error;
        itineraryId = data.id;
        notifySuccess(TOAST_MESSAGES.success.itineraryCreated);
      } else {
        const { error } = await supabase
          .from('itineraries')
          .update(updatedItinerary)
          .eq('id', id);
        
        if (error) throw error;
        notifySuccess(TOAST_MESSAGES.success.itineraryUpdated);
      }
      
      // Save steps for this itinerary
      if (itineraryId) {
        // Delete existing steps if not creating
        if (!isCreating) {
          await supabase
            .from('itinerary_steps')
            .delete()
            .eq('itinerary_id', itineraryId);
        }
        
        // Make sure all required fields are present before saving
        const stepsToSave = steps.map(step => ({
          itinerary_id: itineraryId,
          title: step.title || '',
          description: step.description || '',
          day_number: step.day_number || 0,
          latitude: step.latitude || 0,
          longitude: step.longitude || 0,
          location: step.location || '',
          step_type: step.step_type || 'visit',
          media: step.media || [],
          image_url: step.image_url
        }));
        
        const { error: stepsError } = await supabase
          .from('itinerary_steps')
          .insert(stepsToSave);
        
        if (stepsError) throw stepsError;
        
        // Handle tags relations
        if (!isCreating) {
          // Delete existing relations
          await supabase
            .from('itinerary_tag_relations')
            .delete()
            .eq('itinerary_id', itineraryId);
        }
        
        // Insert new relations
        if (selectedTags.length > 0) {
          const tagRelations = selectedTags.map(tagId => ({
            itinerary_id: itineraryId,
            tag_id: tagId
          }));
          
          const { error: tagsError } = await supabase
            .from('itinerary_tag_relations')
            .insert(tagRelations);
          
          if (tagsError) throw tagsError;
        }
      }

      return itineraryId;
    } catch (error: any) {
      console.error('Erreur lors de la sauvegarde de l\'itinéraire:', error.message);
      notifyError(TOAST_MESSAGES.error.saveFailed);
      return undefined;
    } finally {
      setSaving(false);
    }
  }, [id, isCreating, itinerary, mainMedia, steps, selectedTags, notifySuccess, notifyError]);

  /**
   * Delete the itinerary from the database
   */
  const deleteItinerary = useCallback(async () => {
    if (!id || isCreating) return;
    
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from('itineraries')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      notifySuccess(TOAST_MESSAGES.success.itineraryDeleted);
    } catch (error: any) {
      console.error('Erreur lors de la suppression de l\'itinéraire:', error.message);
      notifyError(TOAST_MESSAGES.error.deleteFailed);
      throw error;
    } finally {
      setIsDeleting(false);
    }
  }, [id, isCreating, notifySuccess, notifyError]);

  return {
    itinerary,
    steps,
    allTags,
    selectedTags,
    mainMedia,
    loading,
    saving,
    isDeleting,
    
    // Methods
    setItinerary,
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
  };
};
