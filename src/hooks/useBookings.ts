import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];
type Campervan = Database["public"]["Tables"]["campervans"]["Row"];

export type BookingWithCampervan = Booking & {
  campervan: Campervan;
};

export const useBookings = (userId: string | undefined) => {
  const { data: bookings, isLoading, error } = useQuery({
    queryKey: ["bookings", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID is required");
      
      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          campervan:campervans(*)
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as BookingWithCampervan[];
    },
    enabled: !!userId,
  });

  // Séparer les réservations actives et passées
  const activeBookings = bookings?.filter(
    (booking) => booking.status === "confirmed" || booking.status === "pending"
  ) || [];

  const pastBookings = bookings?.filter(
    (booking) => booking.status === "completed" || booking.status === "cancelled"
  ) || [];

  // Calculer les statistiques
  const stats = {
    totalTrips: pastBookings.filter(b => b.status === "completed").length,
    activeBookings: activeBookings.length,
    totalSpent: bookings?.reduce((sum, b) => sum + Number(b.total_price), 0) || 0,
  };

  return {
    bookings,
    activeBookings,
    pastBookings,
    stats,
    isLoading,
    error,
  };
};
