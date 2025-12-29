import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Date de mise en place de la vérification obligatoire
// Les véhicules créés avant cette date restent visibles sans vérification
const VERIFICATION_CUTOFF_DATE = "2025-12-24";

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
  owner_verified?: boolean;
  created_at?: string;
  latitude?: number | null;
  longitude?: number | null;
}

export const useCampervans = () => {
  return useQuery({
    queryKey: ["campervans"],
    queryFn: async () => {
      // Fetch all active campervans from secure public view (no license_plate exposed)
      const { data, error } = await supabase
        .from("campervans_public")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      // Filter: old campervans OR verified new campervans
      const filteredData = (data || []).filter((campervan) => {
        const createdAt = campervan.created_at ? new Date(campervan.created_at) : null;
        const cutoffDate = new Date(VERIFICATION_CUTOFF_DATE);
        
        // If created before cutoff date, show regardless of verification
        if (createdAt && createdAt < cutoffDate) {
          return true;
        }
        
        // If created on or after cutoff date, must be verified
        return campervan.owner_verified === true;
      });

      return filteredData as Campervan[];
    },
  });
};

export const useCampervan = (id: string) => {
  return useQuery({
    queryKey: ["campervan", id],
    queryFn: async () => {
      // Use secure public view (no license_plate exposed)
      const { data, error } = await supabase
        .from("campervans_public")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Campervan;
    },
    enabled: !!id,
  });
};
