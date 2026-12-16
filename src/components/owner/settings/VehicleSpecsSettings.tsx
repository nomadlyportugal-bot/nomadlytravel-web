import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Settings, Loader2, CheckCircle, Bed, Trash2, Plus, Zap, Euro } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface BedDetail {
  label: string;
  type: "roof" | "dinette" | "fixed" | "overcab" | "bunk";
  dimensions: string;
}

export function VehicleSpecsSettings() {
  const { user } = useAuth();
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const [selectedCampervanId, setSelectedCampervanId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleLength, setVehicleLength] = useState(0);
  const [bedCount, setBedCount] = useState(2);
  const [bedDetails, setBedDetails] = useState<BedDetail[]>([]);
  const [isElectric, setIsElectric] = useState(false);
  const [isForSale, setIsForSale] = useState(false);
  const [salePrice, setSalePrice] = useState<number | null>(null);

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
        .select("name, description, vehicle_type, vehicle_length, bed_count, bed_details, is_electric, is_for_sale, sale_price")
        .eq("id", selectedCampervanId)
        .single();

      if (data) {
        const d = data as any;
        setName(d.name || "");
        setDescription(d.description || "");
        setVehicleType(d.vehicle_type || "van");
        setVehicleLength(Number(d.vehicle_length) || 0);
        setBedCount(d.bed_count || 2);
        setBedDetails((d.bed_details as unknown as BedDetail[]) || []);
        setIsElectric(d.is_electric || false);
        setIsForSale(d.is_for_sale || false);
        setSalePrice(d.sale_price);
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
          name,
          description,
          vehicle_type: vehicleType,
          vehicle_length: vehicleLength,
          bed_count: bedCount,
          bed_details: bedDetails as any,
          is_electric: isElectric,
          is_for_sale: isForSale,
          sale_price: salePrice,
        } as any)
        .eq("id", selectedCampervanId);

      if (error) throw error;
      toast.success("Caractéristiques mises à jour !");
    } catch (err: any) {
      toast.error("Erreur : " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const addBed = () => {
    setBedDetails([...bedDetails, { label: "Nouveau lit", type: "fixed", dimensions: "140x190" }]);
  };

  const removeBed = (index: number) => {
    setBedDetails(bedDetails.filter((_, i) => i !== index));
  };

  const updateBed = (index: number, patch: Partial<BedDetail>) => {
    setBedDetails(bedDetails.map((b, i) => i === index ? { ...b, ...patch } : b));
  };

  if (campervans.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-16 text-center text-muted-foreground">
          <Settings className="h-10 w-10 mx-auto mb-4 opacity-40" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Aucun véhicule</h3>
          <p>Ajoutez un véhicule pour configurer ses caractéristiques.</p>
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
          {/* General Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Informations générales</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Titre de l'annonce</Label>
                <Input value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} className="min-h-[150px]" />
              </div>
            </CardContent>
          </Card>

          {/* Technical Specs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Settings className="h-5 w-5 text-primary" />
                Spécifications techniques
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Type de véhicule</Label>
                  <Select value={vehicleType} onValueChange={setVehicleType}>
                    <SelectTrigger className="h-11">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="van">Van (Toit relevable)</SelectItem>
                      <SelectItem value="fourgon">Fourgon aménagé</SelectItem>
                      <SelectItem value="profile">Profilé</SelectItem>
                      <SelectItem value="integral">Intégral</SelectItem>
                      <SelectItem value="capucine">Capucine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Longueur (m)</Label>
                  <Input type="number" step="0.1" value={vehicleLength} onChange={e => setVehicleLength(Number(e.target.value))} className="h-11" />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border-2 border-primary/10 bg-primary/5">
                <div className="space-y-1">
                  <Label className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" />
                    Propulsion Électrique
                  </Label>
                  <p className="text-xs text-muted-foreground">Cochez si le véhicule est 100% électrique.</p>
                </div>
                <Switch checked={isElectric} onCheckedChange={setIsElectric} />
              </div>
            </CardContent>
          </Card>

          {/* Beds */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Bed className="h-5 w-5 text-primary" />
                    Couchages
                  </CardTitle>
                  <CardDescription>Détaillez la configuration des lits.</CardDescription>
                </div>
                <Button onClick={addBed} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" /> Ajouter
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 mb-4">
                <Label>Nombre total de couchages</Label>
                <Input type="number" value={bedCount} onChange={e => setBedCount(Number(e.target.value))} className="w-24" />
              </div>

              {bedDetails.map((bed, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-xl border bg-muted/20 relative group">
                  <div className="sm:col-span-4 space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Nom / Label</Label>
                    <Input value={bed.label} onChange={e => updateBed(i, { label: e.target.value })} className="h-9 bg-background" />
                  </div>
                  <div className="sm:col-span-4 space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Type</Label>
                    <Select value={bed.type} onValueChange={(v: any) => updateBed(i, { type: v })}>
                      <SelectTrigger className="h-9 bg-background"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="roof">Toit relevable</SelectItem>
                        <SelectItem value="dinette">Salon / Dinette</SelectItem>
                        <SelectItem value="fixed">Permanent</SelectItem>
                        <SelectItem value="overcab">Capucine</SelectItem>
                        <SelectItem value="bunk">Superposés</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label className="text-[10px] uppercase font-bold text-muted-foreground">Taille (cm)</Label>
                    <Input value={bed.dimensions} onChange={e => updateBed(i, { dimensions: e.target.value })} className="h-9 bg-background" placeholder="140x190" />
                  </div>
                  <div className="sm:col-span-1 flex items-end justify-end pb-1">
                    <Button variant="ghost" size="icon" onClick={() => removeBed(i)} className="text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Sale Options */}
          <Card className="border-amber-200 bg-amber-50/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary">
                <Euro className="h-5 w-5" />
                Vente du véhicule
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Proposer également à la vente</Label>
                  <p className="text-xs text-muted-foreground">Une mention "À vendre" apparaîtra sur votre annonce de location.</p>
                </div>
                <Switch checked={isForSale} onCheckedChange={setIsForSale} />
              </div>
              {isForSale && (
                <div className="space-y-2 animate-in slide-in-from-top-2">
                  <Label>Prix de vente (€)</Label>
                  <Input 
                    type="number" 
                    value={salePrice || ""} 
                    onChange={e => setSalePrice(e.target.value ? Number(e.target.value) : null)}
                    className="h-11 text-lg font-bold w-48"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button size="lg" onClick={handleSave} disabled={isSaving} className="px-10 h-14 text-base font-bold shadow-lg">
              {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle className="mr-2 h-5 w-5" />}
              Enregistrer les modifications
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
