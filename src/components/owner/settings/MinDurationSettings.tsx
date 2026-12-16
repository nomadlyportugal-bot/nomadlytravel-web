import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Timer, Loader2, CheckCircle, Info, Zap, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";

export function MinDurationSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [minDays, setMinDays] = useState(2);
  const [maxDays, setMaxDays] = useState(30);
  const [mileagePolicy, setMileagePolicy] = useState("limited");
  const [mileageDaily, setMileageDaily] = useState(200);
  const [mileageExtraCost, setMileageExtraCost] = useState(0.25);
  const [mileageUnlimitedAfter, setMileageUnlimitedAfter] = useState(7);
  const [travelRestrictions, setTravelRestrictions] = useState("europe_only");
  const [instantBooking, setInstantBooking] = useState(false);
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
        .select("min_days, max_days, mileage_policy, mileage_included_daily, mileage_extra_cost, mileage_unlimited_after_days, travel_restrictions, instant_booking_enabled")
        .eq("id", selectedCampervanId)
        .single();

      if (data) {
        const d = data as any;
        setMinDays(d.min_days || 2);
        setMaxDays(d.max_days || 30);
        setMileagePolicy(d.mileage_policy || "limited");
        setMileageDaily(d.mileage_included_daily || 200);
        setMileageExtraCost(Number(d.mileage_extra_cost) || 0.25);
        setMileageUnlimitedAfter(d.mileage_unlimited_after_days || 7);
        setTravelRestrictions(d.travel_restrictions || "europe_only");
        setInstantBooking(d.instant_booking_enabled || false);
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
          min_days: minDays,
          max_days: maxDays,
          mileage_policy: mileagePolicy,
          mileage_included_daily: mileageDaily,
          mileage_extra_cost: mileageExtraCost,
          mileage_unlimited_after_days: mileageUnlimitedAfter,
          travel_restrictions: travelRestrictions,
          instant_booking_enabled: instantBooking,
        } as any)
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Paramètres de durée & kilométrage enregistrés !");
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
          <Timer className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer la durée minimale.</p>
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
          {/* Duration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Timer className="h-5 w-5 text-primary" />
                Durée de location
              </CardTitle>
              <CardDescription>Définissez la durée minimale et maximale de réservation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <Label className="text-sm font-semibold">Durée minimale</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[minDays]}
                      onValueChange={([v]) => setMinDays(v)}
                      min={1}
                      max={14}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-primary w-16 text-center">{minDays}j</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Les locataires devront réserver au minimum {minDays} jour{minDays > 1 ? 's' : ''}.</p>
                </div>
                <div className="space-y-4">
                  <Label className="text-sm font-semibold">Durée maximale</Label>
                  <div className="flex items-center gap-4">
                    <Slider
                      value={[maxDays]}
                      onValueChange={([v]) => setMaxDays(v)}
                      min={7}
                      max={90}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-2xl font-bold text-primary w-16 text-center">{maxDays}j</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Les locataires pourront réserver jusqu'à {maxDays} jours.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Mileage Policy */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Politique de kilométrage</CardTitle>
              <CardDescription>Contrôlez l'inclusion du kilométrage dans vos tarifs.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Select value={mileagePolicy} onValueChange={setMileagePolicy}>
                <SelectTrigger className="h-12">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unlimited">Kilométrage illimité</SelectItem>
                  <SelectItem value="limited">Kilométrage limité par jour</SelectItem>
                  <SelectItem value="unlimited_after_x_days">Limité, sauf si {">"} X jours</SelectItem>
                </SelectContent>
              </Select>

              {mileagePolicy === "unlimited_after_x_days" && (
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 space-y-2">
                  <Label>Illimité à partir de combien de jours ?</Label>
                  <div className="flex items-center gap-3">
                    <Input 
                      type="number" 
                      value={mileageUnlimitedAfter} 
                      onChange={e => setMileageUnlimitedAfter(Number(e.target.value))}
                      className="w-24 h-10"
                    />
                    <span className="text-sm font-medium">jours</span>
                  </div>
                </div>
              )}

              {(mileagePolicy === "limited" || mileagePolicy === "unlimited_after_x_days") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-muted/50 border">
                  <div className="space-y-2">
                    <Label>Km inclus par jour</Label>
                    <Input
                      type="number"
                      value={mileageDaily}
                      onChange={e => setMileageDaily(Number(e.target.value))}
                      className="h-12 text-lg font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Coût par km supplémentaire (€)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={mileageExtraCost}
                      onChange={e => setMileageExtraCost(Number(e.target.value))}
                      className="h-12 text-lg font-bold"
                    />
                  </div>
                  <div className="col-span-full flex items-start gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                    <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      Ex: {mileageDaily} km/jour inclus. Au-delà, chaque km supplémentaire sera facturé {mileageExtraCost.toFixed(2)}€.
                    </p>
                  </div>
                </div>
              )}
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
