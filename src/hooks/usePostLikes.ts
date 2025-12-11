import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const usePostLikes = (postId: string) => {
  return useQuery({
    queryKey: ['post-likes', postId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { count } = await supabase
        .from('post_likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', postId);

      let isLiked = false;
      if (user) {
        const { data } = await supabase
          .from('post_likes')
          .select('id')
          .eq('post_id', postId)
          .eq('user_id', user.id)
          .maybeSingle();
        isLiked = !!data;
      }

      return { count: count || 0, isLiked };
    }
  });
};

export const useToggleLike = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, isLiked }: { postId: string; isLiked: boolean }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      if (isLiked) {
        // Unlike
        const { error } = await supabase
          .from('post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);
        
        if (error) throw error;
      } else {
        // Like
        const { error } = await supabase
          .from('post_likes')
          .insert({
            post_id: postId,
            user_id: user.id
          });
        
        if (error) throw error;
      }
    },
    onMutate: async ({ postId, isLiked }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['post-likes', postId] });
      const previousData = queryClient.getQueryData(['post-likes', postId]);

      queryClient.setQueryData(['post-likes', postId], (old: any) => ({
        count: isLiked ? old.count - 1 : old.count + 1,
        isLiked: !isLiked
      }));

      return { previousData };
    },
    onError: (err, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(['post-likes', variables.postId], context.previousData);
      }
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: ['post-likes', variables.postId] });
      queryClient.invalidateQueries({ queryKey: ['community-posts'] });
    }
  });
};
