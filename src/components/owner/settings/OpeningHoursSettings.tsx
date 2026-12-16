import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Clock, Loader2, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";

const DAYS = [
  { key: "monday", label: "Lundi" },
  { key: "tuesday", label: "Mardi" },
  { key: "wednesday", label: "Mercredi" },
  { key: "thursday", label: "Jeudi" },
  { key: "friday", label: "Vendredi" },
  { key: "saturday", label: "Samedi" },
  { key: "sunday", label: "Dimanche" },
];

const HOURS = Array.from({ length: 24 }, (_, i) => {
  const h = i.toString().padStart(2, "0");
  return `${h}:00`;
});

interface DaySchedule {
  open: boolean;
  start: string;
  end: string;
}

type WeekSchedule = Record<string, DaySchedule>;

const DEFAULT_SCHEDULE: WeekSchedule = DAYS.reduce((acc, d) => {
  acc[d.key] = { open: d.key !== "sunday", start: "08:00", end: "19:00" };
  return acc;
}, {} as WeekSchedule);

export function OpeningHoursSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [schedule, setSchedule] = useState<WeekSchedule>(DEFAULT_SCHEDULE);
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
        .select("opening_hours")
        .eq("id", selectedCampervanId)
        .single();

      if (data?.opening_hours && typeof data.opening_hours === "object") {
        setSchedule({ ...DEFAULT_SCHEDULE, ...(data.opening_hours as WeekSchedule) });
      } else {
        setSchedule(DEFAULT_SCHEDULE);
      }
      setIsLoading(false);
    };
    fetchData();
  }, [selectedCampervanId]);

  const updateDay = (day: string, patch: Partial<DaySchedule>) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], ...patch }
    }));
  };

  const handleSave = async () => {
    if (!selectedCampervanId) return;
    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("campervans")
        .update({ opening_hours: schedule })
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Horaires d'ouverture enregistrés !");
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
          <Clock className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer les horaires.</p>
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
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-primary" />
                Horaires de remise & restitution
              </CardTitle>
              <CardDescription>
                Définissez les créneaux pendant lesquels les locataires peuvent récupérer et rendre le véhicule.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {DAYS.map(day => {
                const ds = schedule[day.key];
                return (
                  <div key={day.key} className="flex items-center gap-4 p-3 rounded-xl border hover:bg-muted/30 transition-colors">
                    <Switch
                      checked={ds.open}
                      onCheckedChange={v => updateDay(day.key, { open: v })}
                    />
                    <span className="w-24 font-medium text-sm">{day.label}</span>
                    {ds.open ? (
                      <div className="flex items-center gap-2 flex-1">
                        <Select value={ds.start} onValueChange={v => updateDay(day.key, { start: v })}>
                          <SelectTrigger className="h-9 w-24"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {HOURS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <span className="text-muted-foreground text-sm">à</span>
                        <Select value={ds.end} onValueChange={v => updateDay(day.key, { end: v })}>
                          <SelectTrigger className="h-9 w-24"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {HOURS.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground italic">Fermé</span>
                    )}
                  </div>
                );
              })}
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
