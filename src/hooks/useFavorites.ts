import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export const useFavorites = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("user_favorites")
        .select("campervan_id")
        .eq("user_id", user.id);

      if (error) throw error;
      return data.map((f) => f.campervan_id);
    },
    enabled: !!user,
  });

  const addFavorite = useMutation({
    mutationFn: async (campervanId: string) => {
      if (!user) throw new Error("Non authentifié");
      const { error } = await supabase
        .from("user_favorites")
        .insert({ user_id: user.id, campervan_id: campervanId });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast({ title: "Ajouté aux favoris" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'ajouter aux favoris" });
    },
  });

  const removeFavorite = useMutation({
    mutationFn: async (campervanId: string) => {
      if (!user) throw new Error("Non authentifié");
      const { error } = await supabase
        .from("user_favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("campervan_id", campervanId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast({ title: "Retiré des favoris" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de retirer des favoris" });
    },
  });

  const toggleFavorite = (campervanId: string) => {
    if (favorites.includes(campervanId)) {
      removeFavorite.mutate(campervanId);
    } else {
      addFavorite.mutate(campervanId);
    }
  };

  const isFavorite = (campervanId: string) => favorites.includes(campervanId);

  return {
    favorites,
    isLoading,
    toggleFavorite,
    isFavorite,
    isToggling: addFavorite.isPending || removeFavorite.isPending,
  };
};
