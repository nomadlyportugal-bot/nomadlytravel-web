import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useUserRole = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["userRole", userId],
    queryFn: async () => {
      if (!userId) return { isOwner: false, isAdmin: false, roles: [] };
      
      console.log('useUserRole - Récupération des rôles pour:', userId);
      
      const { data: roles, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId);
      
      console.log('useUserRole - Rôles récupérés:', roles, 'Erreur:', error);
      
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
