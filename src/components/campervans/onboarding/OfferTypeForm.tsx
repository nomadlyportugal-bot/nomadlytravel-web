import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { UseFormReturn } from "react-hook-form";
import { Zap, Clock, CheckCircle2 } from "lucide-react";

interface OfferTypeFormProps {
  form: UseFormReturn<any>;
}

export const OfferTypeForm = ({ form }: OfferTypeFormProps) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-500" />
          Type de réservation
        </h2>
        <p className="text-muted-foreground text-sm">
          Par défaut, tous vos articles sont éligibles aux demandes de location, mais vous pouvez activer la réservation instantanée.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-4 p-6 border rounded-xl bg-muted/30">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 text-blue-600">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex-grow space-y-1">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Demande simple</p>
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-sm text-muted-foreground">
              Les clients doivent d'abord vous envoyer une demande. Vous avez la possibilité d'accepter ou de refuser chaque réservation manuellement.
            </p>
            <p className="text-xs font-medium text-green-600 mt-2">Toujours actif</p>
          </div>
        </div>

        <FormField
          control={form.control}
          name="instant_booking_enabled"
          render={({ field }) => (
            <FormItem className="flex items-start gap-4 p-6 border rounded-xl transition-all cursor-pointer hover:border-primary/50 relative overflow-hidden group">
              {field.value && <div className="absolute top-0 left-0 w-1 h-full bg-primary" />}
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0 text-yellow-600 group-hover:scale-110 transition-transform">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <div className="flex-grow space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-semibold">Réservation instantanée</p>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </div>
                <p className="text-sm text-muted-foreground">
                  Les clients peuvent réserver instantanément sans que vous ayez besoin d'examiner chaque demande. Augmente votre taux de conversion.
                </p>
              </div>
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};
