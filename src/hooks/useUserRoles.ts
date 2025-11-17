import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useUserRoles = () => {
  const queryClient = useQueryClient();

  const addRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role: role as any });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["userRole"] });
      toast.success("Rôle ajouté avec succès");
    },
    onError: (error: any) => {
      console.error("Error adding role:", error);
      toast.error(error.message || "Erreur lors de l'ajout du rôle");
    },
  });

  const removeRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role", role as any);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["userRole"] });
      toast.success("Rôle retiré avec succès");
    },
    onError: (error: any) => {
      console.error("Error removing role:", error);
      toast.error(error.message || "Erreur lors de la suppression du rôle");
    },
  });

  return {
    addRole,
    removeRole,
  };
};
