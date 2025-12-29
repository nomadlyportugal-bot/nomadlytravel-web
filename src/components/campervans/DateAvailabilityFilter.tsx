import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";

interface DateAvailabilityFilterProps {
  dateRange: DateRange | undefined;
  onDateRangeChange: (range: DateRange | undefined) => void;
}

export const DateAvailabilityFilter = ({
  dateRange,
  onDateRangeChange,
}: DateAvailabilityFilterProps) => {
  const [open, setOpen] = useState(false);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDateRangeChange(undefined);
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium">Disponibilité</label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start text-left font-normal h-9 text-sm"
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dateRange?.from ? (
              dateRange.to ? (
                <span className="flex-1 truncate">
                  {format(dateRange.from, "d MMM", { locale: fr })} -{" "}
                  {format(dateRange.to, "d MMM", { locale: fr })}
                </span>
              ) : (
                format(dateRange.from, "d MMMM yyyy", { locale: fr })
              )
            ) : (
              <span className="text-muted-foreground">Dates</span>
            )}
            {dateRange && (
              <X className="h-4 w-4 ml-2 hover:text-destructive" onClick={handleClear} />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            selected={dateRange}
            onSelect={(range) => {
              onDateRangeChange(range);
              if (range?.to) setOpen(false);
            }}
            numberOfMonths={2}
            locale={fr}
            disabled={{ before: new Date() }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
