import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface PlatformStats {
  id: string;
  date: string;
  total_campervans: number;
  total_bookings: number;
  total_revenue_paid: number;
  average_price_per_day: number;
  average_occupancy_rate: number;
  average_owner_rating: number;
  created_at: string;
}

export const usePlatformStats = () => {
  return useQuery({
    queryKey: ['platform-stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('platform_stats')
        .select('*')
        .order('date', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data as PlatformStats | null;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};
