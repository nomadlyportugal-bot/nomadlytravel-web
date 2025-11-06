import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

type CheckIn = Database["public"]["Tables"]["check_ins"]["Row"];
type CheckInInsert = Database["public"]["Tables"]["check_ins"]["Insert"];

export const useCheckIns = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: ["check-ins", bookingId],
    queryFn: async () => {
      if (!bookingId) throw new Error("Booking ID is required");
      
      const { data, error } = await supabase
        .from("check_ins")
        .select("*")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as CheckIn[];
    },
    enabled: !!bookingId,
  });
};

export const useCreateCheckIn = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (checkInData: Omit<CheckInInsert, 'performed_by'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté");
      }

      const { data, error } = await supabase
        .from("check_ins")
        .insert({
          ...checkInData,
          performed_by: user.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["check-ins", variables.booking_id] });
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      toast({
        title: "Check-in enregistré !",
        description: "Le check-in a été effectué avec succès.",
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
