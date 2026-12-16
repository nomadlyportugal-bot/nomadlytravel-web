import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { PackagePlus, Loader2, CheckCircle, Plus, Trash2, GripVertical } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface AddonService {
  name: string;
  price: number;
  unit: "per_day" | "per_rental" | "included";
  enabled: boolean;
}

const PRESET_SERVICES: AddonService[] = [
  { name: "GPS", price: 5, unit: "per_day", enabled: false },
  { name: "Siège bébé", price: 3, unit: "per_day", enabled: false },
  { name: "Kit cuisine", price: 30, unit: "per_rental", enabled: false },
  { name: "Literie & draps", price: 20, unit: "per_rental", enabled: false },
  { name: "Vélos (x2)", price: 10, unit: "per_day", enabled: false },
  { name: "Table & chaises camping", price: 15, unit: "per_rental", enabled: false },
  { name: "Barbecue portable", price: 10, unit: "per_rental", enabled: false },
  { name: "Panneau solaire supplémentaire", price: 8, unit: "per_day", enabled: false },
  { name: "Kit nettoyage retour", price: 50, unit: "per_rental", enabled: false },
  { name: "Transfert aéroport", price: 40, unit: "per_rental", enabled: false },
];

const UNIT_LABELS: Record<string, string> = {
  per_day: "/ jour",
  per_rental: "/ location",
  included: "Inclus",
};

export function AddonServicesSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [services, setServices] = useState<AddonService[]>(PRESET_SERVICES);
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
        .select("addon_services")
        .eq("id", selectedCampervanId)
        .single();

      if (data?.addon_services && Array.isArray(data.addon_services)) {
        setServices(data.addon_services as AddonService[]);
      } else {
        setServices(PRESET_SERVICES);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [selectedCampervanId]);

  const toggleService = (i: number) => {
    setServices(prev => prev.map((s, idx) => idx === i ? { ...s, enabled: !s.enabled } : s));
  };

  const updateService = (i: number, patch: Partial<AddonService>) => {
    setServices(prev => prev.map((s, idx) => idx === i ? { ...s, ...patch } : s));
  };

  const addCustom = () => {
    setServices(prev => [...prev, { name: "", price: 0, unit: "per_rental", enabled: true }]);
  };

  const removeService = (i: number) => {
    setServices(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleSave = async () => {
    if (!selectedCampervanId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("campervans")
        .update({ addon_services: services })
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Services additionnels enregistrés !");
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
          <PackagePlus className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer les services additionnels.</p>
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
                    <PackagePlus className="h-5 w-5 text-primary" />
                    Services & Équipements optionnels
                  </CardTitle>
                  <CardDescription>
                    Proposez des extras pour rendre l'expérience de vos locataires unique.
                  </CardDescription>
                </div>
                <Button onClick={addCustom} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" /> Ajouter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {services.map((srv, i) => (
                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all ${srv.enabled ? "border-primary/30 bg-primary/5" : "border-muted"}`}>
                  <Switch checked={srv.enabled} onCheckedChange={() => toggleService(i)} />
                  <Input
                    value={srv.name}
                    onChange={e => updateService(i, { name: e.target.value })}
                    placeholder="Nom du service"
                    className="flex-1 h-9 font-medium"
                  />
                  {srv.unit !== "included" && (
                    <div className="flex items-center gap-1">
                      <Input
                        type="number"
                        value={srv.price}
                        onChange={e => updateService(i, { price: Number(e.target.value) })}
                        className="h-9 w-20 text-center font-bold"
                        min={0}
                      />
                      <span className="text-xs text-muted-foreground font-medium">€</span>
                    </div>
                  )}
                  <Select value={srv.unit} onValueChange={(v: "per_day" | "per_rental" | "included") => updateService(i, { unit: v })}>
                    <SelectTrigger className="h-9 w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="per_day">/ jour</SelectItem>
                      <SelectItem value="per_rental">/ location</SelectItem>
                      <SelectItem value="included">Inclus</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => removeService(i)} className="text-muted-foreground hover:text-destructive shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </Button>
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
