import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useTrendingTags = () => {
  return useQuery({
    queryKey: ['trending-tags'],
    queryFn: async () => {
      const { data: posts } = await supabase
        .from('community_posts')
        .select('tags')
        .not('tags', 'is', null)
        .order('created_at', { ascending: false })
        .limit(100);

      if (!posts) return [];

      // Count tag occurrences
      const tagCounts: Record<string, number> = {};
      posts.forEach(post => {
        post.tags?.forEach((tag: string) => {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });
      });

      // Sort by count and take top 10
      return Object.entries(tagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([tag, count]) => ({ tag, count }));
    },
    refetchInterval: 60000 // Refresh every minute
  });
};
