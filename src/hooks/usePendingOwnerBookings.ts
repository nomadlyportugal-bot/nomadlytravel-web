import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

export const usePendingOwnerBookingsCount = (userId: string | undefined) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["pending-owner-bookings-count", userId],
    queryFn: async () => {
      if (!userId) return 0;

      // Get all campervans owned by this user
      const { data: campervans, error: campervansError } = await supabase
        .from("campervans")
        .select("id")
        .eq("owner_id", userId);

      if (campervansError) throw campervansError;
      if (!campervans || campervans.length === 0) return 0;

      const campervanIds = campervans.map((c) => c.id);

      // Count pending bookings for these campervans
      const { count, error: bookingsError } = await supabase
        .from("bookings")
        .select("*", { count: "exact", head: true })
        .in("campervan_id", campervanIds)
        .eq("status", "pending");

      if (bookingsError) throw bookingsError;

      return count || 0;
    },
    enabled: !!userId,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Subscribe to real-time changes on bookings table
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("pending-bookings-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
        },
        () => {
          // Invalidate and refetch the count when bookings change
          queryClient.invalidateQueries({
            queryKey: ["pending-owner-bookings-count", userId],
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);

  return query;
};
