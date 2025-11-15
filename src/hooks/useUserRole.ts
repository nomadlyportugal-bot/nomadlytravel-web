import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useUserRole = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["userRole", userId],
    queryFn: async () => {
      if (!userId) return { isOwner: false, roles: [] };
      
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      return {
        isOwner: roles?.some(r => r.role === "owner") || false,
        isAdmin: roles?.some(r => r.role === "admin") || false,
        roles: roles?.map(r => r.role) || [],
      };
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};
