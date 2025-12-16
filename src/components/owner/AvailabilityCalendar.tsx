import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarOff, CalendarCheck, Loader2, Trash2, Link } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { format, parseISO, eachDayOfInterval, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { useExternalBlockedDates } from "@/hooks/useCalendarSync";

interface AvailabilityCalendarProps {
  campervanId: string;
  campervanName: string;
}

interface AvailabilityPeriod {
  id: string;
  start_date: string;
  end_date: string;
  is_available: boolean;
}

const AvailabilityCalendar = ({ campervanId, campervanName }: AvailabilityCalendarProps) => {
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>();
  const queryClient = useQueryClient();

  // Fetch availability periods
  const { data: availabilityPeriods = [], isLoading } = useQuery({
    queryKey: ["campervan-availability", campervanId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervan_availability")
        .select("*")
        .eq("campervan_id", campervanId)
        .order("start_date", { ascending: true });

      if (error) throw error;
      return data as AvailabilityPeriod[];
    },
  });

  // Fetch bookings to show occupied dates
  const { data: bookings = [] } = useQuery({
    queryKey: ["campervan-bookings", campervanId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("id, start_date, end_date, status")
        .eq("campervan_id", campervanId)
        .in("status", ["pending", "confirmed", "in_progress"]);

      if (error) throw error;
      return data;
    },
  });

  // Fetch external blocked dates
  const { data: externalBlockedDates = [] } = useExternalBlockedDates(campervanId);

  // Block dates mutation
  const blockDatesMutation = useMutation({
    mutationFn: async ({ startDate, endDate }: { startDate: Date; endDate: Date }) => {
      const { error } = await supabase.from("campervan_availability").insert({
        campervan_id: campervanId,
        start_date: format(startDate, "yyyy-MM-dd"),
        end_date: format(endDate, "yyyy-MM-dd"),
        is_available: false,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-availability", campervanId] });
      setSelectedRange(undefined);
      toast({
        title: "Dates bloquées",
        description: "Les dates sélectionnées sont maintenant indisponibles",
      });
    },
    onError: (error) => {
      console.error("Error blocking dates:", error);
      toast({
        title: "Erreur",
        description: "Impossible de bloquer ces dates",
        variant: "destructive",
      });
    },
  });

  // Unblock dates mutation
  const unblockDatesMutation = useMutation({
    mutationFn: async (periodId: string) => {
      const { error } = await supabase
        .from("campervan_availability")
        .delete()
        .eq("id", periodId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campervan-availability", campervanId] });
      toast({
        title: "Dates débloquées",
        description: "Les dates sont maintenant disponibles",
      });
    },
    onError: (error) => {
      console.error("Error unblocking dates:", error);
      toast({
        title: "Erreur",
        description: "Impossible de débloquer ces dates",
        variant: "destructive",
      });
    },
  });

  // Get all blocked dates for styling
  const getBlockedDates = (): Date[] => {
    const dates: Date[] = [];
    
    availabilityPeriods
      .filter(p => !p.is_available)
      .forEach(period => {
        const start = parseISO(period.start_date);
        const end = parseISO(period.end_date);
        const days = eachDayOfInterval({ start, end });
        dates.push(...days);
      });

    return dates;
  };

  // Get all booked dates
  const getBookedDates = (): Date[] => {
    const dates: Date[] = [];
    
    bookings.forEach(booking => {
      const start = parseISO(booking.start_date);
      const end = parseISO(booking.end_date);
      const days = eachDayOfInterval({ start, end });
      dates.push(...days);
    });

    return dates;
  };

  // Get external blocked dates
  const getExternalDates = (): Date[] => {
    const dates: Date[] = [];
    
    externalBlockedDates.forEach(ext => {
      const start = parseISO(ext.start_date);
      const end = parseISO(ext.end_date);
      const days = eachDayOfInterval({ start, end });
      dates.push(...days);
    });

    return dates;
  };

  const blockedDates = getBlockedDates();
  const bookedDates = getBookedDates();
  const externalDates = getExternalDates();

  const handleBlockDates = () => {
    if (selectedRange?.from && selectedRange?.to) {
      blockDatesMutation.mutate({
        startDate: selectedRange.from,
        endDate: selectedRange.to,
      });
    }
  };

  // Custom day styling
  const modifiers = {
    blocked: blockedDates,
    booked: bookedDates,
    external: externalDates,
  };

  const modifiersStyles = {
    blocked: {
      backgroundColor: "hsl(var(--destructive) / 0.2)",
      color: "hsl(var(--destructive))",
      textDecoration: "line-through",
    },
    booked: {
      backgroundColor: "hsl(var(--primary) / 0.2)",
      color: "hsl(var(--primary))",
    },
    external: {
      backgroundColor: "hsl(var(--warning) / 0.2)",
      color: "hsl(var(--warning))",
      textDecoration: "line-through",
    },
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarOff className="h-5 w-5" />
          Gérer les disponibilités
        </CardTitle>
        <CardDescription>
          {campervanName} - Sélectionnez des dates pour les bloquer
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-destructive/20" />
            <span>Bloqué par vous</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-primary/20" />
            <span>Réservé</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-orange-500/20" />
            <span>Bloqué (externe)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-accent" />
            <span>Sélectionné</span>
          </div>
        </div>

        {/* Calendar */}
        <div className="flex justify-center">
          <Calendar
            mode="range"
            selected={selectedRange}
            onSelect={setSelectedRange}
            numberOfMonths={2}
            locale={fr}
            modifiers={modifiers}
            modifiersStyles={modifiersStyles}
            disabled={(date) => {
              // Disable past dates and already booked dates
              return date < new Date() || bookedDates.some(d => isSameDay(d, date));
            }}
            className="rounded-md border"
          />
        </div>

        {/* Block action */}
        {selectedRange?.from && selectedRange?.to && (
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div>
              <p className="font-medium">
                {format(selectedRange.from, "d MMMM yyyy", { locale: fr })} -{" "}
                {format(selectedRange.to, "d MMMM yyyy", { locale: fr })}
              </p>
              <p className="text-sm text-muted-foreground">
                {Math.ceil((selectedRange.to.getTime() - selectedRange.from.getTime()) / (1000 * 60 * 60 * 24)) + 1} jours
              </p>
            </div>
            <Button 
              onClick={handleBlockDates}
              disabled={blockDatesMutation.isPending}
              variant="destructive"
            >
              {blockDatesMutation.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CalendarOff className="mr-2 h-4 w-4" />
              )}
              Bloquer ces dates
            </Button>
          </div>
        )}

        {/* Blocked periods list */}
        {availabilityPeriods.filter(p => !p.is_available).length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium">Périodes bloquées</h4>
            <div className="space-y-2">
              {availabilityPeriods
                .filter(p => !p.is_available)
                .map((period) => (
                  <div
                    key={period.id}
                    className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg border border-destructive/20"
                  >
                    <div className="flex items-center gap-3">
                      <CalendarOff className="h-4 w-4 text-destructive" />
                      <span className="text-sm">
                        {format(parseISO(period.start_date), "d MMM yyyy", { locale: fr })} -{" "}
                        {format(parseISO(period.end_date), "d MMM yyyy", { locale: fr })}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => unblockDatesMutation.mutate(period.id)}
                      disabled={unblockDatesMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Bookings list */}
        {bookings.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium">Réservations en cours</h4>
            <div className="space-y-2">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex items-center justify-between p-3 bg-primary/10 rounded-lg border border-primary/20"
                >
                  <div className="flex items-center gap-3">
                    <CalendarCheck className="h-4 w-4 text-primary" />
                    <span className="text-sm">
                      {format(parseISO(booking.start_date), "d MMM yyyy", { locale: fr })} -{" "}
                      {format(parseISO(booking.end_date), "d MMM yyyy", { locale: fr })}
                    </span>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {booking.status === "pending" && "En attente"}
                    {booking.status === "confirmed" && "Confirmé"}
                    {booking.status === "in_progress" && "En cours"}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AvailabilityCalendar;
