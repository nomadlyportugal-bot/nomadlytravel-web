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

// 🛑 GLOBAL EMERGENCY KILL-SWITCH: Block ALL new bookings for now (Set to false for Launch)
const BLOCK_ALL_BOOKINGS = false;

export const useCreateBooking = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async (bookingData: CreateBookingData) => {
      // 🛡️ EMERGENCY LOCK: Stop all bookings immediately
      if (BLOCK_ALL_BOOKINGS) {
        throw new Error("Nomadly est actuellement en mode démonstration. Les réservations sont temporairement suspendues.");
      }

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Vous devez être connecté pour réserver");
      }

      // 🛡️ SECURITY: Verify profile is complete
      const { data: profile } = await supabase
        .from("profiles")
        .select("first_name, last_name, phone")
        .eq("id", user.id)
        .single();

      if (!profile?.first_name || !profile?.phone) {
        throw new Error("Profil incomplet : Veuillez renseigner votre prénom et numéro de téléphone dans les paramètres avant de réserver.");
      }

      // 🛡️ SECURITY: Verify campervan is not a showcase vehicle
      const { data: campervan } = await supabase
        .from("campervans")
        .select("is_showcase")
        .eq("id", bookingData.campervan_id)
        .single();

      if (campervan?.is_showcase) {
        throw new Error("Ce véhicule est actuellement en mode aperçu et n'est pas disponible à la réservation.");
      }

      const { selected_options, ...bookingFields } = bookingData;

      // 🛡️ SECURITY: Final availability check before insertion
      const { data: isAvailable, error: availError } = await supabase.rpc(
        'check_campervan_availability',
        {
          p_campervan_id: bookingData.campervan_id,
          p_start_date: bookingData.start_date,
          p_end_date: bookingData.end_date
        }
      );

      if (availError) {
        console.error("Availability check error:", availError);
        // We continue if RPC fails, but log it (non-destructive fallback)
      } else if (!isAvailable) {
        throw new Error("Désolé, ce véhicule n'est plus disponible pour ces dates. Un autre voyageur a peut-être réservé entre-temps.");
      }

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
