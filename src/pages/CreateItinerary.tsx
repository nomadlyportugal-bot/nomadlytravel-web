import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCreateItinerary } from "@/hooks/useItineraries";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Loader2, Plus, X, Sparkles, MapPin, Clock, Tag, Map, Navigation, Euro } from "lucide-react";
import MapItineraryCreator from "@/components/MapItineraryCreator";
import LocationSearch from "@/components/LocationSearch";

const availableInterests = [
  { label: "Nature", icon: "🌿" },
  { label: "Culture", icon: "🏛️" },
  { label: "Plage", icon: "🏖️" },
  { label: "Montagne", icon: "🏔️" },
  { label: "Gastronomie", icon: "🍽️" },
  { label: "Aventure", icon: "🧗" },
  { label: "Route des vins", icon: "🍷" },
  { label: "En famille", icon: "👨‍👩‍👧‍👦" },
];

const CreateItinerary = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { mutate: createItinerary, isPending } = useCreateItinerary();

  const [useAI, setUseAI] = useState(searchParams.get("mode") === "ai");
  const [aiLoading, setAiLoading] = useState(false);
  const [newTag, setNewTag] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_days: 7,
    difficulty: "moderate",
    tags: [] as string[],
    stops: [] as any[],
    total_distance_km: 0,
    total_driving_hours: 0,
    is_public: true,
  });

  const [aiPreferences, setAiPreferences] = useState({
    startLocation: "",
    endLocation: "",
    isRoundTrip: true,
    duration: 7,
    interests: [] as string[],
    difficulty: "moderate",
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const toggleInterest = (interest: string) => {
    setAiPreferences(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const handleMapStopsChange = (stops: any[]) => {
    setFormData((prev) => ({
      ...prev,
      stops: stops.map((stop, index) => ({
        place_name: stop.place_name,
        description: stop.description || "",
        latitude: stop.latitude,
        longitude: stop.longitude,
        suggested_duration_hours: stop.suggested_duration_hours || 2,
        activities: stop.activities || [],
        stop_order: index + 1,
      })),
    }));
  };

  const generateWithAI = async () => {
    if (!aiPreferences.startLocation) {
      toast({
        title: "Information manquante",
        description: "Veuillez préciser un point de départ.",
        variant: "destructive",
      });
      return;
    }

    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-itinerary", {
        body: {
          preferences: {
            startLocation: aiPreferences.startLocation,
            start_location: aiPreferences.startLocation,
            endLocation: aiPreferences.endLocation,
            end_location: aiPreferences.endLocation,
            isRoundTrip: aiPreferences.isRoundTrip,
            duration: aiPreferences.duration,
            duration_days: aiPreferences.duration,
            interests: aiPreferences.interests,
            difficulty: aiPreferences.difficulty,
          },
        },
      });

      if (error) {
        console.error("Supabase function error:", error);
        const errorMsg = typeof error === 'object' && error.message 
          ? error.message 
          : typeof error === 'string' ? error : "Erreur de communication avec le serveur IA.";
        throw new Error(errorMsg);
      }
      
      if (!data) throw new Error("Aucune donnée reçue de l'IA.");
      
      if (data.error) {
        throw new Error(data.error);
      }

      setFormData({
        ...formData,
        title: data.title || "",
        description: data.description || "",
        duration_days: data.duration_days || aiPreferences.duration,
        difficulty: data.difficulty || "moderate",
        tags: data.tags || [],
        stops: data.stops || [],
        total_distance_km: data.total_distance_km || 0,
        total_driving_hours: data.total_driving_hours || 0,
      });

      setUseAI(false);
      toast({
        title: "Itinéraire généré ! 🎉",
        description: `${data.stops?.length || 0} étapes créées. Personnalisez ou lancez le GPS !`,
      });
    } catch (error: any) {
      console.error("AI Error:", error);
      toast({
        title: "Échec de génération",
        description: error.message || "L'IA n'a pas pu générer l'itinéraire. Vérifiez votre connexion.",
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleStartGPS = () => {
    if (formData.stops.length === 0) return;
    
    // Encode waypoints as stops=lat,lon;lat,lon
    const stopsString = formData.stops.map(s => `${s.longitude},${s.latitude}`).join(";");
    navigate(`/navigator?stops=${stopsString}`);
    
    toast({
      title: "Lancement du GPS",
      description: "Votre itinéraire complet a été transmis au navigateur.",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.stops.length < 2) {
      toast({
        title: "Itinéraire trop court",
        description: "Ajoutez au moins deux étapes.",
        variant: "destructive",
      });
      return;
    }
    createItinerary(formData);
  };

  if (loading || !user) return null;

  return (
    <>
      <Navbar />
      <div className="min-vh-100 bg-gradient-to-br from-background via-background to-muted/20 pt-24 pb-12">
        <div className="container mx-auto px-4">
          {useAI ? (
            <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold">Générer avec l'IA</h1>
                <p className="text-muted-foreground mt-2">Précisez vos envies, l'IA s'occupe de l'itinéraire européen</p>
              </div>

              <Card className="border-primary/20 shadow-xl overflow-hidden backdrop-blur-sm bg-card/80">
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-4 p-4 bg-muted/30 rounded-xl">
                    <div className="flex items-center justify-between">
                      <Label className="font-semibold">Type d'itinéraire</Label>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{aiPreferences.isRoundTrip ? "A/R (Fafé → Fafé)" : "Trajet Linéaire"}</span>
                        <Switch 
                          checked={aiPreferences.isRoundTrip} 
                          onCheckedChange={(v) => setAiPreferences({...aiPreferences, isRoundTrip: v})} 
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground uppercase tracking-wider">Point de départ</Label>
                      <LocationSearch 
                        value={aiPreferences.startLocation} 
                        onChange={(v) => setAiPreferences({...aiPreferences, startLocation: v})}
                        placeholder="Ex: Paris, France" 
                      />
                    </div>

                    {!aiPreferences.isRoundTrip && (
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Point d'arrivée</Label>
                        <LocationSearch 
                          value={aiPreferences.endLocation} 
                          onChange={(v) => setAiPreferences({...aiPreferences, endLocation: v})}
                          placeholder="Ex: Lisbonne, Portugal" 
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 p-4 bg-muted/10 rounded-xl">
                    <Label className="flex justify-between items-center">
                      <span>Durée du voyage</span>
                      <span className="text-primary font-bold">{aiPreferences.duration} jours</span>
                    </Label>
                    <Input 
                      type="range" min="1" max="30" 
                      value={aiPreferences.duration} 
                      onChange={(e) => setAiPreferences({...aiPreferences, duration: parseInt(e.target.value)})}
                      className="cursor-pointer"
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="text-xs text-muted-foreground uppercase tracking-wider">Vos centres d'intérêt</Label>
                    <div className="flex flex-wrap gap-2">
                      {availableInterests.map(i => (
                        <Badge 
                          key={i.label} 
                          variant={aiPreferences.interests.includes(i.label) ? "default" : "outline"}
                          className="cursor-pointer py-1.5 px-4 rounded-full transition-all hover:scale-105"
                          onClick={() => toggleInterest(i.label)}
                        >
                          {i.icon} <span className="ml-1">{i.label}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button variant="ghost" className="flex-1" onClick={() => setUseAI(false)}>Mode Manuel 🛠️</Button>
                    <Button className="flex-1 gap-2 bg-gradient-to-r from-primary to-primary/80" onClick={generateWithAI} disabled={aiLoading}>
                      {aiLoading ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                      {aiLoading ? "Création..." : "Générer mon voyage"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">Nouvel itinéraire 🗺️</h1>
                  <p className="text-muted-foreground">Créez manuellement votre parcours point par point</p>
                </div>
                <Button variant="outline" onClick={() => navigate("/itineraries")}>Annuler</Button>
              </div>

              <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-2 h-[650px] overflow-hidden border-primary/20 shadow-lg relative group">
                  <MapItineraryCreator 
                    stops={formData.stops} 
                    onStopsChange={handleMapStopsChange} 
                  />
                  <div className="absolute top-4 right-4 bg-background/90 p-2 rounded-lg border shadow-sm text-xs font-medium backdrop-blur">
                    📌 Cliquez sur la carte pour ajouter une étape
                  </div>
                </Card>

                <Card className="border-primary/20 flex flex-col h-[650px] shadow-lg">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-xl">Détails du parcours</CardTitle>
                    <CardDescription>Décrivez votre aventure</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="manual-title">Titre</Label>
                      <Input id="manual-title" placeholder="La route sauvage..." value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="manual-desc">Description</Label>
                      <Textarea id="manual-desc" className="min-h-[100px]" placeholder="Racontez votre prochain voyage..." value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} required />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Durée (jours)</Label>
                        <Input type="number" value={formData.duration_days} onChange={(e) => setFormData({...formData, duration_days: parseInt(e.target.value)})} />
                      </div>
                      <div className="space-y-2">
                        <Label>Difficulté</Label>
                        <Select value={formData.difficulty} onValueChange={(v) => setFormData({...formData, difficulty: v})}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">☕ Facile</SelectItem>
                            <SelectItem value="moderate">🚶 Moyen</SelectItem>
                            <SelectItem value="hard">⛰️ Difficile</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <Separator className="my-2" />
                    
                    <div className="space-y-3">
                      <Label className="flex items-center justify-between">
                        <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Étapes ({formData.stops.length})</span>
                      </Label>
                      <div className="space-y-2">
                      {formData.stops.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-xl border border-dashed text-xs">
                          Aucune étape sur la carte
                        </div>
                      ) : (
                        formData.stops.map((stop, i) => (
                          <div key={i} className="p-3 bg-muted/50 rounded-xl relative border animate-in slide-in-from-right-2 duration-300">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="absolute top-2 right-2 h-6 w-6 rounded-full hover:bg-destructive hover:text-white transition-all shadow-sm"
                              onClick={() => setFormData({...formData, stops: formData.stops.filter((_, idx) => idx !== i)})}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                            <div className="font-bold text-[10px] text-primary uppercase mb-1">Étape {i + 1}</div>
                            <div className="text-sm font-medium pr-6 truncate">{stop.place_name}</div>
                          </div>
                        ))
                      )}
                      </div>
                    </div>
                  </CardContent>
                  <div className="p-6 border-t bg-muted/20 space-y-3">
                    {formData.stops.length > 0 && (
                      <Button 
                        type="button"
                        onClick={handleStartGPS}
                        className="w-full py-6 text-lg font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-xl hover:shadow-emerald-500/20 transition-all duration-300 rounded-xl flex items-center justify-center gap-3 group"
                      >
                        <Navigation className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        C'est parti ! 🚐
                      </Button>
                    )}
                    <Button type="submit" className="w-full gap-2 shadow-inner" size="lg" disabled={isPending}>
                      {isPending ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                      Enregistrer mon itinéraire
                    </Button>
                  </div>
                </Card>
              </form>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CreateItinerary;
