import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Guide {
  id: string;
  title: string;
  excerpt: string;
  category: string;
  read_time: string;
  image_url: string | null;
  content: string[];
  language: string;
  slug: string;
  tags?: string[];
  meta_title?: string | null;
  meta_description?: string | null;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export type GuideInsert = Omit<Guide, 'id' | 'created_at' | 'updated_at'>;
export type GuideUpdate = Partial<GuideInsert>;

// Fetch all guides (for admin)
export const useAllGuides = () => {
  return useQuery({
    queryKey: ['guides', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('*')
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data as Guide[];
    },
  });
};

// Fetch published guides only (for public) with language filter
export const usePublishedGuides = (lang: string = 'fr') => {
  return useQuery({
    queryKey: ['guides', 'published', lang],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('*')
        .eq('is_published', true)
        .eq('language', lang)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data as Guide[];
    },
  });
};

// Fetch a single guide by slug and language
export const useGuideBySlug = (slug: string, lang: string = 'fr') => {
  return useQuery({
    queryKey: ['guide', slug, lang],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('guides')
        .select('*')
        .eq('slug', slug)
        .eq('language', lang)
        .eq('is_published', true)
        .single();

      if (error) throw error;
      return data as Guide;
    },
    enabled: !!slug,
  });
};

// Create a new guide
export const useCreateGuide = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (guide: GuideInsert) => {
      const { data, error } = await supabase
        .from('guides')
        .insert(guide)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guides'] });
      toast.success("Guide créé avec succès");
    },
    onError: (error: Error) => {
      toast.error("Erreur lors de la création du guide: " + error.message);
    },
  });
};

// Update a guide
export const useUpdateGuide = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: GuideUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('guides')
        .update(updates)
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error("Sécurité (RLS) : La base de données a silencieusement rejeté l'enregistrement de l'image.");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guides'] });
      queryClient.invalidateQueries({ queryKey: ['guide'] });
      toast.success("Guide mis à jour avec succès");
    },
    onError: (error: Error) => {
      toast.error("Erreur lors de la mise à jour: " + error.message);
    },
  });
};

// Delete a guide
export const useDeleteGuide = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('guides')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['guides'] });
      toast.success("Guide supprimé avec succès");
    },
    onError: (error: Error) => {
      toast.error("Erreur lors de la suppression: " + error.message);
    },
  });
};

// Toggle publish status
export const useToggleGuidePublish = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, is_published }: { id: string; is_published: boolean }) => {
      const { data, error } = await supabase
        .from('guides')
        .update({ is_published })
        .eq('id', id)
        .select()
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['guides'] });
      toast.success(data.is_published ? "Guide publié" : "Guide dépublié");
    },
    onError: (error: Error) => {
      toast.error("Erreur: " + error.message);
    },
  });
};
