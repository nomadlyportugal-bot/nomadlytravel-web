import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface OwnerSubscriptionStatus {
  isOwner: boolean;
  status: "none" | "trial" | "active" | "trial_ended" | "canceled" | "expired";
  canReceiveBookings: boolean;
  trialStartedAt?: string;
  firstBookingCompletedAt?: string;
  subscriptionEndsAt?: string;
  needsSubscription?: boolean;
}

export const useOwnerSubscription = () => {
  return useQuery({
    queryKey: ["owner-subscription"],
    queryFn: async (): Promise<OwnerSubscriptionStatus> => {
      const { data, error } = await supabase.functions.invoke("check-owner-subscription");

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60, // Cache for 1 minute
    refetchOnWindowFocus: true,
  });
};

export const useCreateOwnerSubscription = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campervanId: string) => {
      const { data, error } = await supabase.functions.invoke("create-owner-subscription", {
        body: { campervan_id: campervanId }
      });

      if (error) throw error;
      return data as { url: string };
    },
    onSuccess: (data) => {
      if (data.url) {
        window.open(data.url, "_blank");
      }
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-subscription"] });
    },
  });
};
