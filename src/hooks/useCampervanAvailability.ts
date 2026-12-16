import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface AvailabilityCheck {
  campervanId: string;
  startDate: string;
  endDate: string;
}

// Fetch bookings for a campervan to check availability
export const useCampervanBookings = (campervanId: string | undefined) => {
  return useQuery({
    queryKey: ["campervan-bookings", campervanId],
    queryFn: async () => {
      if (!campervanId) return [];
      
      // Fetch actual bookings
      const { data: bookings, error: bookingsError } = await supabase
        .from("bookings")
        .select("start_date, end_date, status")
        .eq("campervan_id", campervanId)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (bookingsError) throw bookingsError;

      // Fetch manual availability blocks
      const { data: blocks, error: blocksError } = await supabase
        .from("campervan_availability")
        .select("start_date, end_date")
        .eq("campervan_id", campervanId)
        .eq("is_available", false);

      if (blocksError) throw blocksError;

      // Combine both sources
      return [
        ...(bookings || []),
        ...(blocks || []).map(b => ({ ...b, status: "blocked" }))
      ];
    },
    enabled: !!campervanId,
  });
};

// Check if a campervan is available for a date range
export const checkAvailability = (
  bookings: { start_date: string; end_date: string }[],
  startDate: Date,
  endDate: Date
): boolean => {
  for (const booking of bookings) {
    const bookingStart = new Date(booking.start_date);
    const bookingEnd = new Date(booking.end_date);
    
    // Check for overlap
    if (startDate <= bookingEnd && endDate >= bookingStart) {
      return false; // Not available
    }
  }
  return true; // Available
};

// Fetch all bookings for multiple campervans to filter by availability
export const useAllCampervansBookings = (campervanIds: string[]) => {
  return useQuery({
    queryKey: ["all-campervans-bookings", campervanIds.join(",")],
    queryFn: async () => {
      if (campervanIds.length === 0) return {};
      
      // Fetch bookings
      const { data: bookings, error: bookingsError } = await supabase
        .from("bookings")
        .select("campervan_id, start_date, end_date, status")
        .in("campervan_id", campervanIds)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (bookingsError) throw bookingsError;

      // Fetch manual blocks
      const { data: blocks, error: blocksError } = await supabase
        .from("campervan_availability")
        .select("campervan_id, start_date, end_date")
        .in("campervan_id", campervanIds)
        .eq("is_available", false);

      if (blocksError) throw blocksError;
      
      // Group by campervan_id
      const bookingsByVan: Record<string, { start_date: string; end_date: string }[]> = {};
      
      const allBlockedDates = [
        ...(bookings || []),
        ...(blocks || [])
      ];

      for (const item of allBlockedDates) {
        if (!bookingsByVan[item.campervan_id]) {
          bookingsByVan[item.campervan_id] = [];
        }
        bookingsByVan[item.campervan_id].push({
          start_date: item.start_date,
          end_date: item.end_date,
        });
      }
      
      return bookingsByVan;
    },
    enabled: campervanIds.length > 0,
  });
};

// Filter campervans by availability for a given date range
export const filterByAvailability = (
  campervanIds: string[],
  bookingsByVan: Record<string, { start_date: string; end_date: string }[]>,
  startDate: Date | undefined,
  endDate: Date | undefined
): Set<string> => {
  const availableIds = new Set<string>();
  
  if (!startDate || !endDate) {
    // If no dates selected, all are available
    campervanIds.forEach(id => availableIds.add(id));
    return availableIds;
  }
  
  for (const id of campervanIds) {
    const bookings = bookingsByVan[id] || [];
    if (checkAvailability(bookings, startDate, endDate)) {
      availableIds.add(id);
    }
  }
  
  return availableIds;
};
