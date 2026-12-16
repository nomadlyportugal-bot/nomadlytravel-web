import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Percent, Loader2, CheckCircle, Info, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface Discount {
  type: "early_bird" | "last_minute" | "long_stay" | "repeat_customer";
  label: string;
  percent: number;
  condition: string;
  enabled: boolean;
}

const DEFAULT_DISCOUNTS: Discount[] = [
  { type: "early_bird", label: "Réservation anticipée", percent: 10, condition: "Plus de 60 jours à l'avance", enabled: false },
  { type: "last_minute", label: "Dernière minute", percent: 15, condition: "Moins de 7 jours avant le départ", enabled: false },
  { type: "long_stay", label: "Séjour prolongé", percent: 10, condition: "Plus de 14 jours de location", enabled: false },
  { type: "repeat_customer", label: "Client fidèle", percent: 5, condition: "A déjà loué chez vous", enabled: false },
];

export function DiscountSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [discounts, setDiscounts] = useState<Discount[]>(DEFAULT_DISCOUNTS);
  const [weeklyDiscount, setWeeklyDiscount] = useState(5);
  const [monthlyDiscount, setMonthlyDiscount] = useState(15);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
        .select("discount_settings, weekly_discount, monthly_discount")
        .eq("id", selectedCampervanId)
        .single();

      if (data) {
        if (data.discount_settings && Array.isArray(data.discount_settings)) {
          setDiscounts(data.discount_settings as Discount[]);
        } else {
          setDiscounts(DEFAULT_DISCOUNTS);
        }
        setWeeklyDiscount(Number(data.weekly_discount) || 5);
        setMonthlyDiscount(Number(data.monthly_discount) || 15);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [selectedCampervanId]);

  const toggleDiscount = (i: number) => {
    setDiscounts(prev => prev.map((d, idx) => idx === i ? { ...d, enabled: !d.enabled } : d));
  };

  const updatePercent = (i: number, p: number) => {
    setDiscounts(prev => prev.map((d, idx) => idx === i ? { ...d, percent: p } : d));
  };

  const handleSave = async () => {
    if (!selectedCampervanId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("campervans")
        .update({
          discount_settings: discounts,
          weekly_discount: weeklyDiscount,
          monthly_discount: monthlyDiscount,
        })
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Réductions enregistrées !");
    } catch (err: any) {
      toast.error("Erreur : " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (campervans.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Percent className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer les réductions.</p>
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
          {/* Quick Duration Discounts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Percent className="h-5 w-5 text-primary" />
                Réductions par durée
              </CardTitle>
              <CardDescription>Encouragez les locations longues avec des remises automatiques.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl border-2 border-primary/20 bg-primary/5 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold">Réduction hebdomadaire</Label>
                    <Badge variant="secondary">7+ jours</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      value={weeklyDiscount}
                      onChange={e => setWeeklyDiscount(Number(e.target.value))}
                      className="h-12 text-xl font-bold w-24 text-center"
                      min={0}
                      max={50}
                    />
                    <span className="text-2xl font-bold text-primary">%</span>
                  </div>
                </div>
                <div className="p-4 rounded-xl border-2 border-emerald-500/20 bg-emerald-50 dark:bg-emerald-950/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold">Réduction mensuelle</Label>
                    <Badge className="bg-emerald-500">28+ jours</Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      value={monthlyDiscount}
                      onChange={e => setMonthlyDiscount(Number(e.target.value))}
                      className="h-12 text-xl font-bold w-24 text-center"
                      min={0}
                      max={50}
                    />
                    <span className="text-2xl font-bold text-emerald-500">%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Smart Discounts */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Réductions intelligentes</CardTitle>
              <CardDescription>Activez des réductions automatiques selon le contexte de réservation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {discounts.map((d, i) => (
                <div key={d.type} className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${d.enabled ? "border-primary/30 bg-primary/5" : "border-muted"}`}>
                  <Switch checked={d.enabled} onCheckedChange={() => toggleDiscount(i)} />
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{d.label}</p>
                    <p className="text-xs text-muted-foreground">{d.condition}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={d.percent}
                      onChange={e => updatePercent(i, Number(e.target.value))}
                      className="h-9 w-20 text-center font-bold"
                      disabled={!d.enabled}
                      min={0}
                      max={50}
                    />
                    <span className="font-bold text-muted-foreground">%</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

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
