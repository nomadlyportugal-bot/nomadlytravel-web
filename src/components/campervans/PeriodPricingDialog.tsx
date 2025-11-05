import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { PERIOD_TYPES } from "@/lib/campervan-options";
import { PricingPeriod } from "@/hooks/useCampervanPricing";

interface PeriodPricingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddPeriod: (period: Omit<PricingPeriod, "id" | "campervan_id">) => void;
}

export const PeriodPricingDialog = ({ open, onOpenChange, onAddPeriod }: PeriodPricingDialogProps) => {
  const [periodType, setPeriodType] = useState("");
  const [customName, setCustomName] = useState("");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [price, setPrice] = useState("");

  const handleSubmit = () => {
    if (!startDate || !endDate || !price) return;

    const selectedPeriod = PERIOD_TYPES.find(p => p.value === periodType);
    const periodName = periodType === "custom" ? customName : selectedPeriod?.label || "";

    if (!periodName) return;

    onAddPeriod({
      period_name: periodName,
      start_date: format(startDate, "yyyy-MM-dd"),
      end_date: format(endDate, "yyyy-MM-dd"),
      price_per_day: parseFloat(price),
    });

    // Reset form
    setPeriodType("");
    setCustomName("");
    setStartDate(undefined);
    setEndDate(undefined);
    setPrice("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Ajouter une période spéciale</DialogTitle>
          <DialogDescription>
            Définissez un prix différent pour une période spécifique
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Type de période</Label>
            <Select value={periodType} onValueChange={setPeriodType}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une période" />
              </SelectTrigger>
              <SelectContent>
                {PERIOD_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.icon} {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {periodType === "custom" && (
            <div className="space-y-2">
              <Label>Nom personnalisé</Label>
              <Input
                placeholder="Ex: Festival local"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date de début</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !startDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PP", { locale: fr }) : "Choisir"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={setStartDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Date de fin</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !endDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PP", { locale: fr }) : "Choisir"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={setEndDate}
                    initialFocus
                    disabled={(date) => startDate ? date < startDate : false}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Prix par nuit</Label>
            <div className="relative">
              <Input
                type="number"
                min="10"
                step="5"
                placeholder="80"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="text-2xl font-bold text-center"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-muted-foreground">
                €
              </span>
            </div>
          </div>

          <div className="p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 <strong>Astuce:</strong> Les prix plus élevés en haute saison vous permettent de maximiser vos revenus !
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!periodType || (periodType === "custom" && !customName) || !startDate || !endDate || !price}
          >
            Ajouter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
