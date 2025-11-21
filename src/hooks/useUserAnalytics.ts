import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface UserAnalytics {
  totalTime: number;
  pageVisits: { page_url: string; count: number; total_duration: number }[];
  recentPages: { page_url: string; created_at: string; visit_duration: number }[];
  lastVisit: string | null;
}

export const useUserAnalytics = (userId: string) => {
  return useQuery({
    queryKey: ["user-analytics", userId],
    queryFn: async () => {
      // Fetch all analytics for user
      const { data: analytics, error } = await supabase
        .from("user_analytics")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Calculate metrics
      const totalTime = analytics?.reduce((sum, a) => sum + (a.visit_duration || 0), 0) || 0;

      // Group by page
      const pageMap = new Map<string, { count: number; total_duration: number }>();
      analytics?.forEach((a) => {
        const current = pageMap.get(a.page_url) || { count: 0, total_duration: 0 };
        pageMap.set(a.page_url, {
          count: current.count + 1,
          total_duration: current.total_duration + (a.visit_duration || 0),
        });
      });

      const pageVisits = Array.from(pageMap.entries())
        .map(([page_url, data]) => ({ page_url, ...data }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      const recentPages = analytics?.slice(0, 50).map((a) => ({
        page_url: a.page_url,
        created_at: a.created_at,
        visit_duration: a.visit_duration || 0,
      })) || [];

      const lastVisit = analytics?.[0]?.created_at || null;

      return {
        totalTime,
        pageVisits,
        recentPages,
        lastVisit,
      } as UserAnalytics;
    },
    enabled: !!userId,
    staleTime: 30000,
  });
};
