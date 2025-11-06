import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

type RentalContract = Database["public"]["Tables"]["rental_contracts"]["Row"];
type RentalContractUpdate = Database["public"]["Tables"]["rental_contracts"]["Update"];

export const useRentalContracts = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: ["rental-contracts", bookingId],
    queryFn: async () => {
      if (!bookingId) throw new Error("Booking ID is required");
      
      const { data, error } = await supabase
        .from("rental_contracts")
        .select("*")
        .eq("booking_id", bookingId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as RentalContract[];
    },
    enabled: !!bookingId,
  });
};

export const useContractTemplates = (countryCode?: string) => {
  return useQuery({
    queryKey: ["contract-templates", countryCode],
    queryFn: async () => {
      let query = supabase
        .from("contract_templates")
        .select("*")
        .eq("is_active", true);

      if (countryCode) {
        query = query.eq("country_code", countryCode);
      }

      const { data, error } = await query.order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
  });
};

export const useUpdateContract = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: RentalContractUpdate }) => {
      const { data, error } = await supabase
        .from("rental_contracts")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["rental-contracts", data.booking_id] });
      toast({
        title: "Contrat mis à jour !",
        description: "Les modifications ont été enregistrées.",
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
