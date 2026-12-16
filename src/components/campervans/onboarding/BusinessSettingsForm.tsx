import { FormField, FormItem, FormLabel, FormControl, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { UseFormReturn } from "react-hook-form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Building2, User } from "lucide-react";

interface BusinessSettingsFormProps {
  form: UseFormReturn<any>;
}

export const BusinessSettingsForm = ({ form }: BusinessSettingsFormProps) => {
  const businessType = form.watch("business_type");

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="space-y-4">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          Détails de l'entreprise
        </h2>
        <p className="text-muted-foreground text-sm">
          Ces informations sont nécessaires pour établir le contrat et gérer les paiements.
        </p>
      </div>

      <FormField
        control={form.control}
        name="business_type"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel>Type d'entreprise</FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                defaultValue={field.value}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <FormItem>
                  <FormControl>
                    <RadioGroupItem value="individual" className="sr-only" />
                  </FormControl>
                  <label
                    htmlFor="individual"
                    className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      field.value === "individual" 
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
                        : "border-muted hover:border-primary/50"
                    }`}
                    onClick={() => field.onChange("individual")}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${field.value === "individual" ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                        <User className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">Particulier</p>
                        <p className="text-xs text-muted-foreground">Location entre particuliers</p>
                      </div>
                    </div>
                    {field.value === "individual" && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </label>
                </FormItem>

                <FormItem>
                  <FormControl>
                    <RadioGroupItem value="professional" className="sr-only" />
                  </FormControl>
                  <label
                    htmlFor="professional"
                    className={`flex items-center justify-between p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      field.value === "professional" 
                        ? "border-primary bg-primary/5 ring-2 ring-primary/20" 
                        : "border-muted hover:border-primary/50"
                    }`}
                    onClick={() => field.onChange("professional")}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${field.value === "professional" ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium">Professionnel</p>
                        <p className="text-xs text-muted-foreground">Société de location / Flotte</p>
                      </div>
                    </div>
                    {field.value === "professional" && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </label>
                </FormItem>
              </RadioGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FormField
          control={form.control}
          name="owner_full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Directeur général / Représentant</FormLabel>
              <FormControl>
                <Input placeholder="Prénom Nom" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="company_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{businessType === 'professional' ? 'Nom de l\'entreprise' : 'Nom d\'usage'}</FormLabel>
              <FormControl>
                <Input placeholder="Nom" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="company_tax_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{businessType === 'professional' ? 'Numéro de TVA / SIRET' : 'Numéro d\'identification fiscale'}</FormLabel>
              <FormControl>
                <Input placeholder="Ex: 915284051" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="iban"
          render={({ field }) => (
            <FormItem>
              <FormLabel>IBAN pour les virements (Optionnel)</FormLabel>
              <FormControl>
                <Input placeholder="PT50 0000 0000 ..." {...field} />
              </FormControl>
              <FormDescription>Utilisé pour vous reverser votre part des locations.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name="company_address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Adresse fiscale de la société / Propirétaire</FormLabel>
            <FormControl>
              <Input placeholder="Rue de Vaugirard, Paris..." {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
