import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { UseFormReturn } from "react-hook-form";
import { ShieldCheck, Info } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface InsuranceSettingsFormProps {
  form: UseFormReturn<any>;
}

const DEPOSIT_METHODS = [
  { id: "cash", label: "Espèces" },
  { id: "check", label: "Chèque" },
  { id: "card_debit", label: "Débité sur carte de crédit" },
  { id: "card_auth", label: "Autorisé par carte de crédit" },
  { id: "debit_card", label: "Carte de débit" },
  { id: "paypal", label: "PayPal" },
  { id: "bank_transfer", label: "Virement bancaire anticipé" },
];

const INCLUSIONS = [
  { id: "liability", label: "Tiers" },
  { id: "collision", label: "Collision" },
  { id: "theft", label: "Vol" },
  { id: "vandalism", label: "Vandalisme" },
  { id: "glass", label: "Bris de glace" },
  { id: "interior", label: "Dégâts à l'intérieur" },
  { id: "assistance", label: "Assistance 24h/24" },
  { id: "extra_driver", label: "Conducteur supplémentaire" },
];

export const InsuranceSettingsForm = ({ form }: InsuranceSettingsFormProps) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          Assurance & Caution
        </h2>
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex gap-3 text-sm text-blue-800">
          <Info className="w-5 h-5 flex-shrink-0" />
          <p>En remplissant ce formulaire de manière détaillée, vous économiserez du temps dans la gestion des demandes de location.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <FormField
            control={form.control}
            name="security_deposit_amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Montant du dépôt de garantie (€)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Généralement 1 000€ à 2 500€.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="security_deposit_methods"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Modes de paiement de la caution</FormLabel>
                <div className="grid grid-cols-1 gap-2 mt-2">
                  {DEPOSIT_METHODS.map((method) => (
                    <FormItem key={method.id} className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value?.includes(method.id)}
                          onCheckedChange={(checked) => {
                            const current = field.value || [];
                            return checked
                              ? field.onChange([...current, method.id])
                              : field.onChange(current.filter((v: string) => v !== method.id));
                          }}
                        />
                      </FormControl>
                      <FormLabel className="font-normal cursor-pointer">
                        {method.label}
                      </FormLabel>
                    </FormItem>
                  ))}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="space-y-6">
          <FormField
            control={form.control}
            name="insurance_deductible"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Montant de la franchise (€)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Montant à la charge du locataire en cas de sinistre.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="insurance_coverage_limit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assuré jusqu'à quel montant ? (€)</FormLabel>
                <FormControl>
                  <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Plafond de couverture de votre police d'assurance.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      <div className="pt-4 border-t">
        <h3 className="font-medium mb-4">Garanties incluses dans votre assurance</h3>
        <FormField
          control={form.control}
          name="insurance_inclusions"
          render={({ field }) => (
            <FormItem>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {INCLUSIONS.map((item) => (
                  <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0 p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                    <FormControl>
                      <Checkbox
                        checked={field.value?.includes(item.id)}
                        onCheckedChange={(checked) => {
                          const current = field.value || [];
                          return checked
                            ? field.onChange([...current, item.id])
                            : field.onChange(current.filter((v: string) => v !== item.id));
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal cursor-pointer flex-grow">
                      {item.label}
                    </FormLabel>
                  </FormItem>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <div className="pt-4 border-t space-y-6">
        <h3 className="font-medium">Conditions relatives aux conducteurs</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="min_driver_age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Âge minimum</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {[18, 21, 23, 25, 28, 30].map(age => (
                      <SelectItem key={age} value={age.toString()}>{age} ans</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="max_driver_age"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Âge maximum</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {[70, 75, 80, 85].map(age => (
                      <SelectItem key={age} value={age.toString()}>{age} ans</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="min_license_years"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ancienneté permis</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {[1, 2, 3, 5, 10].map(yrs => (
                      <SelectItem key={yrs} value={yrs.toString()}>{yrs} an{yrs > 1 ? 's' : ''}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>

      <div className="pt-4 border-t space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-amber-600" />
          <h3 className="font-medium text-amber-900">Réservation Externe (Temporaire)</h3>
        </div>
        <p className="text-sm text-slate-500">
          Si vous ne trouvez pas d'assurance location, vous pouvez utiliser Nomadly comme vitrine et rediriger les clients vers votre fiche Yescapa.
        </p>
        <FormField
          control={form.control}
          name="external_booking_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>URL Yescapa (ou autre)</FormLabel>
              <FormControl>
                <Input {...field} placeholder="https://www.yescapa.fr/louer/..." />
              </FormControl>
              <FormDescription>
                Laissez vide pour utiliser le système de réservation interne de Nomadly.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};
