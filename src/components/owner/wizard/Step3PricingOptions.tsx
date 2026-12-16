
import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Euro, ArrowRight, Calendar, Sparkles, ShieldCheck } from "lucide-react";
import { OptionSelector } from "@/components/campervans/OptionSelector";
import { PricingPeriodCard } from "@/components/campervans/PricingPeriodCard";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { motion } from "framer-motion";
import { UseFormReturn } from "react-hook-form";

interface Step3Props {
  form: UseFormReturn<any>;
  selectedOptions: any[];
  setSelectedOptions: (options: any[]) => void;
  pricingPeriods: any[];
  setPeriodDialogOpen: (open: boolean) => void;
  handleRemovePeriod: (index: number) => void;
}

export const Step3PricingOptions = ({
  form,
  selectedOptions,
  setSelectedOptions,
  pricingPeriods,
  setPeriodDialogOpen,
  handleRemovePeriod
}: Step3Props) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.99 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.01 }}
      className="space-y-8"
    >
      <div className="grid lg:grid-cols-5 gap-8">
        {/* LEFT: PRICING */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 space-y-6 group transition-all duration-500">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-900 tracking-tight italic font-serif">Tarification Hebdomadaire</h3>
              <p className="text-[11px] text-slate-400 font-medium leading-relaxed uppercase tracking-wider">Fixez votre prix de base journalier.</p>
            </div>

            <FormField
              control={form.control}
              name="price_per_day"
              render={({ field }) => (
                <FormItem className="space-y-4">
                  <FormControl>
                    <div className="relative flex flex-col items-center">
                      <div className="flex items-center justify-center bg-slate-50 w-full py-6 rounded-xl border-2 border-slate-200 group-focus-within:border-primary/50 transition-all">
                        <span className="text-3xl font-black text-slate-300 mr-2">€</span>
                        <input
                          type="number"
                          min="10"
                          className="bg-transparent text-5xl font-black text-slate-900 focus:outline-none w-28 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none tracking-tighter"
                          {...field}
                        />
                        <div className="flex flex-col ml-2 self-end mb-1">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">/ jour</span>
                        </div>
                      </div>
                    </div>
                  </FormControl>
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 p-3 bg-emerald-500 rounded-xl text-white text-[10px] font-extrabold shadow-md shadow-emerald-100 uppercase tracking-wider"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    Conseil : ~65€/jour en Algarve
                  </motion.div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4 pt-6 border-t-2 border-slate-200">
              <div className="flex items-center justify-between">
                <h4 className="font-black text-slate-800 tracking-tight text-sm">Logistique & Protection</h4>
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="min_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">Jours Min. *</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type="number" min="1" max="30" {...field} className="h-10 rounded-xl pl-9 border-2 border-slate-300 focus:border-primary bg-slate-50/50 shadow-sm font-bold text-xs" />
                          <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="insurance_price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5 block">Assurance / Jour</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input type="number" min="0" {...field} className="h-10 rounded-xl pl-9 border-2 border-slate-300 focus:border-primary bg-slate-50/50 shadow-sm font-bold text-xs" />
                          <Euro className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="is_for_sale"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-xl border-2 border-slate-300 p-4 bg-slate-50/10 hover:bg-white hover:border-primary/20 transition-all duration-300 cursor-pointer">
                    <div className="space-y-0.5">
                      <FormLabel className="font-black text-slate-900 cursor-pointer text-sm tracking-tight">Vendre mon véhicule</FormLabel>
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Affichez une offre d'achat.</p>
                    </div>
                    <FormControl>
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange} 
                        className="h-6 w-6 rounded-lg border-slate-200 data-[state=checked]:bg-primary data-[state=checked]:border-primary" 
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {form.watch("is_for_sale") && (
                <FormField
                  control={form.control}
                  name="sale_price"
                  render={({ field }) => (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="overflow-hidden"
                    >
                      <div className="relative mt-2">
                        <Input 
                          type="number" 
                          placeholder="Ex: 45 000€" 
                          {...field} 
                          className="h-12 rounded-xl pl-10 border-2 border-slate-200 focus:border-primary bg-white shadow-sm font-bold" 
                        />
                        <Euro className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-200" />
                      </div>
                      <FormMessage />
                    </motion.div>
                  )}
                />
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: OPTIONS */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl p-6 border-2 border-slate-300 shadow-2xl shadow-slate-900/10 relative overflow-hidden group">
            <OptionSelector
              selectedOptions={selectedOptions}
              onOptionsChange={setSelectedOptions}
            />
          </div>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" className="w-full h-20 rounded-2xl border-2 border-dashed border-slate-200 hover:border-primary/30 bg-white group transition-all duration-500 hover:shadow-xl hover:shadow-primary/5 px-6">
                <div className="p-3 bg-primary/5 rounded-xl group-hover:bg-primary/10 transition-colors">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div className="text-left ml-4 flex-1">
                  <div className="text-lg font-black text-slate-900 tracking-tight">Tarifs Saisonniers</div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-[.2em] font-black mt-0.5">
                    {pricingPeriods.length > 0 ? `${pricingPeriods.length} périodes personnalisées` : 'Activez le Boost Haute Saison'}
                  </div>
                </div>
                <div className="p-2 bg-slate-100/50 rounded-full group-hover:translate-x-1 transition-all">
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary" />
                </div>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[400px] sm:w-[500px] overflow-y-auto border-l-0 shadow-2xl bg-white/95 backdrop-blur-2xl p-10">
              <SheetHeader className="mb-10">
                <SheetTitle className="text-3xl font-black italic font-serif tracking-tighter text-slate-900 leading-tight">
                  Maîtrisez votre <span className="text-primary italic">Saisonnalité</span>
                </SheetTitle>
                <SheetDescription className="text-xs font-medium text-slate-500 leading-relaxed max-w-sm">
                  Le marché du Portugal varie énormément. Un prix ajusté garantit un calendrier plein toute l'année.
                </SheetDescription>
              </SheetHeader>

              <div className="space-y-8">
                <Button 
                  onClick={() => setPeriodDialogOpen(true)} 
                  className="w-full h-14 rounded-2xl font-black text-lg bg-slate-900 hover:bg-primary transition-all duration-500 shadow-lg"
                >
                  Ajouter une période
                </Button>

                <div className="space-y-4 font-sans">
                  {pricingPeriods.map((period, index) => (
                    <PricingPeriodCard
                      key={index}
                      period={period as any}
                      onRemove={() => handleRemovePeriod(index)}
                    />
                  ))}
                </div>
                
                {pricingPeriods.length === 0 && (
                  <div className="flex flex-col items-center justify-center p-10 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-100">
                    <Sparkles className="w-8 h-8 text-slate-200 mb-3" />
                    <p className="text-slate-400 text-xs font-medium italic">Aucune période définie.</p>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </motion.div>
  );
};
