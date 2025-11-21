import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useSuspendUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, suspend }: { userId: string; suspend: boolean }) => {
      // Log admin action
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("admin_actions").insert({
          admin_id: user.id,
          action_type: suspend ? "suspend_user" : "unsuspend_user",
          target_user_id: userId,
          details: { suspended: suspend },
        });
      }

      const { error } = await supabase
        .from("profiles")
        .update({ is_suspended: suspend })
        .eq("id", userId);

      if (error) throw error;
    },
    onSuccess: (_, { suspend }) => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success(suspend ? "Utilisateur suspendu" : "Suspension levée");
    },
    onError: (error: any) => {
      console.error("Error suspending user:", error);
      toast.error(error.message || "Erreur lors de la suspension");
    },
  });
};
