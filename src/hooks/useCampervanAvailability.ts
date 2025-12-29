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
      
      const { data, error } = await supabase
        .from("bookings")
        .select("start_date, end_date, status")
        .eq("campervan_id", campervanId)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (error) throw error;
      return data || [];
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
      
      const { data, error } = await supabase
        .from("bookings")
        .select("campervan_id, start_date, end_date, status")
        .in("campervan_id", campervanIds)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (error) throw error;
      
      // Group by campervan_id
      const bookingsByVan: Record<string, { start_date: string; end_date: string }[]> = {};
      for (const booking of data || []) {
        if (!bookingsByVan[booking.campervan_id]) {
          bookingsByVan[booking.campervan_id] = [];
        }
        bookingsByVan[booking.campervan_id].push({
          start_date: booking.start_date,
          end_date: booking.end_date,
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
