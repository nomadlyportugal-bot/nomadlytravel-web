import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Database } from "@/integrations/supabase/types";

type Booking = Database["public"]["Tables"]["bookings"]["Row"];
type Campervan = Database["public"]["Tables"]["campervans"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export type BookingWithDetails = Booking & {
  campervan: Campervan;
  renter: Profile;
};

export const useOwnerBookings = (ownerId: string | undefined) => {
  const { data: bookings, isLoading, error } = useQuery({
    queryKey: ["owner-bookings", ownerId],
    queryFn: async () => {
      if (!ownerId) throw new Error("Owner ID is required");
      
      // First get all campervans owned by this user
      const { data: ownerCampervans, error: campervansError } = await supabase
        .from("campervans")
        .select("id")
        .eq("owner_id", ownerId);

      if (campervansError) throw campervansError;
      
      const campervanIds = ownerCampervans.map(c => c.id);
      
      if (campervanIds.length === 0) {
        return [];
      }

      // Then get bookings for those campervans
      const { data: bookingsData, error: bookingsError } = await supabase
        .from("bookings")
        .select("*")
        .in("campervan_id", campervanIds)
        .order("created_at", { ascending: false });

      if (bookingsError) throw bookingsError;

      // Fetch related data separately
      const campervanData = await Promise.all(
        bookingsData.map(async (booking) => {
          const { data: campervan } = await supabase
            .from("campervans")
            .select("*")
            .eq("id", booking.campervan_id)
            .single();
          
          // Use secure function to get renter details (only accessible for owner's bookings)
          const { data: renterData } = await supabase
            .rpc("get_booking_renter_details", { booking_id_param: booking.id });

          const renter = renterData?.[0] || null;

          return {
            ...booking,
            campervan: campervan!,
            renter: renter as Profile,
          };
        })
      );

      return campervanData as BookingWithDetails[];
    },
    enabled: !!ownerId,
  });

  // Séparer les demandes en attente, actives et passées
  const pendingBookings = bookings?.filter(b => b.status === "pending") || [];
  const activeBookings = bookings?.filter(b => b.status === "confirmed") || [];
  const completedBookings = bookings?.filter(b => b.status === "completed") || [];

  // Statistiques
  const stats = {
    pendingCount: pendingBookings.length,
    activeCount: activeBookings.length,
    completedCount: completedBookings.length,
    totalRevenue: bookings?.reduce((sum, b) => sum + (b.status === 'completed' ? Number(b.total_price) : 0), 0) || 0,
  };

  return {
    bookings,
    pendingBookings,
    activeBookings,
    completedBookings,
    stats,
    isLoading,
    error,
  };
};

export const useUpdateBookingStatus = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      bookingId, 
      status 
    }: { 
      bookingId: string; 
      status: Database["public"]["Enums"]["booking_status"];
    }) => {
      const { data, error } = await supabase
        .from("bookings")
        .update({ status })
        .eq("id", bookingId)
        .select()
        .single();

      if (error) throw error;

      // Send email notification for status changes
      if (status === "confirmed" || status === "cancelled") {
        try {
          await supabase.functions.invoke("send-booking-email", {
            body: {
              bookingId,
              emailType: status === "confirmed" ? "confirmation" : "status_update",
            },
          });
        } catch (emailError) {
          console.error("Failed to send status update email:", emailError);
        }
      }

      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      
      const statusMessages: Record<string, string> = {
        confirmed: "Réservation confirmée !",
        cancelled: "Réservation annulée",
        completed: "Réservation terminée",
      };

      toast({
        title: statusMessages[variables.status] || "Statut mis à jour",
        description: "La réservation a été mise à jour avec succès.",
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