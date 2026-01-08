import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useLiveStats = () => {
  return useQuery({
    queryKey: ['live-stats'],
    queryFn: async () => {
      // Get total members count
      const { count: membersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .is('deleted_at', null);

      // Get today's posts count
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const { count: todayPostsCount } = await supabase
        .from('community_posts')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today.toISOString());

      // Get total posts count
      const { count: totalPostsCount } = await supabase
        .from('community_posts')
        .select('*', { count: 'exact', head: true });

      return {
        members_count: membersCount || 0,
        today_posts_count: todayPostsCount || 0,
        total_posts_count: totalPostsCount || 0,
        countries_count: 15 // Static for now
      };
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });
};
