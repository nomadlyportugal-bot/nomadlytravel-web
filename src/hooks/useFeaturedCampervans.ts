import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Campervan } from "./useCampervans";

export const useFeaturedCampervans = () => {
  return useQuery({
    queryKey: ["featured-campervans"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .eq("is_active", true)
        .eq("owner_verified", true)
        .eq("is_featured", true)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Campervan[];
    },
  });
};
