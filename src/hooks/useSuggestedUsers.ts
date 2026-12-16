import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useSuggestedUsers = () => {
  return useQuery({
    queryKey: ['suggested-users'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      // Get users the current user is NOT following
      let query = supabase
        .from('profiles')
        .select('id, first_name, last_name, avatar_url, bio, username')

        .is('deleted_at', null)
        .limit(5);

      if (user) {
        // Exclude users already followed
        const { data: following } = await supabase
          .from('user_follows')
          .select('following_id')
          .eq('follower_id', user.id);

        const followingIds = following?.map(f => f.following_id) || [];
        
        if (followingIds.length > 0) {
          query = query.not('id', 'in', `(${followingIds.join(',')})`);
        }
        
        // Exclude self
        query = query.neq('id', user.id);
      }

      const { data: users } = await query;

      if (!users) return [];

      // Get post counts for each user
      const usersWithStats = await Promise.all(
        users.map(async (profile) => {
          const { count: postsCount } = await supabase
            .from('community_posts')
            .select('*', { count: 'exact', head: true })
            .eq('author_id', profile.id);

          return {
            ...profile,
            posts_count: postsCount || 0
          };
        })
      );

      // Sort by posts count
      return usersWithStats.sort((a, b) => b.posts_count - a.posts_count);
    }
  });
};
