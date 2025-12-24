import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface PlatformStats {
  total_campervans: number;
  total_bookings: number;
  total_revenue_paid: number;
  average_price_per_day: number;
  average_occupancy_rate: number;
  average_owner_rating: number;
  pending_documents: number;
}

export const usePlatformStats = () => {
  return useQuery({
    queryKey: ['platform-stats-realtime'],
    queryFn: async () => {
      // Fetch all data in parallel for real-time stats
      const [
        campervansResult,
        bookingsResult,
        completedBookingsResult,
        reviewsResult,
        pendingDocsResult
      ] = await Promise.all([
        supabase
          .from('campervans')
          .select('price_per_day', { count: 'exact' })
          .eq('is_active', true),
        supabase
          .from('bookings')
          .select('id', { count: 'exact' }),
        supabase
          .from('bookings')
          .select('total_price')
          .eq('status', 'completed'),
        supabase
          .from('reviews')
          .select('rating'),
        supabase
          .from('owner_documents')
          .select('id', { count: 'exact' })
          .eq('status', 'pending')
      ]);

      // Calculate real statistics
      const totalCampervans = campervansResult.count || 0;
      const totalBookings = bookingsResult.count || 0;
      const pendingDocuments = pendingDocsResult.count || 0;
      
      // Calculate total revenue from completed bookings
      const totalRevenue = completedBookingsResult.data?.reduce(
        (sum, booking) => sum + (booking.total_price || 0), 
        0
      ) || 0;

      // Calculate average price per day
      const avgPrice = campervansResult.data?.length 
        ? campervansResult.data.reduce((sum, c) => sum + (c.price_per_day || 0), 0) / campervansResult.data.length 
        : 0;

      // Calculate average rating
      const avgRating = reviewsResult.data?.length 
        ? reviewsResult.data.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewsResult.data.length 
        : 0;

      // Calculate occupancy rate (simplified: completed bookings / total campervans * factor)
      const occupancyRate = totalCampervans > 0 
        ? Math.min(((completedBookingsResult.data?.length || 0) / totalCampervans) * 20, 100) 
        : 0;

      return {
        total_campervans: totalCampervans,
        total_bookings: totalBookings,
        total_revenue_paid: totalRevenue,
        average_price_per_day: avgPrice,
        average_occupancy_rate: occupancyRate,
        average_owner_rating: avgRating,
        pending_documents: pendingDocuments
      } as PlatformStats;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes - refresh more often for real-time feel
  });
};
