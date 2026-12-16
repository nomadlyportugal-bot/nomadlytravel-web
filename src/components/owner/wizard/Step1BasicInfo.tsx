
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, ExternalLink } from "lucide-react";
import { UseFormReturn } from "react-hook-form";
import { motion } from "framer-motion";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Step1Props {
  form: UseFormReturn<any>;
  lookupPlate: (plate: string) => Promise<any>;
  isPlateLoading: boolean;
}

export const Step1BasicInfo = ({ form, lookupPlate, isPlateLoading }: Step1Props) => {
  const { toast } = useToast();

  const handlePlateLookup = async () => {
    const plate = form.getValues('license_plate');
    if (plate) {
      try {
        const info = await lookupPlate(plate);
        if (info) {
          form.setValue('brand', info.brand);
          form.setValue('model', info.model);
          form.setValue('year', info.year);

          if (!form.getValues('name')) {
            form.setValue('name', `${info.brand} ${info.model}`);
          }

          if (!form.getValues('description')) {
            const specs = [
              info.fuel_type ? `${info.fuel_type}` : '',
              info.power ? `${info.power}` : '',
              info.transmission ? `${info.transmission}` : ''
            ].filter(Boolean).join(' • ');
            if (specs) form.setValue('description', `Magnifique ${info.brand} ${info.model}. Caractéristiques : ${specs}.`);
          }
          
          toast({
            title: "Véhicule Identifié !",
            description: `${info.brand} ${info.model} trouvé avec succès.`,
          });
        } else {
          toast({
            duration: 6000,
            variant: "default",
            title: "Identification manuelle",
            description: "Nous n'avons pas pu identifier ce véhicule. Vous pouvez le faire manuellement sur Oscaro.",
            action: (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(`https://www.oscaro.com/?plate-number=${plate}`, '_blank')}
              >
                Chercher sur Oscaro
                <ExternalLink className="w-3 h-3 ml-1" />
              </Button>
            ),
          });
        }
      } catch (e) {
        console.error("Plate lookup error:", e);
      }
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-6"
    >
      <div className="bg-white border-2 border-slate-300 rounded-3xl p-6 flex items-start gap-4 relative overflow-hidden group shadow-2xl shadow-slate-900/10">
        <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-primary/10 transition-all duration-700" />
        <div className="p-3 bg-primary/10 rounded-xl relative z-10">
          <Sparkles className="w-6 h-6 text-primary shadow-sm" />
        </div>
        <div className="relative z-10">
          <h3 className="text-lg font-black text-slate-900 mb-1 leading-tight tracking-tight">Démarrage Express</h3>
          <p className="text-slate-500 text-[11px] leading-relaxed max-w-sm font-medium">
            Entrez votre plaque d'immatriculation et nous chargerons les détails techniques. 
            <span className="block mt-0.5 font-black text-primary italic uppercase tracking-widest text-[9px]">Zéro saisie manuelle.</span>
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 items-end">
        <FormField
          control={form.control}
          name="license_plate"
          render={({ field }) => (
            <FormItem className="relative">
              <FormLabel className="flex items-center gap-2 mb-2 text-slate-900 font-black text-xs uppercase tracking-widest">
                Plaque d'immatriculation *
              </FormLabel>
              <FormControl>
                <div className="relative group">
                  <Input
                    placeholder="AA-123-BB"
                    {...field}
                    className="h-14 uppercase font-mono text-xl tracking-[0.2em] border-2 border-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all pr-14 rounded-xl bg-slate-50/10 shadow-sm"
                  />
                  <div className="absolute right-2 top-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 text-primary hover:bg-primary/10 transition-all rounded-lg"
                      onClick={handlePlateLookup}
                      disabled={isPlateLoading || !field.value}
                    >
                      {isPlateLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    </Button>
                  </div>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="mb-2 text-slate-900 font-black text-xs uppercase tracking-widest">Nom de l'annonce *</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Mon Super Van" {...field} className="h-14 rounded-xl border-2 border-slate-300 focus:border-primary bg-slate-50/10 shadow-sm font-semibold" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-6 rounded-2xl border-2 border-slate-100 shadow-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-primary/5 opacity-50" />
        <FormField
          control={form.control}
          name="brand"
          render={({ field }) => (
            <FormItem className="relative z-10">
              <FormLabel className="text-slate-900 text-[9px] font-black uppercase tracking-[0.2em] mb-2">Marque</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Fiat" {...field} className="bg-slate-50/50 h-11 rounded-lg border-slate-200 shadow-sm font-semibold focus:bg-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="model"
          render={({ field }) => (
            <FormItem className="relative z-10">
              <FormLabel className="text-slate-900 text-[9px] font-black uppercase tracking-[0.2em] mb-2">Modèle</FormLabel>
              <FormControl>
                <Input placeholder="Ex: Ducato" {...field} className="bg-slate-50/50 h-11 rounded-lg border-slate-200 shadow-sm font-semibold focus:bg-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="year"
          render={({ field }) => (
            <FormItem className="relative z-10">
              <FormLabel className="text-slate-900 text-[9px] font-black uppercase tracking-[0.2em] mb-2">Année</FormLabel>
              <FormControl>
                <Input type="number" {...field} className="bg-slate-50/50 h-11 rounded-lg border-slate-200 shadow-sm font-semibold focus:bg-white" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="flex items-center justify-between p-6 bg-white rounded-2xl border-2 border-emerald-100 shadow-sm group hover:border-emerald-200 transition-all duration-500">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h4 className="font-black text-slate-900 tracking-tight text-base">Véhicule Électrique</h4>
            <Badge className="bg-emerald-500 hover:bg-emerald-600 text-[9px] font-extrabold px-2.5 py-0.5 border-none shadow-sm uppercase tracking-widest">Éco-Expert</Badge>
          </div>
          <p className="text-xs text-slate-500 max-w-sm">Activez le badge éco-responsable pour attirer plus de voyageurs.</p>
        </div>
        <FormField
          control={form.control}
          name="is_electric"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="scale-110 data-[state=checked]:bg-emerald-500"
                />
              </FormControl>
            </FormItem>
          )}
        />
      </div>
    </motion.div>
  );
};
