
import { Itinerary, ItineraryStep, ItineraryTag } from './index';

// Types spécifiques pour l'interface d'administration des itinéraires
export interface ItineraryFormData extends Omit<Itinerary, 'id' | 'created_at' | 'updated_at'> {
  id?: string;
  tags?: string[];
}

export interface ItineraryStepFormData extends Omit<ItineraryStep, 'id' | 'created_at' | 'updated_at'> {
  id?: string;
  files?: File[];
  location?: string;
  media?: string[];
  step_type?: string;
  cost?: number;
  duration?: number;
  is_recommended?: boolean;
}

export type StepType = 'visit' | 'food' | 'accommodation' | 'activity' | 'parking' | 'restaurant' | 'local' | 'night' | 'gas';

export interface GeoPathPoint {
  lat: number;
  lng: number;
}

export interface MediaFile {
  id: string;
  url: string;
  type: 'image' | 'video' | 'pdf';
  isMain?: boolean;
}

export interface ItineraryWithDetails {
  itinerary: Itinerary;
  steps: ItineraryStep[];
  tags: ItineraryTag[];
}

export type EditorMode = 'create' | 'edit' | 'view';

// Re-export types from index to make them available to importers
export type { Itinerary, ItineraryStep, ItineraryTag };
