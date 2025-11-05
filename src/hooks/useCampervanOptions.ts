import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface CampervanFeature {
  id?: string;
  campervan_id: string;
  feature_name: string;
  feature_value?: string;
  is_paid: boolean;
  price_per_day: number;
  icon?: string;
}

export const useCampervanOptions = (campervanId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: options = [], isLoading } = useQuery({
    queryKey: ["campervan-options", campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      const { data, error } = await supabase
        .from("campervan_features")
        .select("*")
        .eq("campervan_id", campervanId);

      if (error) throw error;
      return data as CampervanFeature[];
    },
    enabled: !!campervanId,
  });

  return {
    options,
    isLoading,
  };
};

export const useCreateCampervanOption = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (option: CampervanFeature) => {
      const { data, error } = await supabase
        .from("campervan_features")
        .insert([option])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-options"] });
      toast({
        title: "Option ajoutée !",
        description: "L'option a été ajoutée avec succès.",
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

export const useDeleteCampervanOption = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (optionId: string) => {
      const { error } = await supabase
        .from("campervan_features")
        .delete()
        .eq("id", optionId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-options"] });
      toast({
        title: "Option supprimée",
        description: "L'option a été supprimée.",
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
