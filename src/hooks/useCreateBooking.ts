import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface CreateBookingData {
  campervan_id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  notes?: string;
  selected_options?: string[];
}

export const useCreateBooking = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (bookingData: CreateBookingData) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté pour réserver");
      }

      const { selected_options, ...bookingFields } = bookingData;

      const { data, error } = await supabase
        .from("bookings")
        .insert({
          ...bookingFields,
          user_id: user.id,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      // Insert selected options if any
      if (selected_options && selected_options.length > 0) {
        const { data: featuresData } = await supabase
          .from("campervan_features")
          .select("id, price_per_day")
          .in("id", selected_options);

        if (featuresData && featuresData.length > 0) {
          const optionsToInsert = featuresData.map(feature => ({
            booking_id: data.id,
            feature_id: feature.id,
            price_per_day: feature.price_per_day,
          }));

          const { error: optionsError } = await supabase
            .from("booking_options")
            .insert(optionsToInsert);

          if (optionsError) {
            console.error("Error inserting booking options:", optionsError);
          }
        }
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast({
        title: "Réservation créée !",
        description: "Vous allez être redirigé vers le paiement.",
      });
      // Redirect to checkout page for payment
      navigate(`/checkout/${data.id}`);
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
