import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

type CheckOut = Database["public"]["Tables"]["check_outs"]["Row"];
type CheckOutInsert = Database["public"]["Tables"]["check_outs"]["Insert"];

export const useCheckOuts = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: ["check-outs", bookingId],
    queryFn: async () => {
      if (!bookingId) throw new Error("Booking ID is required");
      
      const { data, error } = await supabase
        .from("check_outs")
        .select("*")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as CheckOut[];
    },
    enabled: !!bookingId,
  });
};

export const useCreateCheckOut = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (checkOutData: Omit<CheckOutInsert, 'performed_by'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté");
      }

      const { data, error } = await supabase
        .from("check_outs")
        .insert({
          ...checkOutData,
          performed_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["check-outs", variables.booking_id] });
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      toast({
        title: "Check-out enregistré !",
        description: "Le check-out a été effectué avec succès.",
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
