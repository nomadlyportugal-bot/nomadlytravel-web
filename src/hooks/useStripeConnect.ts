import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface StripeConnectStatus {
  hasAccount: boolean;
  stripeAccountId?: string;
  chargesEnabled?: boolean;
  payoutsEnabled?: boolean;
  onboardingCompleted?: boolean;
  accountStatus?: string;
  requirements?: {
    currently_due?: string[];
    eventually_due?: string[];
    past_due?: string[];
    disabled_reason?: string;
  };
}

export const useStripeConnectStatus = () => {
  return useQuery({
    queryKey: ["stripe-connect-status"],
    queryFn: async (): Promise<StripeConnectStatus> => {
      const { data, error } = await supabase.functions.invoke(
        "stripe-connect-status"
      );

      if (error) throw error;
      return data;
    },
  });
};

export const useStripeConnectOnboarding = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke(
        "stripe-connect-onboarding",
        {
          body: {
            returnUrl: window.location.origin,
          },
        }
      );

      if (error) throw error;
      return data as {
        success: boolean;
        onboardingUrl: string;
        stripeAccountId: string;
      };
    },
    onSuccess: (data) => {
      // Redirect to Stripe onboarding
      if (data.onboardingUrl) {
        window.location.href = data.onboardingUrl;
      }
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message,
      });
    },
  });
};

interface PaymentIntentResult {
  clientSecret: string;
  paymentIntentId: string;
  amount: number;
  platformFee: number;
  ownerAmount: number;
}

export const useCreatePaymentIntent = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (bookingId: string): Promise<PaymentIntentResult> => {
      const { data, error } = await supabase.functions.invoke(
        "create-payment-intent",
        {
          body: { bookingId },
        }
      );

      if (error) throw error;
      return data;
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur de paiement",
        description: error.message,
      });
    },
  });
};

export const useCapturePayment = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data, error } = await supabase.functions.invoke(
        "capture-payment",
        {
          body: { bookingId },
        }
      );

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["booking-payments"] });
      toast({
        title: "Paiement capturé",
        description: "Le paiement a été confirmé et transféré.",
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
};

export const useCreatePayPalOrder = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { data, error } = await supabase.functions.invoke(
        "create-paypal-order",
        {
          body: { bookingId },
        }
      );

      if (error) throw error;
      return data as {
        success: boolean;
        paypalEmail: string;
        amount: number;
        currency: string;
        bookingId: string;
        merchantName: string;
      };
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur PayPal",
        description: error.message,
      });
    },
  });
};

export const useBookingPayment = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: ["booking-payments", bookingId],
    queryFn: async () => {
      if (!bookingId) throw new Error("Booking ID required");
      
      const { data, error } = await supabase
        .from("booking_payments")
        .select("*")
        .eq("booking_id", bookingId)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
    enabled: !!bookingId,
  });
};

export const useOwnerTransfers = (ownerId: string | undefined) => {
  return useQuery({
    queryKey: ["owner-transfers", ownerId],
    queryFn: async () => {
      if (!ownerId) throw new Error("Owner ID required");
      
      const { data, error } = await supabase
        .from("owner_transfers")
        .select(`
          *,
          booking_payment:booking_payments(
            booking:bookings(
              id,
              start_date,
              end_date,
              campervan:campervans(name)
            )
          )
        `)
        .eq("owner_id", ownerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!ownerId,
  });
};
