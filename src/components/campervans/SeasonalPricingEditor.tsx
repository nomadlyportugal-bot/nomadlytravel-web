import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Euro, Plus, X, CalendarDays, Sun, Snowflake, CloudSun, Sparkles, Lightbulb, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { PricingPeriod } from "@/hooks/useCampervanPricing";
import { motion, AnimatePresence } from "framer-motion";

type PeriodData = Omit<PricingPeriod, "id" | "campervan_id">;

interface SeasonalPricingEditorProps {
  basePrice: number;
  periods: PeriodData[];
  onPeriodsChange: (periods: PeriodData[]) => void;
}

interface SeasonPreset {
  key: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  badgeColor: string;
  defaultStartDate: string;
  defaultEndDate: string;
  priceMultiplier: number;
}

const currentYear = new Date().getFullYear();

const SEASON_PRESETS: SeasonPreset[] = [
  {
    key: "high",
    label: "Haute saison",
    icon: <Sun className="w-5 h-5" />,
    color: "text-rose-600",
    bgColor: "bg-rose-50/50",
    borderColor: "border-rose-100",
    badgeColor: "bg-rose-100/50 text-rose-700",
    defaultStartDate: `${currentYear}-06-01`,
    defaultEndDate: `${currentYear}-09-30`,
    priceMultiplier: 1.25,
  },
  {
    key: "mid",
    label: "Moyenne saison",
    icon: <CloudSun className="w-5 h-5" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50/50",
    borderColor: "border-amber-100",
    badgeColor: "bg-amber-100/50 text-amber-700",
    defaultStartDate: `${currentYear}-04-01`,
    defaultEndDate: `${currentYear}-05-31`,
    priceMultiplier: 1.0,
  },
  {
    key: "low",
    label: "Basse saison",
    icon: <Snowflake className="w-5 h-5" />,
    color: "text-sky-600",
    bgColor: "bg-sky-50/50",
    borderColor: "border-sky-100",
    badgeColor: "bg-sky-100/50 text-sky-700",
    defaultStartDate: `${currentYear}-11-01`,
    defaultEndDate: `${currentYear + 1}-03-31`,
    priceMultiplier: 0.85,
  },
];

const formatDateFr = (dateStr: string) => {
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  } catch {
    return dateStr;
  }
};

