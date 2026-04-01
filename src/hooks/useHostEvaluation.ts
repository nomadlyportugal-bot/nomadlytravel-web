import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface HostEvaluation {
    bookingId: string;
    campervanId: string;
    hostId: string;
    cleanlinessRating: number;
    communicationRating: number;
    accuracyRating: number;
    locationRating: number;
    checkInRating: number;
    valueRating: number;
    publicComment?: string;
    privateNote?: string;
}

export const useSubmitEvaluation = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (evaluation: HostEvaluation) => {
            if (!user) throw new Error("Non authentifié");

            const { error } = await supabase.from("host_evaluations").insert({
                booking_id: evaluation.bookingId,
                campervan_id: evaluation.campervanId,
                renter_id: user.id,
                host_id: evaluation.hostId,
                cleanliness_rating: evaluation.cleanlinessRating,
                communication_rating: evaluation.communicationRating,
                accuracy_rating: evaluation.accuracyRating,
                location_rating: evaluation.locationRating,
                check_in_rating: evaluation.checkInRating,
                value_rating: evaluation.valueRating,
                public_comment: evaluation.publicComment || null,
                private_note: evaluation.privateNote || null,
            });

            if (error) throw error;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ["reviews", variables.campervanId] });
            queryClient.invalidateQueries({ queryKey: ["canReview", variables.campervanId] });
            toast({
                title: "Évaluation soumise !",
                description: "Merci de contribuer à la confiance sur Nomadly."
            });
        },
        onError: (error: any) => {
            toast({
                variant: "destructive",
                title: "Erreur",
                description: error.message || "Impossible de soumettre l'évaluation"
            });
        },
    });
};
