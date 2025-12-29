import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Review {
  id: string;
  booking_id: string;
  reviewer_id: string;
  campervan_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  is_verified: boolean;
  reviewer?: {
    first_name: string | null;
    last_name: string | null;
    avatar_url: string | null;
  };
}

export const useReviews = (campervanId: string) => {
  return useQuery({
    queryKey: ["reviews", campervanId],
    queryFn: async () => {
      // First get reviews
      const { data: reviews, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("campervan_id", campervanId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (!reviews?.length) return [];

      // Then get reviewer profiles (use secure public view)
      const reviewerIds = [...new Set(reviews.map((r) => r.reviewer_id))];
      const { data: profiles } = await supabase
        .from("profiles_public")
        .select("id, first_name, last_name, avatar_url")
        .in("id", reviewerIds);

      const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);

      return reviews.map((review) => ({
        ...review,
        reviewer: profileMap.get(review.reviewer_id) || null,
      })) as Review[];
    },
    enabled: !!campervanId,
  });
};

export const useCampervanRating = (campervanId: string) => {
  const { data: reviews } = useReviews(campervanId);

  if (!reviews || reviews.length === 0) {
    return { averageRating: 0, reviewCount: 0 };
  }

  const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  return { averageRating: Math.round(averageRating * 10) / 10, reviewCount: reviews.length };
};

export const useCanReview = (campervanId: string) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["canReview", campervanId, user?.id],
    queryFn: async () => {
      if (!user) return { canReview: false, bookingId: null };

      // Check if user has a completed booking for this campervan
      const { data: bookings, error: bookingError } = await supabase
        .from("bookings")
        .select("id")
        .eq("user_id", user.id)
        .eq("campervan_id", campervanId)
        .eq("status", "completed");

      if (bookingError || !bookings?.length) {
        return { canReview: false, bookingId: null };
      }

      // Check if user already reviewed any of these bookings
      const bookingIds = bookings.map((b) => b.id);
      const { data: existingReviews } = await supabase
        .from("reviews")
        .select("booking_id")
        .in("booking_id", bookingIds);

      const reviewedBookingIds = existingReviews?.map((r) => r.booking_id) || [];
      const unreviewedBooking = bookings.find((b) => !reviewedBookingIds.includes(b.id));

      return {
        canReview: !!unreviewedBooking,
        bookingId: unreviewedBooking?.id || null,
      };
    },
    enabled: !!user && !!campervanId,
  });
};

export const useCreateReview = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      bookingId,
      campervanId,
      rating,
      comment,
    }: {
      bookingId: string;
      campervanId: string;
      rating: number;
      comment: string;
    }) => {
      if (!user) throw new Error("Non authentifié");

      const { error } = await supabase.from("reviews").insert({
        booking_id: bookingId,
        reviewer_id: user.id,
        campervan_id: campervanId,
        rating,
        comment: comment || null,
        is_verified: true,
      });

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", variables.campervanId] });
      queryClient.invalidateQueries({ queryKey: ["canReview", variables.campervanId] });
      toast({ title: "Avis publié !", description: "Merci pour votre retour" });
    },
    onError: () => {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de publier l'avis" });
    },
  });
};
