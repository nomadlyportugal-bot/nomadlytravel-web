import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface OptionCardProps {
  name: string;
  icon: string;
  isPaid: boolean;
  price: number;
  pricingType?: "per_day" | "per_rental";
  onRemove: () => void;
}

export const OptionCard = ({ name, icon, isPaid, price, pricingType = "per_day", onRemove }: OptionCardProps) => {
  return (
    <div className="group relative flex items-center p-4 bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all duration-300">
      <div className="w-12 h-12 bg-primary/5 rounded-xl flex items-center justify-center text-2xl">
        {icon}
      </div>
      <div className="flex-1 ml-4 pr-10">
        <h4 className="font-bold text-slate-900 leading-tight">{name}</h4>
        <div className="mt-1">
          {isPaid ? (
            <span className="text-sm font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              {price}€ / {pricingType === "per_rental" ? "location" : "jour"}
            </span>
          ) : (
            <span className="text-xs font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100 uppercase tracking-wider">
              Inclus
            </span>
          )}
        </div>
      </div>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        onClick={onRemove}
        className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-colors opacity-0 group-hover:opacity-100 rounded-full"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  );
};
