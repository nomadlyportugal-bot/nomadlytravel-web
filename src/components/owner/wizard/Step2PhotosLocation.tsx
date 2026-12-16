
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import { Scan, Home, Smartphone, ArrowRight, Map as MapIcon, Package, Check, ImageIcon } from "lucide-react";
import { Capacitor } from "@capacitor/core";
import LocationSearch from "@/components/LocationSearch";
import DraggableLocationMap from "@/components/campervans/DraggableLocationMap";
import { motion } from "framer-motion";
import { UseFormReturn } from "react-hook-form";

interface Step2Props {
  form: UseFormReturn<any>;
  photos: any[];
  setPhotos: (photos: any[]) => void;
  handleStartScan: () => void;
  handleStartInteriorScan: () => void;
}

export const Step2PhotosLocation = ({ 
  form, 
  photos, 
  setPhotos, 
  handleStartScan, 
  handleStartInteriorScan 
}: Step2Props) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 15 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -15 }}
      className="space-y-8"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <ImageIcon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-black text-xl text-slate-900 tracking-tight text-center sm:text-left">Photos & Scanner 3D</h3>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-300 shadow-2xl shadow-slate-900/10 hover:border-primary/20 transition-all group relative overflow-hidden">
          <PhotoUploader
            photos={photos}
            onPhotosChange={setPhotos}
            maxPhotos={15}
          />
        </div>

        {Capacitor.isNativePlatform() ? (
          <div className="grid grid-cols-2 gap-4 mt-6">
            <Button
              type="button"
              onClick={handleStartScan}
              variant="outline"
              className="h-28 rounded-2xl border-2 border-primary/40 hover:border-primary/60 bg-primary/5 group transition-all flex flex-col items-center justify-center gap-2 shadow-sm"
            >
              <div className="p-2 bg-primary/10 rounded-xl group-hover:scale-110 transition-all duration-300">
                <Scan className="w-6 h-6 text-primary" />
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-slate-900">Scan Extérieur</div>
                <div className="text-[9px] text-primary font-black uppercase tracking-[0.2em] mt-0.5">3D Photoréaliste</div>
                <div className="text-[8px] text-amber-600 font-bold mt-0.5">iPhone 12 Pro+</div>
              </div>
            </Button>

            <Button
              type="button"
              onClick={handleStartInteriorScan}
              variant="outline"
              className="h-28 rounded-2xl border-2 border-emerald-500/40 hover:border-emerald-500/60 bg-emerald-500/5 group transition-all flex flex-col items-center justify-center gap-2 shadow-sm"
            >
              <div className="p-2 bg-emerald-500/10 rounded-xl group-hover:scale-110 transition-all duration-300">
                <Home className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="text-center">
                <div className="text-sm font-black text-slate-900">Scan Intérieur</div>
                <div className="text-[9px] text-emerald-600 font-black uppercase tracking-[0.2em] mt-0.5">Visite 360°</div>
                <div className="text-[8px] text-amber-600 font-bold mt-0.5">iPhone 12 Pro+</div>
              </div>
            </Button>
          </div>
        ) : (
          <div className="mt-6 p-8 rounded-2xl border-2 border-dashed border-slate-300 bg-white flex flex-col items-center text-center gap-4 relative overflow-hidden group">
            <div className="p-4 bg-slate-50 rounded-2xl relative z-10">
              <Smartphone className="w-8 h-8 text-slate-400" />
            </div>
            <div className="space-y-1 relative z-10">
              <h4 className="font-black text-lg text-slate-900 tracking-tight">Scanner votre véhicule en 3D</h4>
              <p className="text-[11px] text-slate-500 max-w-xs mx-auto leading-relaxed italic">
                La capture LiDAR est disponible sur <span className="font-bold text-amber-600 not-italic">iPhone 12 Pro ou plus récent</span> avec iOS 17 minimum.
              </p>
            </div>
            <Button 
              type="button"
              variant="outline" 
              className="rounded-xl gap-2 border-2 border-primary/20 hover:border-primary/50 text-primary font-black px-6 h-10 shadow-sm relative z-10 text-xs"
              onClick={() => window.open('https://apps.apple.com/app/nomadly', '_blank')}
            >
              L'App iOS 
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

        {form.watch('virtual_tour_url') && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 p-5 bg-emerald-500 rounded-2xl text-white flex items-center gap-4 shadow-lg shadow-emerald-100"
          >
            <Check className="w-5 h-5 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-base font-black tracking-tight">Modèle 3D prêt !</p>
              <p className="text-emerald-100 text-[10px] font-medium">Votre visite virtuelle unique a été rattachée.</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-white hover:bg-white/10 rounded-lg text-xs"
              onClick={() => form.setValue('virtual_tour_url', '')}
            >
              Retirer
            </Button>
          </motion.div>
        )}
      </div>

      <div className="space-y-6 pt-6 border-t-2 border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-xl">
            <MapIcon className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-black text-xl text-slate-900 tracking-tight">Localisation</h3>
        </div>
        
        <div className="space-y-4">
          <LocationSearch
            value={form.watch("location_city") || ""}
            onChange={(val, result) => {
              form.setValue("location_city", val);
              if (result) {
                const country = result.address?.country || '';
                if (country) form.setValue("location_country", country);
                if (result.lat && result.lon) {
                  form.setValue("latitude", parseFloat(result.lat));
                  form.setValue("longitude", parseFloat(result.lon));
                }
              }
            }}
          />

          <div className="overflow-hidden rounded-2xl border-4 border-white shadow-xl shadow-slate-200 ring-1 ring-slate-100">
            <DraggableLocationMap
              lat={form.watch("latitude") || 39.3999}
              lng={form.watch("longitude") || -8.2245}
              onLocationChange={(lat, lng) => {
                form.setValue("latitude", lat);
                form.setValue("longitude", lng);
              }}
              className="h-[300px] transition-all duration-700"
            />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 pt-6 border-t-2 border-slate-100 items-start">
        <FormField
          control={form.control}
          name="capacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2 mb-2 text-slate-900 font-black text-xs uppercase tracking-widest">
                Capacité *
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input type="number" min="1" max="10" {...field} className="h-12 rounded-xl pl-10 border-2 border-slate-200 focus:border-primary bg-white shadow-sm font-bold" />
                  <Package className="absolute left-3.5 top-3.5 h-5 w-5 text-slate-300" />
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="md:col-span-2">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="mb-2 text-slate-900 font-black text-xs uppercase tracking-widest">A propos du véhicule *</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Parlez-nous de votre compagnon de route..."
                    className="min-h-[100px] py-3 px-4 resize-none rounded-xl border-2 border-slate-200 focus:border-primary bg-white shadow-sm text-slate-600 leading-relaxed text-sm font-medium"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
    </motion.div>
  );
};
