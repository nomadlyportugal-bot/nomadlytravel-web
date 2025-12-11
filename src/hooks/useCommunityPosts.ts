import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { uploadMultipleCommunityPhotos, deleteCommunityPhoto } from "@/lib/storage-utils";

export interface CommunityPost {
  id: string;
  author_id: string;
  post_type: 'advice' | 'experience' | 'question' | 'photo';
  title?: string;
  content: string;
  photos_urls?: string[];
  tags?: string[];
  created_at: string;
  updated_at: string;
  is_flagged: boolean;
  is_moderated: boolean;
  itinerary_id?: string;
  author?: {
    id: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  itinerary?: {
    id: string;
    title: string;
    duration_days: number;
    difficulty: string;
    cover_photo_url?: string;
    stops?: Array<{
      place_name: string;
      stop_order: number;
    }>;
  };
  likes_count?: number;
  comments_count?: number;
  is_liked?: boolean;
}

interface PostFilters {
  postType?: string;
  tags?: string[];
  authorId?: string;
  search?: string;
}

const PAGE_SIZE = 10;

export const useCommunityPosts = (filters?: PostFilters) => {
  return useInfiniteQuery({
    queryKey: ['community-posts', filters],
    queryFn: async ({ pageParam = 0 }) => {
      let query = supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false })
        .range(pageParam, pageParam + PAGE_SIZE - 1);

      if (filters?.postType) {
        query = query.eq('post_type', filters.postType as 'advice' | 'experience' | 'question' | 'photo');
      }

      if (filters?.authorId) {
        query = query.eq('author_id', filters.authorId);
      }

      if (filters?.tags && filters.tags.length > 0) {
        query = query.contains('tags', filters.tags);
      }

      if (filters?.search) {
        query = query.or(`title.ilike.%${filters.search}%,content.ilike.%${filters.search}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Get current user to determine auth status
      const { data: { user: currentUser } } = await supabase.auth.getUser();

      // Get author profiles and stats
      const postsWithStats = await Promise.all(
        (data || []).map(async (post) => {
          // Only fetch author profile if user is authenticated (privacy protection)
          let author = null;
          if (currentUser) {
            const { data: authorData } = await supabase
              .from('profiles')
              .select('id, first_name, last_name, avatar_url')
              .eq('id', post.author_id)
              .maybeSingle();
            author = authorData;
          } else {
            // Non-authenticated: only return author ID (no personal info)
            author = { id: post.author_id };
          }

          // Get itinerary data if linked
          let itinerary = null;
          if (post.itinerary_id) {
            const { data: itineraryData } = await supabase
              .from('itineraries')
              .select(`
                id,
                title,
                duration_days,
                difficulty,
                cover_photo_url,
                stops:itinerary_stops(place_name, stop_order)
              `)
              .eq('id', post.itinerary_id)
              .single();
            
            if (itineraryData) {
              itinerary = {
                ...itineraryData,
                stops: (itineraryData.stops as any[])?.sort((a, b) => a.stop_order - b.stop_order)
              };
            }
          }

          const { count: likesCount } = await supabase
            .from('post_likes')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          const { count: commentsCount } = await supabase
            .from('post_comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id);

          let isLiked = false;
          if (currentUser) {
            const { data: likeData } = await supabase
              .from('post_likes')
              .select('id')
              .eq('post_id', post.id)
              .eq('user_id', currentUser.id)
              .maybeSingle();
            isLiked = !!likeData;
          }

          return {
            ...post,
            author,
            itinerary,
            likes_count: likesCount || 0,
            comments_count: commentsCount || 0,
            is_liked: isLiked
          };
        })
      );

      return {
        posts: postsWithStats,
        nextCursor: data && data.length === PAGE_SIZE ? pageParam + PAGE_SIZE : undefined
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: 0,
  });
};

export const useCreatePost = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      postType, 
      title, 
      content, 
      photos, 
      tags 
    }: { 
      postType: string; 
      title?: string; 
      content: string; 
      photos?: File[]; 
      tags?: string[];
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      // Upload photos if any
      let photoUrls: string[] = [];
      if (photos && photos.length > 0) {
        photoUrls = await uploadMultipleCommunityPhotos(photos, user.id);
      }

      const { data, error } = await supabase
        .from('community_posts')
        .insert({
          author_id: user.id,
          post_type: postType as 'advice' | 'experience' | 'question' | 'photo',
          title,
          content,
          photos_urls: photoUrls.length > 0 ? photoUrls : null,
          tags: tags && tags.length > 0 ? tags : null
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      toast({
        title: "Post publié !",
        description: "Votre post a été partagé avec la communauté"
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message
      });
    }
  });
};

export const useDeletePost = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (postId: string) => {
      // Get post to delete photos
      const { data: post } = await supabase
        .from('community_posts')
        .select('photos_urls')
        .eq('id', postId)
        .single();

      // Delete photos from storage
      if (post?.photos_urls) {
        await Promise.all(
          post.photos_urls.map(url => deleteCommunityPhoto(url))
        );
      }

      // Delete post
      const { error } = await supabase
        .from('community_posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
      toast({
        title: "Post supprimé",
        description: "Le post a été supprimé"
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message
      });
    }
  });
};
