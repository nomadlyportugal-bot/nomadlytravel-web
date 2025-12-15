import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CampervanTranslation {
  id: string;
  campervan_id: string;
  language: 'en' | 'pt' | 'es';
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export type TranslationInput = Omit<CampervanTranslation, 'id' | 'created_at' | 'updated_at'>;

// Fetch translations for a specific campervan
export const useCampervanTranslations = (campervanId: string | undefined) => {
  return useQuery({
    queryKey: ["campervan-translations", campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from("campervan_translations")
        .select("*")
        .eq("campervan_id", campervanId);

      if (error) throw error;
      return data as CampervanTranslation[];
    },
    enabled: !!campervanId,
  });
};

// Save or update translations
export const useSaveCampervanTranslations = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (translations: TranslationInput[]) => {
      // Upsert each translation
      for (const translation of translations) {
        if (!translation.name.trim()) continue; // Skip empty translations
        
        const { error } = await supabase
          .from("campervan_translations")
          .upsert(
            {
              campervan_id: translation.campervan_id,
              language: translation.language,
              name: translation.name,
              description: translation.description,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'campervan_id,language',
            }
          );

        if (error) throw error;
      }
    },
    onSuccess: (_, variables) => {
      if (variables.length > 0) {
        queryClient.invalidateQueries({ 
          queryKey: ["campervan-translations", variables[0].campervan_id] 
        });
      }
    },
  });
};

// Delete a translation
export const useDeleteCampervanTranslation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ campervanId, language }: { campervanId: string; language: string }) => {
      const { error } = await supabase
        .from("campervan_translations")
        .delete()
        .eq("campervan_id", campervanId)
        .eq("language", language);

      if (error) throw error;
    },
    onSuccess: (_, { campervanId }) => {
      queryClient.invalidateQueries({ 
        queryKey: ["campervan-translations", campervanId] 
      });
    },
  });
};
