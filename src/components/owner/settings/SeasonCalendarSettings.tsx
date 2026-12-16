import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Loader2, CheckCircle, Plus, Trash2, Sun, Snowflake, Leaf } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface SeasonPeriod {
  name: string;
  start_date: string;
  end_date: string;
  price_per_day: number;
  type: "high" | "mid" | "low";
}

const SEASON_COLORS = {
  high: { bg: "bg-red-50 border-red-200 dark:bg-red-950/20 dark:border-red-900", badge: "bg-red-500", icon: Sun, label: "Haute saison" },
  mid: { bg: "bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900", badge: "bg-amber-500", icon: Leaf, label: "Moyenne saison" },
  low: { bg: "bg-blue-50 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900", badge: "bg-blue-500", icon: Snowflake, label: "Basse saison" },
};

export function SeasonCalendarSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [seasons, setSeasons] = useState<SeasonPeriod[]>([]);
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
        .select("seasonal_pricing")
        .eq("id", selectedCampervanId)
        .single();

      if (data?.seasonal_pricing && Array.isArray(data.seasonal_pricing)) {
        setSeasons(data.seasonal_pricing as SeasonPeriod[]);
      } else {
        setSeasons([]);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [selectedCampervanId]);

  const addSeason = () => {
    setSeasons(prev => [...prev, {
      name: "Nouvelle saison",
      start_date: "",
      end_date: "",
      price_per_day: 80,
      type: "mid",
    }]);
  };

  const removeSeason = (i: number) => {
    setSeasons(prev => prev.filter((_, idx) => idx !== i));
  };

  const updateSeason = (i: number, patch: Partial<SeasonPeriod>) => {
    setSeasons(prev => prev.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  };

  const handleSave = async () => {
    if (!selectedCampervanId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("campervans")
        .update({ seasonal_pricing: seasons })
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Calendrier des saisons enregistré !");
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
          <Calendar className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer les saisons.</p>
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
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Calendar className="h-5 w-5 text-primary" />
                    Périodes tarifaires
                  </CardTitle>
                  <CardDescription>
                    Ajustez vos prix selon la saison pour maximiser vos revenus.
                  </CardDescription>
                </div>
                <Button onClick={addSeason} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" /> Ajouter une saison
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {seasons.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground border-2 border-dashed rounded-xl">
                  <Calendar className="h-8 w-8 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Aucune saison définie. Le tarif de base s'appliquera toute l'année.</p>
                  <Button onClick={addSeason} variant="link" className="mt-2">
                    <Plus className="mr-1 h-4 w-4" /> Ajouter une première saison
                  </Button>
                </div>
              ) : (
                seasons.map((season, i) => {
                  const cfg = SEASON_COLORS[season.type];
                  const Icon = cfg.icon;
                  return (
                    <div key={i} className={`p-4 rounded-xl border-2 ${cfg.bg} space-y-4 transition-colors`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Icon className="h-5 w-5" />
                          <Input
                            value={season.name}
                            onChange={e => updateSeason(i, { name: e.target.value })}
                            className="h-8 w-48 bg-background/80 font-semibold"
                            placeholder="Nom de la saison"
                          />
                          <Badge className={cfg.badge}>{cfg.label}</Badge>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => removeSeason(i)} className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="space-y-1">
                          <Label className="text-xs">Type</Label>
                          <Select value={season.type} onValueChange={(v: "high" | "mid" | "low") => updateSeason(i, { type: v })}>
                            <SelectTrigger className="h-9 bg-background/80"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="high">Haute saison</SelectItem>
                              <SelectItem value="mid">Moyenne saison</SelectItem>
                              <SelectItem value="low">Basse saison</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Début</Label>
                          <Input
                            type="date"
                            value={season.start_date}
                            onChange={e => updateSeason(i, { start_date: e.target.value })}
                            className="h-9 bg-background/80"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Fin</Label>
                          <Input
                            type="date"
                            value={season.end_date}
                            onChange={e => updateSeason(i, { end_date: e.target.value })}
                            className="h-9 bg-background/80"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Prix / jour (€)</Label>
                          <Input
                            type="number"
                            value={season.price_per_day}
                            onChange={e => updateSeason(i, { price_per_day: Number(e.target.value) })}
                            className="h-9 bg-background/80 font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })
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
