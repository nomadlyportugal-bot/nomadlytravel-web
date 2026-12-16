
import { Itinerary, ItineraryStep, ItineraryTag } from "@/types";

/**
 * Type guard pour vérifier si la valeur est bien de type 'free' ou 'premium'
 */
export function isValidStatus(status: unknown): status is 'free' | 'premium' {
  return typeof status === 'string' && (status === 'free' || status === 'premium');
}

/**
 * Type guard pour vérifier si la valeur est une chaîne de caractères
 */
export function isString(value: unknown): value is string {
  return typeof value === 'string';
}

/**
 * Type guard pour vérifier si la valeur est un nombre
 */
export function isNumber(value: unknown): value is number {
  return typeof value === 'number' && !isNaN(value);
}

/**
 * Type guard pour vérifier si la valeur est un boolean
 */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

/**
 * Type guard pour vérifier si la valeur est un tableau
 */
export function isArray<T>(value: unknown, itemGuard?: (item: unknown) => item is T): value is T[] {
  if (!Array.isArray(value)) return false;
  if (!itemGuard) return true;
  return value.every(item => itemGuard(item));
}

/**
 * Parse une valeur en tableau de chaînes
 */
export function parseStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter(isString);
  }
  return [];
}

/**
 * Parse les données d'un tag pour assurer qu'il contient updated_at
 */
export function parseItineraryTag(data: any): ItineraryTag {
  if (!data) {
    throw new Error("Les données du tag sont manquantes");
  }

  // S'assurer que updated_at est présent, sinon utiliser created_at ou générer
  const updated_at = isString(data.updated_at) 
    ? data.updated_at 
    : (isString(data.created_at) ? data.created_at : new Date().toISOString());

  return {
    id: isString(data.id) ? data.id : '',
    name: isString(data.name) ? data.name : '',
    created_at: isString(data.created_at) ? data.created_at : new Date().toISOString(),
    updated_at,
    description: isString(data.description) ? data.description : undefined
  };
}

/**
 * Parse un tableau de tags
 */
export function parseItineraryTags(dataArray: any[]): ItineraryTag[] {
  if (!Array.isArray(dataArray)) return [];
  
  return dataArray
    .map(data => {
      try {
        return parseItineraryTag(data);
      } catch (error) {
        console.error("Erreur lors du parsing d'un tag:", error);
        return null;
      }
    })
    .filter((item): item is ItineraryTag => item !== null);
}

/**
 * Transforme les données brutes de Supabase en objet Itinerary correctement typé
 * @param data Données brutes à parser
 * @param defaultStatus Statut par défaut si le statut est invalide
 * @returns Un objet Itinerary correctement typé
 * @throws {Error} Si des propriétés essentielles sont manquantes
 */
export function parseItinerary(data: any, defaultStatus: 'free' | 'premium' = 'free'): Itinerary {
  // Vérification des champs obligatoires
  if (!data) {
    throw new Error("Les données d'itinéraire sont manquantes");
  }

  // Extraire ID (requis)
  const id = isString(data.id) ? data.id : (() => {
    throw new Error("L'identifiant de l'itinéraire est invalide");
  })();

  // Extraire titre (requis)
  const title = isString(data.title) ? data.title : (() => {
    throw new Error("Le titre de l'itinéraire est invalide");
  })();

  // Parser le status avec validation stricte
  const status = isValidStatus(data.status) ? data.status : defaultStatus;

  // Construire l'objet Itinerary avec des valeurs parsées et des fallbacks pour les options
  return {
    id,
    title,
    short_description: isString(data.short_description) ? data.short_description : '',
    duration: isNumber(data.duration) ? data.duration : 1,
    type: isString(data.type) ? data.type : '',
    difficulty: isString(data.difficulty) ? data.difficulty : 'moderate',
    status,
    thumbnail_url: isString(data.thumbnail_url) ? data.thumbnail_url : undefined,
    created_at: isString(data.created_at) ? data.created_at : new Date().toISOString(),
    updated_at: isString(data.updated_at) ? data.updated_at : new Date().toISOString(),
    
    // Champs optionnels avec validation
    is_premium: isBoolean(data.is_premium) ? data.is_premium : (status === 'premium'),
    is_for_children: isBoolean(data.is_for_children) ? data.is_for_children : false,
    slug: isString(data.slug) ? data.slug : undefined,
    region: isArray<string>(data.region, isString) ? data.region : parseStringArray(data.region),
    categories: isArray<string>(data.categories, isString) ? data.categories : parseStringArray(data.categories),
    map_path: data.map_path || undefined,
    illustration: isArray<string>(data.illustration, isString) ? data.illustration : parseStringArray(data.illustration),
    downloadable_pdf_url: isString(data.downloadable_pdf_url) ? data.downloadable_pdf_url : undefined,
    created_by: isString(data.created_by) ? data.created_by : undefined
  };
}

/**
 * Transforme les données brutes de Supabase en objet ItineraryStep correctement typé
 * @param data Données brutes à parser
 * @returns Un objet ItineraryStep correctement typé
 */
export function parseItineraryStep(data: any): ItineraryStep {
  if (!data) {
    throw new Error("Les données d'étape sont manquantes");
  }

  // Valider le step_type
  const validStepTypes = ['visit', 'food', 'accommodation', 'activity'] as const;
  const step_type = isString(data.step_type) && 
                    validStepTypes.includes(data.step_type as any) ? 
                    data.step_type as 'visit' | 'food' | 'accommodation' | 'activity' : 
                    'visit';

  return {
    id: isString(data.id) ? data.id : '',
    itinerary_id: isString(data.itinerary_id) ? data.itinerary_id : '',
    step_number: isNumber(data.step_number) ? data.step_number : (data.day_number || 1),
    day_number: isNumber(data.day_number) ? data.day_number : 1,
    title: isString(data.title) ? data.title : '',
    description: isString(data.description) ? data.description : '',
    location: isString(data.location) ? data.location : '',
    latitude: isNumber(data.latitude) ? data.latitude : 0,
    longitude: isNumber(data.longitude) ? data.longitude : 0,
    image_url: isString(data.image_url) ? data.image_url : undefined,
    media_url: isString(data.media_url) ? data.media_url : undefined,
    created_at: isString(data.created_at) ? data.created_at : new Date().toISOString(),
    updated_at: isString(data.updated_at) ? data.updated_at : new Date().toISOString(),
    media: isArray<string>(data.media, isString) ? data.media : [],
    type: isString(data.type) ? data.type : step_type,
    step_type
  };
}

/**
 * Parse un tableau d'objets bruts en tableau d'objets Itinerary correctement typés
 */
export function parseItineraries(dataArray: any[]): Itinerary[] {
  if (!Array.isArray(dataArray)) return [];
  
  return dataArray
    .map(data => {
      try {
        return parseItinerary(data);
      } catch (error) {
        console.error("Erreur lors du parsing d'un itinéraire:", error);
        return null;
      }
    })
    .filter((item): item is Itinerary => item !== null);
}

/**
 * Parse un tableau d'objets bruts en tableau d'objets ItineraryStep correctement typés
 */
export function parseItinerarySteps(dataArray: any[]): ItineraryStep[] {
  if (!Array.isArray(dataArray)) return [];
  
  return dataArray
    .map(data => {
      try {
        return parseItineraryStep(data);
      } catch (error) {
        console.error("Erreur lors du parsing d'une étape d'itinéraire:", error);
        return null;
      }
    })
    .filter((item): item is ItineraryStep => item !== null);
}
