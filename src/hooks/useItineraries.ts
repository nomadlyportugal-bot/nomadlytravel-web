import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Database } from "@/integrations/supabase/types";

import { generateSlug, isUuid } from "@/lib/slug-utils";



type Itinerary = Database["public"]["Tables"]["itineraries"]["Row"];
type ItineraryStop = Database["public"]["Tables"]["itinerary_stops"]["Row"];

export type ItineraryWithStops = Itinerary & {
  stops: ItineraryStop[];
};

export const useItineraries = (filters?: {
  difficulty?: string;
  tags?: string[];
  minDuration?: number;
  maxDuration?: number;
}) => {
  return useQuery({
    queryKey: ["itineraries", filters],
    queryFn: async () => {
      let query = supabase
        .from("itineraries")
        .select(`
          *,
          stops:itinerary_stops(*)
        `)
        .eq("is_public", true)
        .order("created_at", { ascending: false });

      if (filters?.difficulty && filters.difficulty !== "all") {
        query = query.eq("difficulty", filters.difficulty as "easy" | "moderate" | "hard");
      }

      if (filters?.minDuration) {
        query = query.gte("duration_days", filters.minDuration);
      }

      if (filters?.maxDuration) {
        query = query.lte("duration_days", filters.maxDuration);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Filter by tags if provided
      let filtered = data as ItineraryWithStops[];
      if (filters?.tags && filters.tags.length > 0) {
        filtered = filtered.filter(itinerary =>
          filters.tags?.some(tag => itinerary.tags?.includes(tag))
        );
      }

      return filtered;
    },
  });
};

export const useItinerary = (id: string) => {
  return useQuery({
    queryKey: ["itinerary", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("itineraries")
        .select(`
          *,
          stops:itinerary_stops(*)
        `)
        .eq(isUuid(id) ? "id" : "slug", id)


        .order("stop_order", { foreignTable: "itinerary_stops", ascending: true })
        .single();

      if (error) throw error;
      return data as ItineraryWithStops;
    },
    enabled: !!id,
  });
};

export const useCreateItinerary = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (itineraryData: {
      title: string;
      description: string;
      seo_article?: string;
      duration_days: number;
      difficulty: string;
      tags: string[];
      is_public: boolean;
      stops: Array<{
        place_name: string;
        description: string;
        latitude: number;
        longitude: number;
        stop_order: number;
        suggested_duration_hours?: number;
        activities?: string[];
      }>;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté");
      }

      // Create itinerary
      const { data: itinerary, error: itineraryError } = await supabase
        .from("itineraries")
        .insert([{
          title: itineraryData.title,
          description: itineraryData.description,
          duration_days: itineraryData.duration_days,
          difficulty: itineraryData.difficulty as "easy" | "moderate" | "hard",
          tags: itineraryData.tags,
          is_public: itineraryData.is_public,
          created_by: user.id,
          slug: generateSlug(itineraryData.title) + '-' + Math.random().toString(36).substring(2, 8)
        }])

        .select()
        .single();

      if (itineraryError) throw itineraryError;

      // Create stops - exclude camping_spots as it doesn't exist in the database schema
      const stopsWithItineraryId = itineraryData.stops.map(stop => {
        // Destructure to remove camping_spots and any other non-db fields
        const { camping_spots, country, ...cleanStop } = stop as any;
        return {
          ...cleanStop,
          itinerary_id: itinerary.id,
        };
      });

      const { error: stopsError } = await supabase
        .from("itinerary_stops")
        .insert(stopsWithItineraryId);

      if (stopsError) throw stopsError;

      return itinerary;
    },
    onSuccess: async (itinerary, variables) => {
      queryClient.invalidateQueries({ queryKey: ["itineraries"] });
      
      // Auto-create community post
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const stopsSummary = variables.stops
          .slice(0, 5)
          .map((stop) => `📍 ${stop.place_name}`)
          .join(" → ");
        
        const moreStops = variables.stops.length > 5 ? ` (+ ${variables.stops.length - 5} étapes)` : '';
        
        await supabase.from('community_posts').insert({
          author_id: user.id,
          post_type: 'experience',
          title: `📝 ${variables.title}`,
          content: variables.seo_article && variables.seo_article.length > 50 
            ? `${variables.seo_article}\n\n**Parcours (${variables.duration_days} jours) :**\n${stopsSummary}${moreStops}`
            : `${variables.description}\n\n**Parcours (${variables.duration_days} jours) :**\n${stopsSummary}${moreStops}`,
          tags: [...(variables.tags || []), 'itineraire', 'roadtrip', 'vanlife'],
          itinerary_id: itinerary.id,
          photos_urls: null
        });
        
        queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      }
      
      toast({
        title: "Itinéraire créé et publié !",
        description: "Votre itinéraire a été créé et partagé dans la Tribu.",
      });
      navigate(`/itineraries/${itinerary.id}`);
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
  });
};

export const useUserItineraries = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["user-itineraries", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID requis");

      const { data, error } = await supabase
        .from("user_itineraries")
        .select(`
          *,
          itinerary:itineraries(
            *,
            stops:itinerary_stops(*)
          )
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
};

export const useSaveItinerary = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ itineraryId, isFavorite }: { itineraryId: string; isFavorite: boolean }) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté");
      }

      const { data, error } = await supabase
        .from("user_itineraries")
        .upsert({
          user_id: user.id,
          itinerary_id: itineraryId,
          is_favorite: isFavorite,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-itineraries"] });
      toast({
        title: "Itinéraire sauvegardé",
        description: "L'itinéraire a été ajouté à vos favoris.",
      });
    },
  });
};
