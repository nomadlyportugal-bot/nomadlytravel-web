import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AdminCommunityPost {
  id: string;
  title: string | null;
  content: string;
  post_type: string | null;
  tags: string[] | null;
  photos_urls: string[] | null;
  created_at: string | null;
  is_flagged: boolean | null;
  is_moderated: boolean | null;
  author: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  };
  likesCount: number;
  commentsCount: number;
}

export const useAdminCommunityPosts = (filters?: {
  userId?: string;
  postType?: string;
  flagged?: boolean;
  searchQuery?: string;
}) => {
  return useQuery({
    queryKey: ["admin-community-posts", filters],
    queryFn: async () => {
      let query = supabase
        .from("community_posts")
        .select(`
          *,
          author:profiles!community_posts_author_id_fkey (
            id,
            first_name,
            last_name,
            avatar_url
          )
        `)
        .order("created_at", { ascending: false });

      if (filters?.userId) {
        query = query.eq("author_id", filters.userId);
      }

      if (filters?.postType) {
        query = query.eq("post_type", filters.postType as any);
      }

      if (filters?.flagged !== undefined) {
        query = query.eq("is_flagged", filters.flagged);
      }

      if (filters?.searchQuery) {
        query = query.or(
          `title.ilike.%${filters.searchQuery}%,content.ilike.%${filters.searchQuery}%`
        );
      }

      const { data: posts, error } = await query;

      if (error) throw error;

      // Fetch likes and comments counts
      const postIds = posts?.map((p) => p.id) || [];

      const { data: likes } = await supabase
        .from("post_likes")
        .select("post_id")
        .in("post_id", postIds);

      const { data: comments } = await supabase
        .from("post_comments")
        .select("post_id")
        .in("post_id", postIds);

      // Count by post
      const likesMap = new Map<string, number>();
      const commentsMap = new Map<string, number>();

      likes?.forEach((like) => {
        likesMap.set(like.post_id, (likesMap.get(like.post_id) || 0) + 1);
      });

      comments?.forEach((comment) => {
        commentsMap.set(comment.post_id, (commentsMap.get(comment.post_id) || 0) + 1);
      });

      return (posts || []).map((post) => ({
        ...post,
        author: Array.isArray(post.author) ? post.author[0] : post.author,
        likesCount: likesMap.get(post.id) || 0,
        commentsCount: commentsMap.get(post.id) || 0,
      })) as AdminCommunityPost[];
    },
    staleTime: 30000,
  });
};
