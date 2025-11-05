import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { PricingPeriod } from "@/hooks/useCampervanPricing";
import { PERIOD_TYPES } from "@/lib/campervan-options";

interface PricingPeriodCardProps {
  period: PricingPeriod;
  onRemove: () => void;
}

export const PricingPeriodCard = ({ period, onRemove }: PricingPeriodCardProps) => {
  const periodType = PERIOD_TYPES.find(p => p.label === period.period_name);
  const icon = periodType?.icon || "📅";

  const startDate = new Date(period.start_date);
  const endDate = new Date(period.end_date);

  return (
    <Card className="p-4 bg-gradient-to-br from-accent/10 to-accent/5 border-accent/20">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">{icon}</span>
            <h4 className="font-semibold text-lg">{period.period_name}</h4>
          </div>
          <p className="text-sm text-muted-foreground mb-2">
            Du {format(startDate, "d MMM", { locale: fr })} au {format(endDate, "d MMM yyyy", { locale: fr })}
          </p>
          <Badge variant="secondary" className="text-base font-bold">
            {period.price_per_day}€/nuit
          </Badge>
        </div>
        <Button
          size="icon"
          variant="ghost"
          onClick={onRemove}
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};
