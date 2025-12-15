import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Campervan } from "./useCampervans";

interface LocalizedContent {
  name: string;
  description: string | null;
  isTranslated: boolean;
}

// Get localized content for a single campervan
export const useLocalizedCampervan = (campervan: Campervan | null | undefined): LocalizedContent => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language.split('-')[0]; // Get base language (e.g., 'en' from 'en-US')

  const { data: translation } = useQuery({
    queryKey: ["campervan-translation", campervan?.id, currentLanguage],
    queryFn: async () => {
      if (!campervan?.id || currentLanguage === 'fr') return null;
      
      const { data, error } = await supabase
        .from("campervan_translations")
        .select("name, description")
        .eq("campervan_id", campervan.id)
        .eq("language", currentLanguage)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!campervan?.id && currentLanguage !== 'fr',
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  // If French or no campervan, return original
  if (!campervan) {
    return { name: '', description: null, isTranslated: false };
  }

  // If French, return original content
  if (currentLanguage === 'fr') {
    return {
      name: campervan.name,
      description: campervan.description,
      isTranslated: false,
    };
  }

  // If translation exists and has content, use it
  if (translation?.name) {
    return {
      name: translation.name,
      description: translation.description || campervan.description,
      isTranslated: true,
    };
  }

  // Fallback to original content
  return {
    name: campervan.name,
    description: campervan.description,
    isTranslated: false,
  };
};

// Batch fetch translations for multiple campervans
export const useLocalizedCampervans = (campervans: Campervan[]) => {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language.split('-')[0];
  
  const campervanIds = campervans.map(c => c.id);

  const { data: translations } = useQuery({
    queryKey: ["campervan-translations-batch", campervanIds, currentLanguage],
    queryFn: async () => {
      if (currentLanguage === 'fr' || campervanIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from("campervan_translations")
        .select("campervan_id, name, description")
        .in("campervan_id", campervanIds)
        .eq("language", currentLanguage);

      if (error) throw error;
      
      // Create a map for quick lookup
      const translationMap: Record<string, { name: string; description: string | null }> = {};
      data?.forEach(t => {
        translationMap[t.campervan_id] = { name: t.name, description: t.description };
      });
      
      return translationMap;
    },
    enabled: currentLanguage !== 'fr' && campervanIds.length > 0,
    staleTime: 1000 * 60 * 5,
  });

  // Return campervans with localized content
  return campervans.map(campervan => {
    const translation = translations?.[campervan.id];
    
    if (currentLanguage === 'fr' || !translation?.name) {
      return {
        ...campervan,
        localizedName: campervan.name,
        localizedDescription: campervan.description,
        isTranslated: false,
      };
    }

    return {
      ...campervan,
      localizedName: translation.name,
      localizedDescription: translation.description || campervan.description,
      isTranslated: true,
    };
  });
};
