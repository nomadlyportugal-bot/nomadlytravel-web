import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ShieldCheck, Info, Loader2, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";

const DEPOSIT_METHODS = [
  { id: "cash", label: "Espèces" },
  { id: "check", label: "Chèque" },
  { id: "card_debit", label: "Débité sur carte de crédit" },
  { id: "card_auth", label: "Autorisé par carte de crédit" },
  { id: "paypal", label: "PayPal" },
  { id: "bank_transfer", label: "Virement bancaire" },
];

const INCLUSIONS = [
  { id: "liability", label: "Responsabilité civile" },
  { id: "collision", label: "Collision" },
  { id: "theft", label: "Vol" },
  { id: "vandalism", label: "Vandalisme" },
  { id: "glass", label: "Bris de glace" },
  { id: "interior", label: "Dégâts intérieurs" },
  { id: "assistance", label: "Assistance 24h/24" },
  { id: "extra_driver", label: "Conducteur supplémentaire" },
];

export function InsuranceSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [depositAmount, setDepositAmount] = useState(1000);
  const [depositMethods, setDepositMethods] = useState<string[]>([]);
  const [deductible, setDeductible] = useState(1000);
  const [coverageLimit, setCoverageLimit] = useState(100000);
  const [inclusions, setInclusions] = useState<string[]>([]);
  const [minAge, setMinAge] = useState("23");
  const [maxAge, setMaxAge] = useState("75");
  const [minLicenseYears, setMinLicenseYears] = useState("3");

  useEffect(() => {
    if (campervans.length > 0 && !selectedCampervanId) {
      setSelectedCampervanId(campervans[0].id);
    }
  }, [campervans, selectedCampervanId]);

  useEffect(() => {
    const fetchData = async () => {
      if (!selectedCampervanId) return;
      setIsLoading(true);
      const { data } = await supabase
        .from("campervans")
        .select("security_deposit_amount, security_deposit_methods, insurance_deductible, insurance_coverage_limit, insurance_inclusions, min_driver_age, max_driver_age, min_license_years")
        .eq("id", selectedCampervanId)
        .single();

      if (data) {
        setDepositAmount(Number(data.security_deposit_amount) || 1000);
        setDepositMethods((data.security_deposit_methods as string[]) || []);
        setDeductible(Number(data.insurance_deductible) || 1000);
        setCoverageLimit(Number(data.insurance_coverage_limit) || 100000);
        setInclusions((data.insurance_inclusions as string[]) || []);
        setMinAge(String(data.min_driver_age || 23));
        setMaxAge(String(data.max_driver_age || 75));
        setMinLicenseYears(String(data.min_license_years || 3));
      }
      setIsLoading(false);
    };
    fetchData();
  }, [selectedCampervanId]);

  const handleSave = async () => {
    if (!selectedCampervanId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("campervans")
        .update({
          security_deposit_amount: depositAmount,
          security_deposit_methods: depositMethods,
          insurance_deductible: deductible,
          insurance_coverage_limit: coverageLimit,
          insurance_inclusions: inclusions,
          min_driver_age: parseInt(minAge),
          max_driver_age: parseInt(maxAge),
          min_license_years: parseInt(minLicenseYears),
        })
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Paramètres d'assurance enregistrés !");
    } catch (err: any) {
      toast.error("Erreur : " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleMethod = (id: string) => {
    setDepositMethods(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const toggleInclusion = (id: string) => {
    setInclusions(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  if (campervans.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-16 text-center text-muted-foreground">
          <ShieldCheck className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer l'assurance.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Vehicle Selector */}
      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <Label className="text-sm font-medium text-muted-foreground mb-2 block">Véhicule</Label>
          <Select value={selectedCampervanId} onValueChange={setSelectedCampervanId}>
            <SelectTrigger className="w-full h-12 bg-background">
              <SelectValue placeholder="Sélectionner un véhicule..." />
            </SelectTrigger>
            <SelectContent>
              {campervans.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.name} — {c.brand} {c.model}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          {/* Section: Caution / Dépôt */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Caution & Franchise
              </CardTitle>
              <CardDescription>Paramètres de dépôt de garantie et de franchise d'assurance.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Montant du dépôt de garantie (€)</Label>
                  <Input
                    type="number"
                    min="0"
                    value={depositAmount}
                    onChange={e => {
                      const val = Number(e.target.value);
                      if (val >= 0) {
                        setDepositAmount(val);
                      }
                    }}
                    className="h-12 text-lg font-bold"
                  />
                  <p className="text-xs text-muted-foreground">Généralement 1 000€ à 2 500€.</p>
                </div>
                <div className="space-y-2">
                  <Label>Montant de la franchise (€)</Label>
                  <Input
                    type="number"
                    value={deductible}
                    onChange={e => setDeductible(Number(e.target.value))}
                    className="h-12 text-lg font-bold"
                  />
                  <p className="text-xs text-muted-foreground">Montant à la charge du locataire en cas de sinistre.</p>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Plafond de couverture (€)</Label>
                <Input
                  type="number"
                  value={coverageLimit}
                  onChange={e => setCoverageLimit(Number(e.target.value))}
                  className="h-12 text-lg font-bold"
                />
                <p className="text-xs text-muted-foreground">Plafond maximum de votre police d'assurance.</p>
              </div>

              <div className="pt-4 border-t">
                <Label className="mb-3 block font-semibold">Modes de paiement de la caution</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {DEPOSIT_METHODS.map(m => (
                    <label key={m.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                      <Checkbox
                        checked={depositMethods.includes(m.id)}
                        onCheckedChange={() => toggleMethod(m.id)}
                      />
                      <span className="text-sm">{m.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section: Garanties incluses */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Garanties incluses</CardTitle>
              <CardDescription>Cochez les garanties couvertes par votre assurance.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {INCLUSIONS.map(item => (
                  <label key={item.id} className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                    <Checkbox
                      checked={inclusions.includes(item.id)}
                      onCheckedChange={() => toggleInclusion(item.id)}
                    />
                    <span className="text-sm">{item.label}</span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Section: Conditions conducteur */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conditions relatives aux conducteurs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label>Âge minimum</Label>
                  <Select value={minAge} onValueChange={setMinAge}>
                    <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[18, 21, 23, 25, 28, 30].map(a => (
                        <SelectItem key={a} value={a.toString()}>{a} ans</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Âge maximum</Label>
                  <Select value={maxAge} onValueChange={setMaxAge}>
                    <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[65, 70, 75, 80, 85].map(a => (
                        <SelectItem key={a} value={a.toString()}>{a} ans</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ancienneté du permis</Label>
                  <Select value={minLicenseYears} onValueChange={setMinLicenseYears}>
                    <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 5, 10].map(y => (
                        <SelectItem key={y} value={y.toString()}>{y} an{y > 1 ? 's' : ''}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Save */}
          <div className="flex justify-end">
            <Button size="lg" onClick={handleSave} disabled={isSaving} className="px-10 h-14 text-base font-bold shadow-lg">
              {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle className="mr-2 h-5 w-5" />}
              Enregistrer
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
