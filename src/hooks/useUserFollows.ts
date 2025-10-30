import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useUserFollows = (userId: string) => {
  return useQuery({
    queryKey: ['user-follows', userId],
    queryFn: async () => {
      const [followersRes, followingRes] = await Promise.all([
        supabase
          .from('user_follows')
          .select('follower_id, profiles!user_follows_follower_id_fkey(id, first_name, last_name, avatar_url)')
          .eq('following_id', userId),
        supabase
          .from('user_follows')
          .select('following_id, profiles!user_follows_following_id_fkey(id, first_name, last_name, avatar_url)')
          .eq('follower_id', userId)
      ]);

      if (followersRes.error) throw followersRes.error;
      if (followingRes.error) throw followingRes.error;

      return {
        followers: followersRes.data || [],
        following: followingRes.data || [],
        followersCount: followersRes.data?.length || 0,
        followingCount: followingRes.data?.length || 0
      };
    }
  });
};

export const useIsFollowing = (userId: string) => {
  return useQuery({
    queryKey: ['is-following', userId],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { data } = await supabase
        .from('user_follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', userId)
        .single();

      return !!data;
    }
  });
};

export const useToggleFollow = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ userId, isFollowing }: { userId: string; isFollowing: boolean }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      if (isFollowing) {
        const { error } = await supabase
          .from('user_follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', userId);
        
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('user_follows')
          .insert({
            follower_id: user.id,
            following_id: userId
          });
        
        if (error) throw error;
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['is-following', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['user-follows', variables.userId] });
      toast({
        title: variables.isFollowing ? "Ne suit plus" : "Suivi !",
        description: variables.isFollowing ? "Vous ne suivez plus cet utilisateur" : "Vous suivez maintenant cet utilisateur"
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

export const useSuggestedUsers = () => {
  return useQuery({
    queryKey: ['suggested-users'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      // Get users that current user is not following
      const { data: following } = await supabase
        .from('user_follows')
        .select('following_id')
        .eq('follower_id', user.id);

      const followingIds = following?.map(f => f.following_id) || [];

      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, avatar_url, bio')
        .not('id', 'in', `(${[user.id, ...followingIds].join(',')})`)
        .limit(5);

      if (error) throw error;
      return data || [];
    }
  });
};
