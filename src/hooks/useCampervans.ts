import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Date de mise en place de la vérification obligatoire
// Les véhicules créés avant cette date restent visibles sans vérification
const VERIFICATION_CUTOFF_DATE = "2025-12-24";

import { isUuid } from "@/lib/slug-utils";



export interface Campervan {
  id: string;
  slug: string | null;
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
  is_elite_host?: boolean;
  video_url: string | null;
  virtual_tour_url: string | null;
  license_plate?: string;
  owner_verified?: boolean;
  created_at?: string;
  is_showcase?: boolean;
  is_for_sale?: boolean;
  sale_price?: number | null;
  is_fleet?: boolean;
  owner_id?: string;
  latitude?: number | null;
  longitude?: number | null;
  uses_platform_insurance?: boolean | null;
  pass_insurance_cost_to_renter?: boolean | null;
  subscription_status?: string | null;
  stripe_subscription_id?: string | null;
  trial_ends_at?: string | null;
  subscription_ends_at?: string | null;
  vehicle_type?: string | null;
  weekly_discount?: number | null;
  monthly_discount?: number | null;
  kilometers_included?: number | null;
  deposit_amount?: number | null;
  cleaning_fee?: number | null;
  transmission?: string | null;
  fuel_type?: string | null;
  length?: number | null;
  height?: number | null;
  weight?: string | null;
  instant_booking_enabled?: boolean;
  security_deposit_amount?: number;
  security_deposit_methods?: string[];
  insurance_deductible?: number;
  insurance_coverage_limit?: number;
  insurance_inclusions?: string[];
  min_driver_age?: number;
  max_driver_age?: number;
  min_license_years?: number;
  mileage_policy?: string;
  mileage_unlimited_after_days?: number;
  mileage_included_daily?: number;
  mileage_extra_cost?: number;
  travel_restrictions?: string;
  cancellation_policy?: any;
  bed_details?: any;
  external_booking_url?: string | null;
}

export const useCampervans = () => {
  return useQuery({
    queryKey: ["campervans"],
    queryFn: async () => {
      // Fetch all active campervans from secure public view
      // The view already filters for is_active = true AND owner_verified = true
      const { data, error } = await supabase
        .from("campervans_public")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      return (data || []) as Campervan[];
    },
  });
};

export const useCampervan = (id: string) => {
  return useQuery({
    queryKey: ["campervan", id],
    queryFn: async () => {
      // Try public view first (for visitors)
      const { data: publicData, error: publicError } = await supabase
        .from("campervans_public")
        .select("*")
        .eq(isUuid(id) ? "id" : "slug", id)

        .maybeSingle();


      if (publicData) return publicData as Campervan;

      // Fallback: owner viewing their own non-active/non-verified vehicle
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: ownData, error: ownError } = await supabase
          .from("campervans")
          .select("*")
          .eq(isUuid(id) ? "id" : "slug", id)

          .eq("owner_id", user.id)
          .maybeSingle();


        if (ownData) return ownData as Campervan;
      }

      throw new Error("Camping-car non trouvé");
    },
    enabled: !!id,
  });
};

// Hook for owners to access their own campervans directly (bypasses public view filters)
export const useOwnCampervan = (id: string | undefined) => {
  return useQuery({
    queryKey: ["own-campervan", id],
    queryFn: async () => {
      if (!id) throw new Error("ID requis");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non connecté");

      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .eq("id", id)
        .eq("owner_id", user.id)
        .single();

      if (error) throw error;
      return data as Campervan;
    },
    enabled: !!id,
  });
};
