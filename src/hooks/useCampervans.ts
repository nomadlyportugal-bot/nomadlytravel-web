import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Campervan {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  capacity: number;
  price_per_day: number;
  location_city: string;
  location_country: string;
  main_photo_url: string | null;
  description: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_electric: boolean;
  video_url: string | null;
  virtual_tour_url: string | null;
}

export const useCampervans = () => {
  return useQuery({
    queryKey: ["campervans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Campervan[];
    },
  });
};

export const useCampervan = (id: string) => {
  return useQuery({
    queryKey: ["campervan", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Campervan;
    },
    enabled: !!id,
  });
};
