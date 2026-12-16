import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

import { generateUniqueSlug } from "@/lib/slug-utils";



type Campervan = Database["public"]["Tables"]["campervans"]["Row"];
type CampervanInsert = Database["public"]["Tables"]["campervans"]["Insert"];

export const useOwnerCampervans = (ownerId: string | undefined) => {
  return useQuery({
    queryKey: ["owner-campervans", ownerId],
    queryFn: async () => {
      if (!ownerId) throw new Error("Owner ID is required");
      
      const { data, error } = await supabase
        .from("campervans")
        .select("*")
        .eq("owner_id", ownerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Campervan[];
    },
    enabled: !!ownerId,
  });
};

export const useCreateCampervan = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campervanData: Omit<CampervanInsert, 'owner_id'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error("Vous devez être connecté");
      }

      const { data, error } = await supabase
        .from("campervans")
        .insert({
          ...campervanData,
          owner_id: user.id,
          slug: generateUniqueSlug(campervanData.name || "van")
        })


        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-campervans"] });
      toast({
        title: "Camping-car ajouté !",
        description: "Votre camping-car a été ajouté avec succès.",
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

export const useDeleteCampervan = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("campervans")
        .delete()
        .eq("id", id);

      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-campervans"] });
      toast({
        title: "Supprimé !",
        description: "L'annonce a été définitivement supprimée.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Erreur lors de la suppression",
        description: error.message,
      });
    },
  });
};

export const useUpdateCampervan = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Campervan> }) => {
      const { data, error } = await supabase
        .from("campervans")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-campervans"] });
      toast({
        title: "Mis à jour !",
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