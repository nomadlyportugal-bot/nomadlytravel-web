import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface AdminUser {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  phone: string | null;
  preferred_language: string | null;
  preferred_currency: string | null;
  created_at: string | null;
  is_suspended: boolean | null;
  deleted_at: string | null;
  roles: string[];
  email?: string;
  campervansCount: number;
  bookingsCount: number;
  totalRevenue: number;
  postsCount: number;
}

export const useAdminUsers = (searchQuery: string = "", roleFilter: string = "all") => {
  return useQuery({
    queryKey: ["admin-users", searchQuery, roleFilter],
    queryFn: async () => {
      // Fetch profiles
      let profilesQuery = supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      const { data: profiles, error: profilesError } = await profilesQuery;

      if (profilesError) throw profilesError;
      if (!profiles) return [];

      // Fetch all user roles
      const { data: allRoles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) throw rolesError;

      // Fetch campervans count per owner
      const { data: campervans, error: campervansError } = await supabase
        .from("campervans")
        .select("owner_id");

      if (campervansError) throw campervansError;

      // Fetch bookings count and revenue per user
      const { data: bookings, error: bookingsError } = await supabase
        .from("bookings")
        .select("user_id, total_price, status");

      if (bookingsError) throw bookingsError;

      // Fetch community posts count per author
      const { data: posts, error: postsError } = await supabase
        .from("community_posts")
        .select("author_id");

      if (postsError) throw postsError;

      // Build users data
      const users: AdminUser[] = (profiles || []).map((profile) => {
        const userRoles = allRoles?.filter((r) => r.user_id === profile.id).map((r) => r.role as string) || [];
        const userCampervans = (campervans || []).filter((c: any) => c.owner_id === profile.id).length;
        const userBookings = (bookings || []).filter((b: any) => b.user_id === profile.id);
        const completedBookings = userBookings.filter((b: any) => b.status === "completed");
        const totalRevenue = completedBookings.reduce((sum: number, b: any) => sum + Number(b.total_price || 0), 0);
        const userPosts = (posts || []).filter((p: any) => p.author_id === profile.id).length;

        return {
          id: profile.id,
          first_name: profile.first_name,
          last_name: profile.last_name,
          avatar_url: profile.avatar_url,
          bio: profile.bio,
          phone: profile.phone,
          preferred_language: profile.preferred_language,
          preferred_currency: profile.preferred_currency,
          created_at: profile.created_at,
          is_suspended: profile.is_suspended,
          deleted_at: profile.deleted_at,
          roles: userRoles,
          email: profile.email,
          campervansCount: userCampervans,
          bookingsCount: userBookings.length,
          totalRevenue,
          postsCount: userPosts,
        };
      });

      // Apply filters
      let filteredUsers = users;

      // Exclure les utilisateurs supprimés
      filteredUsers = filteredUsers.filter((u) => !u.deleted_at);

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filteredUsers = filteredUsers.filter(
          (u) =>
            u.first_name?.toLowerCase().includes(query) ||
            u.last_name?.toLowerCase().includes(query) ||
            u.email?.toLowerCase().includes(query) ||
            u.phone?.includes(query)
        );
      }

      if (roleFilter !== "all") {
        filteredUsers = filteredUsers.filter((u) => u.roles.includes(roleFilter));
      }

      return filteredUsers;
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};
