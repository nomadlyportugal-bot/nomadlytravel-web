
import { Check, Sparkles, Languages, ArrowRight, ShieldCheck, ImageIcon, Loader2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { FormField, FormItem, FormLabel, FormDescription, FormControl } from "@/components/ui/form";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { TranslationsSection } from "@/components/campervans/TranslationsSection";
import { motion } from "framer-motion";
import { UseFormReturn } from "react-hook-form";
import { LivePreview } from "./LivePreview";
import { cn } from "@/lib/utils";
import { Capacitor } from "@capacitor/core";

interface Step4Props {
  form: UseFormReturn<any>;
  isSubmitting: boolean;
  uploadProgress: number;
  photos: any[];
  translations: any[];
  setTranslations: (translations: any[]) => void;
  previewCampervan: any;
}

export const Step4Summary = ({
  form,
  isSubmitting,
  uploadProgress,
  photos,
  translations,
  setTranslations,
  previewCampervan
}: Step4Props) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="grid lg:grid-cols-2 gap-10 items-start">
        {/* PREVIEW SIDE */}
        <div className="space-y-6 order-2 lg:order-1">
          <div className="flex items-center gap-3 px-1">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Aperçu Final de l'Annonce</span>
          </div>
          
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-tr from-primary/5 via-emerald-500/5 to-primary/5 rounded-3xl blur-2xl opacity-50 transition-all duration-1000" />
            <div className="relative transform rotate-1 group-hover:rotate-0 transition-all duration-700">
              <LivePreview campervan={previewCampervan} />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border-2 border-primary/5 shadow-sm flex gap-4 group hover:bg-primary/5 transition-all duration-500">
            <div className="p-3 bg-white rounded-xl shadow-xl shadow-slate-200/50 group-hover:scale-110 transition-all duration-500">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h4 className="font-black text-slate-900 tracking-tight text-base mb-0.5">Dernière vérification</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                Voici comment les voyageurs verront votre van. Une belle photo principale est la clé du succès. 🚐✨
              </p>
            </div>
          </div>

          {/* Photo Gallery Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-slate-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Galerie de contrôle ({photos.length})</span>
              </div>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
              {photos.map((photo, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "aspect-square rounded-lg border-2 overflow-hidden bg-slate-100 relative group/photo",
                    i === 0 ? "border-primary shadow-sm" : "border-slate-200 opacity-60 hover:opacity-100 transition-opacity"
                  )}
                >
                  <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                  {i === 0 && (
                    <div className="absolute top-0 right-0 p-1 bg-primary text-white scale-75 origin-top-right rounded-bl-lg">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              ))}
              {photos.length === 0 && (
                <div className="col-span-full py-8 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center gap-2">
                  <ImageIcon className="w-6 h-6 text-slate-300" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">Aucune photo ajoutée</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* LOGISTICS & FINAL OPTIONS */}
        <div className="space-y-6 order-1 lg:order-2">
          <div className="bg-emerald-500 p-6 rounded-2xl text-white space-y-4 shadow-xl shadow-emerald-100 transform -rotate-1">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black italic font-serif tracking-tight">Prêt à louer !</h2>
              <Check className="w-6 h-6 text-white" />
            </div>
            <p className="text-emerald-50 text-[11px] font-medium leading-relaxed">Félicitations, tout est complet. Choisissez vos options de protection.</p>
          </div>

          <div className="space-y-4">
            <FormField
              control={form.control}
              name="uses_platform_insurance"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between p-5 bg-white rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 hover:border-primary/20 transition-all duration-500">
                  <div className="space-y-1">
                    <FormLabel className="text-base font-black text-slate-900 tracking-tight">Assurance Nomadly</FormLabel>
                    <FormDescription className="text-[10px] font-black uppercase tracking-widest text-primary/60">Propulsé par AXA Assurance</FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="scale-110 transition-all"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {form.watch("uses_platform_insurance") && (
              <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <FormField
                  control={form.control}
                  name="pass_insurance_cost_to_renter"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between p-5 bg-white rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 transition-all">
                      <div className="space-y-1">
                        <FormLabel className="text-base font-black text-slate-900 tracking-tight">Répercuter le coût</FormLabel>
                        <FormDescription className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Le locataire paie l'assurance.</FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          className="scale-110 data-[state=checked]:bg-emerald-500 transition-all"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </motion.div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 flex items-center gap-4">
              <div className="p-3 bg-slate-50 rounded-xl">
                <Calendar className="w-5 h-5 text-slate-400" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Jours Min.</p>
                <p className="text-base font-black text-slate-900">{form.watch('min_days')} jours</p>
              </div>
            </div>
            {form.watch('insurance_price') > 0 && (
              <div className="bg-white p-5 rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 flex items-center gap-4">
                <div className="p-3 bg-emerald-50 rounded-xl">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Assurance</p>
                  <p className="text-base font-black text-slate-900">{form.watch('insurance_price')}€/j</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="w-full h-20 rounded-2xl border-2 border-slate-200 hover:border-primary/20 bg-white shadow-sm flex items-center gap-4 px-6 group transition-all duration-500 hover:shadow-xl hover:shadow-slate-100">
                  <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-primary/5 transition-colors">
                    <Languages className="w-6 h-6 text-slate-400 group-hover:text-primary transition-all duration-300" />
                  </div>
                  <div className="text-left flex-1">
                    <h4 className="font-black text-lg text-slate-900 tracking-tight group-hover:text-primary transition-colors">Boost International</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-0.5 italic">Traduction Automatique</p>
                  </div>
                  <div className="flex -space-x-2">
                    {['GB', 'PT', 'FR'].map(country => (
                      <div key={country} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[8px] font-black text-slate-400 shadow-sm relative z-10 transition-transform group-hover:-translate-y-1">
                        {country}
                      </div>
                    ))}
                  </div>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[400px] sm:w-[580px] overflow-y-auto bg-white/95 backdrop-blur-2xl p-10">
                <SheetHeader className="mb-10">
                  <SheetTitle className="text-3xl font-black italic font-serif text-slate-900 leading-tight">
                    Clientèle <span className="text-primary italic">Internationale</span>
                  </SheetTitle>
                  <SheetDescription className="text-xs font-medium text-slate-500 leading-relaxed max-w-sm">
                    En Algarve, plus de 70% des loueurs sont étrangers. Parlez leur langue native.
                  </SheetDescription>
                </SheetHeader>
                <TranslationsSection
                  translations={translations}
                  onChange={setTranslations}
                  sourceName={form.watch('name')}
                  sourceDescription={form.watch('description')}
                />
              </SheetContent>
            </Sheet>
          </div>

          <div className="p-6 bg-slate-900 rounded-2xl text-white flex items-center justify-between shadow-xl shadow-slate-200 group overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-primary/20 transition-all duration-1000" />
            <div className="relative z-10">
              <h3 className="font-black text-lg tracking-tight italic font-serif">
                {Capacitor.getPlatform() === 'ios' ? "Abonnement App Store" : "Abonnement Nomadly"}
              </h3>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                {Capacitor.getPlatform() === 'ios' ? "Facturé via Apple • Sans engagement" : "Mensuel • Sans engagement"}
              </p>
            </div>
            <div className="flex items-center gap-3 relative z-10">
              <span className="text-2xl font-black italic font-serif text-primary">39€</span>
              <div className="p-2 bg-white/10 rounded-lg">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
