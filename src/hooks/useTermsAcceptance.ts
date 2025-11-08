import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useTermsAcceptance = (userId: string | undefined) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: termsAccepted, isLoading } = useQuery({
    queryKey: ["terms-acceptance", userId],
    queryFn: async () => {
      if (!userId) return false;
      
      const { data, error } = await supabase
        .from("terms_acceptance")
        .select("*")
        .eq("user_id", userId)
        .eq("terms_version", "v1.0")
        .maybeSingle();

      if (error) throw error;
      return !!data;
    },
    enabled: !!userId,
  });

  const acceptTerms = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("User ID required");

      // Get user IP and user agent
      const userAgent = navigator.userAgent;
      
      const { data, error } = await supabase
        .from("terms_acceptance")
        .insert({
          user_id: userId,
          terms_version: "v1.0",
          user_agent: userAgent,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["terms-acceptance", userId] });
      toast({
        title: "Conditions acceptées",
        description: "Merci d'avoir accepté nos conditions générales.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
  });

  return {
    termsAccepted,
    isLoading,
    acceptTerms: acceptTerms.mutate,
    isAccepting: acceptTerms.isPending,
  };
};
