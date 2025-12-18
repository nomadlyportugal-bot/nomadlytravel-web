import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { startOfMonth, endOfMonth, eachMonthOfInterval, format, differenceInDays, subMonths, isWithinInterval, parseISO } from "date-fns";
import { fr } from "date-fns/locale";

interface MonthlyStats {
  month: string;
  monthLabel: string;
  revenue: number;
  bookingsCount: number;
  daysBooked: number;
  occupancyRate: number;
}

interface OwnerStatistics {
  monthlyStats: MonthlyStats[];
  totalRevenue: number;
  averageOccupancy: number;
  totalBookings: number;
  currentMonthRevenue: number;
  currentMonthOccupancy: number;
}

export const useOwnerStatistics = (campervanId: string | undefined) => {
  return useQuery({
    queryKey: ["owner-statistics", campervanId],
    queryFn: async (): Promise<OwnerStatistics> => {
      if (!campervanId) throw new Error("Campervan ID required");

      // Get bookings for the last 6 months
      const sixMonthsAgo = subMonths(new Date(), 5);
      const startDate = startOfMonth(sixMonthsAgo);
      const endDate = endOfMonth(new Date());

      const { data: bookings, error } = await supabase
        .from("bookings")
        .select("*")
        .eq("campervan_id", campervanId)
        .in("status", ["confirmed", "completed", "in_progress"])
        .gte("start_date", startDate.toISOString().split('T')[0])
        .lte("end_date", endDate.toISOString().split('T')[0]);

      if (error) throw error;

      // Generate months array
      const months = eachMonthOfInterval({ start: startDate, end: endDate });
      
      const monthlyStats: MonthlyStats[] = months.map(monthDate => {
        const monthStart = startOfMonth(monthDate);
        const monthEnd = endOfMonth(monthDate);
        const daysInMonth = differenceInDays(monthEnd, monthStart) + 1;
        
        // Calculate bookings that overlap with this month
        const monthBookings = bookings?.filter(booking => {
          const bookingStart = parseISO(booking.start_date);
          const bookingEnd = parseISO(booking.end_date);
          return (
            isWithinInterval(bookingStart, { start: monthStart, end: monthEnd }) ||
            isWithinInterval(bookingEnd, { start: monthStart, end: monthEnd }) ||
            (bookingStart <= monthStart && bookingEnd >= monthEnd)
          );
        }) || [];

        // Calculate days booked in this specific month
        let daysBooked = 0;
        monthBookings.forEach(booking => {
          const bookingStart = parseISO(booking.start_date);
          const bookingEnd = parseISO(booking.end_date);
          
          const effectiveStart = bookingStart < monthStart ? monthStart : bookingStart;
          const effectiveEnd = bookingEnd > monthEnd ? monthEnd : bookingEnd;
          
          daysBooked += differenceInDays(effectiveEnd, effectiveStart) + 1;
        });

        // Calculate revenue for this month (proportional)
        const revenue = monthBookings.reduce((sum, booking) => {
          const bookingStart = parseISO(booking.start_date);
          const bookingEnd = parseISO(booking.end_date);
          const totalDays = differenceInDays(bookingEnd, bookingStart) + 1;
          
          const effectiveStart = bookingStart < monthStart ? monthStart : bookingStart;
          const effectiveEnd = bookingEnd > monthEnd ? monthEnd : bookingEnd;
          const daysInThisMonth = differenceInDays(effectiveEnd, effectiveStart) + 1;
          
          // Proportional revenue
          return sum + (Number(booking.total_price) * (daysInThisMonth / totalDays));
        }, 0);

        const occupancyRate = Math.min(100, Math.round((daysBooked / daysInMonth) * 100));

        return {
          month: format(monthDate, "yyyy-MM"),
          monthLabel: format(monthDate, "MMM", { locale: fr }),
          revenue: Math.round(revenue),
          bookingsCount: monthBookings.length,
          daysBooked,
          occupancyRate,
        };
      });

      // Calculate totals
      const totalRevenue = monthlyStats.reduce((sum, m) => sum + m.revenue, 0);
      const totalBookings = bookings?.length || 0;
      const averageOccupancy = Math.round(
        monthlyStats.reduce((sum, m) => sum + m.occupancyRate, 0) / monthlyStats.length
      );
      
      const currentMonth = monthlyStats[monthlyStats.length - 1];

      return {
        monthlyStats,
        totalRevenue,
        averageOccupancy,
        totalBookings,
        currentMonthRevenue: currentMonth?.revenue || 0,
        currentMonthOccupancy: currentMonth?.occupancyRate || 0,
      };
    },
    enabled: !!campervanId,
  });
};
