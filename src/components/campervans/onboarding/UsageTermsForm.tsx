import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Gavel, MapPin, Milestone, AlertTriangle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface UsageTermsFormProps {
  form: UseFormReturn<any>;
}

export const UsageTermsForm = ({ form }: UsageTermsFormProps) => {
  const mileagePolicy = form.watch("mileage_policy");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Gavel className="w-5 h-5 text-primary" />
          Conditions d'Utilisation
        </h2>
        <p className="text-muted-foreground text-sm">
          Définissez les règles de base pour vos clients. Vous pourrez inclure d'autres critères ultérieurement.
        </p>
      </div>

      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Milestone className="w-4 h-4 text-primary" />
            Kilométrage
          </div>
          
          <FormField
            control={form.control}
            name="mileage_policy"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="grid grid-cols-1 gap-3"
                  >
                    {[
                      { id: "limited", label: "Limité", desc: "Un forfait journalier s'applique." },
                      { id: "unlimited_after_x_days", label: "LImité, sauf si > X jours", desc: "Illimité à partir d'une certaine durée." },
                      { id: "unlimited", label: "Illimité", desc: "Aucune limite de distance." },
                    ].map((opt) => (
                      <FormItem key={opt.id}>
                        <FormControl>
                          <RadioGroupItem value={opt.id} className="sr-only" />
                        </FormControl>
                        <label
                          className={`flex items-center justify-between p-4 border rounded-xl cursor-pointer transition-all ${
                            field.value === opt.id 
                              ? "border-primary bg-primary/5 ring-1 ring-primary/20" 
                              : "border-muted hover:border-primary/30"
                          }`}
                        >
                          <div className="flex flex-col">
                            <span className="font-medium">{opt.label}</span>
                            <span className="text-xs text-muted-foreground">{opt.desc}</span>
                          </div>
                          {field.value === opt.id && <CheckCircle className="w-5 h-5 text-primary" />}
                        </label>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {mileagePolicy === "unlimited_after_x_days" && (
            <div className="p-4 border rounded-xl bg-primary/5 animate-in zoom-in-95 duration-200">
              <FormField
                control={form.control}
                name="mileage_unlimited_after_days"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Illimité à partir de combien de jours ?</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-3">
                        <Input type="number" className="w-24" {...field} />
                        <span className="text-sm">jours</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          {(mileagePolicy === "limited" || mileagePolicy === "unlimited_after_x_days") && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-xl bg-muted/30">
              <FormField
                control={form.control}
                name="mileage_included_daily"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kilomètres inclus par jour</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-3">
                        <Input type="number" {...field} />
                        <span className="text-sm text-muted-foreground">km</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="mileage_extra_cost"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Coût du km supplémentaire</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-3">
                        <Input type="number" step="0.01" {...field} />
                        <span className="text-sm text-muted-foreground">€/km</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}
        </div>

        <div className="pt-6 border-t space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="w-4 h-4 text-primary" />
            Restrictions de voyage
          </div>
          <FormField
            control={form.control}
            name="travel_restrictions"
            render={({ field }) => (
              <FormItem>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner les restrictions" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="europe_only">Europe autorisée, autre sur demande. Pas de zones de guerre.</SelectItem>
                    <SelectItem value="portugal_only">Portugal uniquement</SelectItem>
                    <SelectItem value="iberian_peninsula">Péninsule Ibérique uniquement</SelectItem>
                    <SelectItem value="on_request">Tous les voyages sur demande préalable</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="pt-6 border-t space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="w-4 h-4 text-primary" />
              Politique d'annulation
            </div>
            <Badge variant="secondary">Standard Nomadly</Badge>
          </div>
          
          <div className="p-4 border rounded-xl bg-orange-50/50 space-y-3 text-sm">
            <div className="flex justify-between items-center text-orange-900">
              <span>Si annulé plus de 30 jours avant</span>
              <span className="font-bold">30% de frais</span>
            </div>
            <div className="flex justify-between items-center text-orange-800">
              <span>Si annulé entre 29 et 15 jours avant</span>
              <span className="font-bold">50% de frais</span>
            </div>
            <div className="flex justify-between items-center text-orange-700">
              <span>Si annulé moins de 15 jours avant</span>
              <span className="font-bold">75% de frais</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground italic">
            Cette politique permet de garantir des revenus minimums en cas d'annulation tardive tout en offrant une certaine flexibilité.
          </p>
        </div>
      </div>
    </div>
  );
};

const CheckCircle = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);
