import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Capacitor } from "@capacitor/core";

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

export const usePurchaseAppleSubscription = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campervanId: string) => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Vous devez être connecté");

      // Generate a mock transaction ID for the Sandbox simulation
      const transactionId = `ap_iap_${Math.random().toString(36).substring(2, 11).toUpperCase()}`;

      const { data, error } = await supabase.functions.invoke("create-apple-subscription", {
        body: { 
          campervan_id: campervanId,
          transaction_id: transactionId
        },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({
        title: "Abonnement Activé 🎉",
        description: "Votre abonnement propriétaire Nomadly (39€/mois) a été activé avec succès via l'App Store.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur de paiement",
        description: error.message || "La transaction App Store a échoué.",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-subscription"] });
    },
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