export const SeasonalPricingEditor = ({
  basePrice,
  periods,
  onPeriodsChange,
}: SeasonalPricingEditorProps) => {
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [expandedSeason, setExpandedSeason] = useState<string | null>(null);

  // Check which season presets are already added
  const isSeasonAdded = useCallback(
    (presetKey: string) => {
      const preset = SEASON_PRESETS.find((p) => p.key === presetKey);
      if (!preset) return false;
      return periods.some((p) => p.period_name === preset.label);
    },
    [periods]
  );

  const getSeasonPeriod = useCallback(
    (presetKey: string) => {
      const preset = SEASON_PRESETS.find((p) => p.key === presetKey);
      if (!preset) return null;
      return periods.find((p) => p.period_name === preset.label) || null;
    },
    [periods]
  );

  const addSeason = (preset: SeasonPreset) => {
    const suggestedPrice = Math.round(basePrice * preset.priceMultiplier);
    const newPeriod: PeriodData = {
      period_name: preset.label,
      start_date: preset.defaultStartDate,
      end_date: preset.defaultEndDate,
      price_per_day: suggestedPrice > 0 ? suggestedPrice : basePrice,
    };
    onPeriodsChange([...periods, newPeriod]);
    setExpandedSeason(preset.label);
  };

  const removeSeason = (periodName: string) => {
    onPeriodsChange(periods.filter((p) => p.period_name !== periodName));
    if (expandedSeason === periodName) setExpandedSeason(null);
  };

  const updatePeriod = (
    periodName: string,
    field: keyof PeriodData,
    value: string | number
  ) => {
    onPeriodsChange(
      periods.map((p) =>
        p.period_name === periodName ? { ...p, [field]: value } : p
      )
    );
  };

  // Separate preset seasons from custom periods
  const presetNames = SEASON_PRESETS.map((p) => p.label);
  const customPeriods = periods.filter(
    (p) => !presetNames.includes(p.period_name)
  );

  return (
    <div className="space-y-10">
      {/* 💡 Tip Section */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-slate-900 tracking-tight">
          Crie aqui as <span className="text-primary italic">tarifas e períodos</span>
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed max-w-lg">
          Configure as tarifas para as diferentes épocas do ano para otimizar a rentabilidade do seu veículo.
        </p>

        <Card className="p-4 bg-amber-50/50 border-amber-100 flex items-start gap-4">
            <div className="p-2 bg-amber-100 rounded-xl">
                <Lightbulb className="w-5 h-5 text-amber-600" />
            </div>
            <div className="space-y-1">
                <p className="text-sm font-bold text-amber-900">Conseil : Variance de 10%</p>
                <p className="text-xs text-amber-700 leading-relaxed">
                    Recomendamos uma variação de 10% entre as épocas. Por exemplo : {Math.round(basePrice * 0.9)}€ em época baixa, {basePrice}€ em média e {Math.round(basePrice * 1.1)}€ em época alta.
                </p>
            </div>
        </Card>
      </div>

      <div className="space-y-4">
        {/* --- Standard Base Rate --- */}
        <Card className="overflow-hidden border border-slate-100 bg-white shadow-sm rounded-2xl">
          <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
            <div className="flex items-center gap-4 min-w-[200px]">
                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <Euro className="w-5 h-5" />
                </div>
                <div>
                    <h4 className="font-bold text-slate-900">Tarifa padrão</h4>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest">Base de referência</p>
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 flex-1">
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Prix annoncé</p>
                    <p className="text-lg font-black text-slate-900">{basePrice},00 €</p>
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Tarifa locatário*</p>
                    <p className="text-lg font-black text-slate-900">{basePrice},00 €</p>
                </div>
                <div className="hidden lg:block">
                    <p className="text-[10px] font-bold text-primary uppercase tracking-widest mb-1">A sua remuneração</p>
                    <p className="text-lg font-black text-primary">{basePrice},00 €</p>
                </div>
            </div>
            
            <Badge variant="outline" className="bg-green-50 text-green-600 border-green-100 font-bold px-3 py-1">
                <CheckCircle2 className="w-3 h-3 mr-1.5" />
                Défini
            </Badge>
          </div>
        </Card>
        
        {/* --- Dynamic Season Presets --- */}
        {SEASON_PRESETS.map((preset) => {
          const added = isSeasonAdded(preset.key);
          const period = getSeasonPeriod(preset.key);
          const isExpanded = expandedSeason === preset.label;

          return (
            <Card
              key={preset.key}
              className={cn(
                "overflow-hidden border transition-all duration-500 rounded-2xl",
                added ? `${preset.borderColor} ${preset.bgColor} shadow-md` : "border-slate-100 bg-white opacity-80"
              )}
            >
              <div className="p-4 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-8">
                <div className="flex items-center gap-4 min-w-[200px]">
                    <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500",
                        added ? preset.badgeColor : "bg-slate-100 text-slate-400"
                    )}>
                        {preset.icon}
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900">{preset.label}</h4>
                        {added && period && (
                           <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                                {formatDateFr(period.start_date)} au {formatDateFr(period.end_date)}
                           </p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 flex-1">
                    <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Tarifa locatário*</p>
                        <p className={cn("text-lg font-black transition-colors", added ? "text-slate-900" : "text-slate-300")}>
                            {added ? period?.price_per_day : Math.round(basePrice * preset.priceMultiplier)},00 €
                        </p>
                    </div>
                    <div className="hidden lg:block">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">A sua remuneração</p>
                        <p className={cn("text-lg font-black transition-colors", added ? "text-primary" : "text-slate-300")}>
                            {added ? period?.price_per_day : Math.round(basePrice * preset.priceMultiplier)},00 €
                        </p>
                    </div>
                    <div className="flex items-center justify-end">
                       {added ? (
                            <div className="flex items-center gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setExpandedSeason(isExpanded ? null : preset.label)}
                                    className="h-8 w-8 p-0 text-slate-400"
                                >
                                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => removeSeason(preset.label)}
                                    className="h-8 px-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 font-bold"
                                >
                                    Désactiver
                                </Button>
                            </div>
                       ) : (
                           <Button
                               type="button"
                               variant="outline"
                               size="sm"
                               onClick={() => addSeason(preset)}
                               className="h-9 px-6 rounded-xl border-slate-200 hover:border-slate-900 font-bold text-[10px] uppercase tracking-widest"
                           >
                               <Plus className="w-3.5 h-3.5 mr-2" />
                               Activer
                           </Button>
                       )}
                    </div>
                </div>
              </div>

              {/* Expanded Edit Form */}
              <AnimatePresence>
                {isExpanded && added && period && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden bg-white/50 border-t border-slate-100"
                  >
                    <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Date de début</Label>
                            <Input
                                type="date"
                                value={period.start_date}
                                onChange={(e) => updatePeriod(preset.label, "start_date", e.target.value)}
                                className="h-11 rounded-xl border-slate-200"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Date de fin</Label>
                            <Input
                                type="date"
                                value={period.end_date}
                                onChange={(e) => updatePeriod(preset.label, "end_date", e.target.value)}
                                className="h-11 rounded-xl border-slate-200"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Tarif par jour (€)</Label>
                            <div className="relative">
                                <Euro className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    type="number"
                                    value={period.price_per_day}
                                    onChange={(e) => updatePeriod(preset.label, "price_per_day", Number(e.target.value))}
                                    className="h-11 pl-10 rounded-xl border-slate-200 font-bold text-lg"
                                />
                            </div>
                        </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          );
        })}
      </div>

      <div className="pt-6 border-t border-slate-100">
        <p className="text-[10px] text-slate-400 italic">
            * A tarifa do locatário inclui taxas de serviço e seguros Nomadly. 
            Como proprietário, você recebe 100% da sua tarifa (0% de comissão).
        </p>
      </div>
    </div>
  );
};
