import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Campervan } from "./useCampervans";

export const useFeaturedCampervans = () => {
  return useQuery({
    queryKey: ["featured-campervans"],
    queryFn: async () => {
      // Use secure public view (no license_plate exposed)
      const { data, error } = await supabase
        .from("campervans_public")
        .select("*")
        .eq("is_featured", true)
        .order("created_at", { ascending: false })
        .limit(6);
      if (error) throw error;
      return data as Campervan[];
    },
  });
};
