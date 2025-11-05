import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface PricingPeriod {
  id?: string;
  campervan_id: string;
  period_name: string;
  start_date: string;
  end_date: string;
  price_per_day: number;
}

export const useCampervanPricing = (campervanId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: periods = [], isLoading } = useQuery({
    queryKey: ["campervan-pricing", campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from("campervan_pricing_periods")
        .select("*")
        .eq("campervan_id", campervanId)
        .order("start_date");

      if (error) throw error;
      return data as PricingPeriod[];
    },
    enabled: !!campervanId,
  });

  return {
    periods,
    isLoading,
  };
};

export const useCreatePricingPeriod = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (period: PricingPeriod) => {
      const { data, error } = await supabase
        .from("campervan_pricing_periods")
        .insert([period])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-pricing"] });
      toast({
        title: "Période ajoutée !",
        description: "La période de prix a été ajoutée avec succès.",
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

export const useDeletePricingPeriod = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (periodId: string) => {
      const { error } = await supabase
        .from("campervan_pricing_periods")
        .delete()
        .eq("id", periodId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-pricing"] });
      toast({
        title: "Période supprimée",
        description: "La période de prix a été supprimée.",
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

export const validatePeriodOverlap = (
  newPeriod: PricingPeriod,
  existingPeriods: PricingPeriod[]
): { valid: boolean; error?: string } => {
  const newStart = new Date(newPeriod.start_date);
  const newEnd = new Date(newPeriod.end_date);

  for (const period of existingPeriods) {
    const existingStart = new Date(period.start_date);
    const existingEnd = new Date(period.end_date);

    // Check for overlap
    if (
      (newStart >= existingStart && newStart <= existingEnd) ||
      (newEnd >= existingStart && newEnd <= existingEnd) ||
      (newStart <= existingStart && newEnd >= existingEnd)
    ) {
      return {
        valid: false,
        error: `Cette période chevauche "${period.period_name}" (${period.start_date} - ${period.end_date})`,
      };
    }
  }

  if (existingPeriods.length >= 10) {
    return {
      valid: false,
      error: "Maximum 10 périodes spéciales autorisées",
    };
  }

  return { valid: true };
};
