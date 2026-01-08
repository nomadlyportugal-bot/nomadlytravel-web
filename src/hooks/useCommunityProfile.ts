import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { uploadCommunityPhoto } from "@/lib/storage-utils";

export const useCommunityProfile = (userId: string) => {
  return useQuery({
    queryKey: ['community-profile', userId],
    queryFn: async () => {
      // Fetch only public-safe fields from profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, username, first_name, last_name, avatar_url, bio')
        .eq('id', userId)
        .is('deleted_at', null)
        .single();

      if (profileError) throw profileError;

      // Get posts count
      const { count: postsCount } = await supabase
        .from('community_posts')
        .select('*', { count: 'exact', head: true })
        .eq('author_id', userId);

      // Get followers count
      const { count: followersCount } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', userId);

      // Get following count
      const { count: followingCount } = await supabase
        .from('user_follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', userId);

      // Get user badges
      const { data: badges } = await supabase
        .from('user_badges')
        .select('*')
        .eq('user_id', userId)
        .eq('is_displayed', true);

      // Check if user is owner
      const { data: roles } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId);

      const isOwner = roles?.some(r => r.role === 'owner') || false;

      return {
        ...profile,
        posts_count: postsCount || 0,
        followers_count: followersCount || 0,
        following_count: followingCount || 0,
        badges: badges || [],
        is_owner: isOwner
      };
    }
  });
};

export const useUpdateCommunityProfile = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      bio, 
      avatarFile 
    }: { 
      bio?: string; 
      avatarFile?: File;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non authentifié");

      let avatarUrl = undefined;
      if (avatarFile) {
        avatarUrl = await uploadCommunityPhoto(avatarFile, user.id);
      }

      const updateData: any = {};
      if (bio !== undefined) updateData.bio = bio;
      if (avatarUrl) updateData.avatar_url = avatarUrl;

      const { error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('id', user.id);

      if (error) throw error;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['community-profile'] });
      toast({
        title: "Profil mis à jour !",
        description: "Vos modifications ont été enregistrées"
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
