import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface CampervanPhoto {
  id: string;
  campervan_id: string;
  photo_url: string;
  display_order: number | null;
  created_at: string | null;
}

export const useCampervanPhotos = (campervanId: string | undefined) => {
  return useQuery({
    queryKey: ["campervan-photos", campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from("campervan_photos")
        .select("*")
        .eq("campervan_id", campervanId)
        .order("display_order", { ascending: true, nullsFirst: false });

      if (error) throw error;
      return (data || []) as CampervanPhoto[];
    },
    enabled: !!campervanId,
  });
};
