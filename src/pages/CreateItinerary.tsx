import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useCreateItinerary } from "@/hooks/useItineraries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, X, Sparkles, MapPin, Clock, Tag, Map, Navigation, Euro } from "lucide-react";
import { calculateItineraryCosts } from "@/lib/itinerary-cost-calculator";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MapItineraryCreator from "@/components/MapItineraryCreator";
import LocationSearch from "@/components/LocationSearch";
import { Switch } from "@/components/ui/switch";

const CreateItinerary = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const { mutate: createItinerary, isPending } = useCreateItinerary();

  const [useAI, setUseAI] = useState(searchParams.get("ai") === "true");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiPreferences, setAiPreferences] = useState({
    duration: 7,
    interests: [] as string[],
    difficulty: "easy" as "easy" | "moderate" | "hard",
    startLocation: "",
    endLocation: "",
    isRoundTrip: true,
  });
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_days: 7,
    difficulty: "easy" as "easy" | "moderate" | "hard",
    tags: [] as string[],
    is_public: true,
    total_driving_hours: undefined as number | undefined,
    total_distance_km: undefined as number | undefined,
    stops: [] as Array<{
      place_name: string;
      description: string;
      latitude: number;
      longitude: number;
      stop_order: number;
      suggested_duration_hours: number;
      activities: string[];
      country?: string;
      camping_spots?: Array<{
        name: string;
        type: string;
        services: string;
      }>;
    }>,
  });

  const [newTag, setNewTag] = useState("");

  const availableInterests = [
    { label: "Nature", icon: "🌿" },
    { label: "Culture", icon: "🏛️" },
    { label: "Plage", icon: "🏖️" },
    { label: "Montagne", icon: "⛰️" },
    { label: "Gastronomie", icon: "🍽️" },
    { label: "Aventure", icon: "🧗" },
    { label: "Route des vins", icon: "🍷" },
    { label: "En famille", icon: "👨‍👩‍👧‍👦" },
  ];

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const toggleInterest = (interest: string) => {
    setAiPreferences((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const generateWithAI = async () => {
    if (!aiPreferences.interests || aiPreferences.interests.length === 0) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Veuillez sélectionner au moins un intérêt",
      });
      return;
    }

    if (!aiPreferences.startLocation.trim()) {
      toast({
        variant: "destructive",
        title: "Lieu de départ requis",
        description: "Veuillez sélectionner un point de départ",
      });
      return;
    }

    if (!aiPreferences.isRoundTrip && !aiPreferences.endLocation.trim()) {
      toast({
        variant: "destructive",
        title: "Lieu d'arrivée requis",
        description: "Pour un trajet linéaire, veuillez indiquer le point d'arrivée",
      });
      return;
    }

    setAiLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("generate-itinerary", {
        body: {
          preferences: {
            duration_days: aiPreferences.duration,
            interests: aiPreferences.interests,
            difficulty: aiPreferences.difficulty,
            start_location: aiPreferences.startLocation || undefined,
            end_location: aiPreferences.endLocation || undefined,
            is_round_trip: aiPreferences.isRoundTrip,
          },
        },
      });

      if (error) throw error;

      if (data) {
        setFormData({
          title: data.title || "",
          description: data.description || "",
          duration_days: data.duration_days || 7,
          difficulty: data.difficulty || "easy",
          tags: data.tags || [],
          is_public: true,
          total_driving_hours: data.total_driving_hours,
          total_distance_km: data.total_distance_km,
          stops: data.stops || [],
        });

        setUseAI(false);
        toast({
          title: "Itinéraire généré !",
          description: "Vous pouvez maintenant le personnaliser",
        });
      }
    } catch (error: any) {
      console.error("Erreur génération IA:", error);
      
      let errorMessage = "Impossible de générer l'itinéraire";
      
      if (error.message?.includes("429") || error.status === 429) {
        errorMessage = "Limite de requêtes atteinte. Veuillez réessayer dans quelques instants.";
      } else if (error.message?.includes("402") || error.status === 402) {
        errorMessage = "Crédits insuffisants. Veuillez ajouter des crédits à votre compte Lovable.";
      }
      
      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMessage,
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Validate GPS coordinates are within Europe (latitude 35°-71°N, longitude -10°-40°E)
  const validateGPS = (lat: number, lon: number): boolean => {
    return lat >= 35 && lat <= 71 && lon >= -10 && lon <= 40;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Veuillez remplir le titre et la description",
      });
      return;
    }

    if (formData.stops.length < 2) {
      toast({
        variant: "destructive",
        title: "Étapes manquantes",
        description: "Ajoutez au moins 2 étapes",
      });
      return;
    }

    for (let i = 0; i < formData.stops.length; i++) {
      const stop = formData.stops[i];
      
      if (!stop.place_name) {
        toast({
          variant: "destructive",
          title: "Étape incomplète",
          description: `L'étape ${i + 1} doit avoir un nom`,
        });
        return;
      }

      if (!validateGPS(stop.latitude, stop.longitude)) {
        toast({
          variant: "destructive",
          title: "Coordonnées GPS invalides",
          description: `L'étape ${i + 1} : coordonnées hors de l'Europe`,
        });
        return;
      }

      if (stop.activities.length === 0) {
        toast({
          variant: "destructive",
          title: "Activités manquantes",
          description: `L'étape ${i + 1} doit avoir au moins une activité`,
        });
        return;
      }
    }

    createItinerary(formData);
  };

  const addStop = () => {
    setFormData((prev) => ({
      ...prev,
      stops: [
        ...prev.stops,
        {
          place_name: `Étape ${prev.stops.length + 1}`,
          description: "",
          latitude: 39.5,
          longitude: -8.0,
          stop_order: prev.stops.length + 1,
          suggested_duration_hours: 2,
          activities: [],
        },
      ],
    }));
  };

  const removeStop = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.filter((_, i) => i !== index).map((stop, i) => ({
        ...stop,
        stop_order: i + 1,
      })),
    }));
  };

  const updateStop = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.map((stop, i) => 
        i === index ? { ...stop, [field]: value } : stop
      ),
    }));
  };

  const addActivity = (stopIndex: number, activity: string) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.map((stop, i) =>
        i === stopIndex
          ? { ...stop, activities: [...stop.activities, activity] }
          : stop
      ),
    }));
  };

  const removeActivity = (stopIndex: number, activityIndex: number) => {
    setFormData((prev) => ({
      ...prev,
      stops: prev.stops.map((stop, i) =>
        i === stopIndex
          ? { ...stop, activities: stop.activities.filter((_, ai) => ai !== activityIndex) }
          : stop
      ),
    }));
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()],
      }));
      setNewTag("");
    }
  };

  const removeTag = (tag: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  if (loading) return null;
  if (!user) return null;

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

  if (useAI) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 pt-20">
          <div className="container mx-auto px-4 py-12 max-w-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold mb-2">Générer avec l'IA - Itinéraire Europe</h1>
              <p className="text-muted-foreground">
                Décrivez vos préférences et laissez l'IA créer votre itinéraire à travers l'Europe
              </p>
            </div>

            <Card className="p-6 space-y-6 border-primary/20 shadow-xl">
              {/* Section Itinéraire */}
              <div className="space-y-4 p-4 bg-accent/30 rounded-lg border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="h-5 w-5 text-primary" />
                    <label className="text-sm font-medium">Type d'itinéraire</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm text-muted-foreground">
                      {aiPreferences.isRoundTrip ? "Aller-retour" : "Trajet linéaire"}
                    </label>
                    <Switch
                      checked={aiPreferences.isRoundTrip}
                      onCheckedChange={(checked) =>
                        setAiPreferences({ ...aiPreferences, isRoundTrip: checked })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      {aiPreferences.isRoundTrip ? "Point de départ et d'arrivée" : "Point de départ"}
                    </label>
                    <LocationSearch
                      value={aiPreferences.startLocation}
                      onChange={(value) =>
                        setAiPreferences({ ...aiPreferences, startLocation: value })
                      }
                      placeholder="Rechercher un lieu en Europe"
                    />
                  </div>

                  {!aiPreferences.isRoundTrip && (
                    <div>
                      <label className="text-sm font-medium mb-2 block">
                        Point d'arrivée
                      </label>
                      <LocationSearch
                        value={aiPreferences.endLocation}
                        onChange={(value) =>
                          setAiPreferences({ ...aiPreferences, endLocation: value })
                        }
                        placeholder="Rechercher un lieu en Europe"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Durée du voyage (jours)</Label>
                <Input
                  type="number"
                  min="1"
                  max="30"
                  value={aiPreferences.duration}
                  onChange={(e) =>
                    setAiPreferences((prev) => ({
                      ...prev,
                      duration: parseInt(e.target.value),
                    }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Centres d'intérêt *</Label>
                <div className="flex flex-wrap gap-2">
                  {availableInterests.map((interest) => (
                    <Badge
                      key={interest.label}
                      variant={aiPreferences.interests.includes(interest.label) ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => toggleInterest(interest.label)}
                    >
                      <span className="mr-1">{interest.icon}</span>
                      {interest.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Difficulté</Label>
                <Select
                  value={aiPreferences.difficulty}
                  onValueChange={(value: any) =>
                    setAiPreferences((prev) => ({ ...prev, difficulty: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Facile</SelectItem>
                    <SelectItem value="moderate">Modéré</SelectItem>
                    <SelectItem value="hard">Difficile</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => setUseAI(false)}
                  disabled={aiLoading}
                >
                  Créer manuellement
                </Button>
                <Button
                  onClick={generateWithAI}
                  className="flex-1 gap-2"
                  disabled={aiLoading}
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Génération...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Générer
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 pt-20">
        <div className="container mx-auto px-4 py-12 max-w-7xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Créer un itinéraire
              </h1>
              <p className="text-muted-foreground mt-1">
                Partagez votre parcours préféré au Portugal
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/itineraries")} className="hover:bg-primary/10">
              Annuler
            </Button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_500px] gap-6">
              {/* Carte interactive */}
              <Card className="border-primary/20 shadow-xl bg-card/50 backdrop-blur-sm h-[600px]">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Map className="w-5 h-5 text-primary" />
                    <CardTitle className="text-xl">Carte interactive</CardTitle>
                  </div>
                  <CardDescription>
                    Cliquez sur la carte pour ajouter des étapes
                  </CardDescription>
                </CardHeader>
                <CardContent className="h-[calc(100%-88px)]">
              <MapItineraryCreator
                stops={formData.stops}
                onStopsChange={handleMapStopsChange}
              />
                </CardContent>
              </Card>

              {/* Formulaire */}
              <Card className="border-primary/20 shadow-xl bg-card/50 backdrop-blur-sm max-h-[600px] overflow-y-auto">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl">Détails de l'itinéraire</CardTitle>
                  <CardDescription>
                    Complétez les informations de votre parcours
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Informations générales */}
                  <div className="space-y-4 pb-4 border-b border-border/50">
                    <div className="space-y-2">
                      <Label htmlFor="title">Titre *</Label>
                      <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                        placeholder="ex: Route des vignobles du Douro"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                        placeholder="Décrivez votre itinéraire..."
                        rows={3}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="duration">Durée (jours)</Label>
                        <Input
                          id="duration"
                          type="number"
                          min="1"
                          value={formData.duration_days}
                          onChange={(e) => setFormData((prev) => ({ ...prev, duration_days: parseInt(e.target.value) }))}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="difficulty">Difficulté</Label>
                        <Select
                          value={formData.difficulty}
                          onValueChange={(value: any) => setFormData((prev) => ({ ...prev, difficulty: value }))}
                        >
                          <SelectTrigger id="difficulty">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="easy">Facile</SelectItem>
                            <SelectItem value="medium">Modéré</SelectItem>
                            <SelectItem value="hard">Difficile</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {formData.total_driving_hours && (
                      <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-primary" />
                          <span className="font-medium text-primary">Temps de conduite estimé:</span>
                          <span className="font-bold">{formData.total_driving_hours}h</span>
                          <span className="text-muted-foreground text-xs">
                            ({Math.floor(formData.total_driving_hours / 24)}j {formData.total_driving_hours % 24}h)
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Cost Estimate */}
                    {formData.total_distance_km && formData.stops.length > 0 && (() => {
                      const costs = calculateItineraryCosts(
                        formData.total_distance_km,
                        formData.stops,
                        formData.duration_days
                      );
                      return (
                        <Card className="border-primary/20 bg-primary/5">
                          <CardContent className="pt-4 space-y-4">
                            <div className="flex items-center gap-2 font-semibold">
                              <Euro className="h-5 w-5 text-primary" />
                              <span>Estimation des coûts</span>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-3">
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground">Carburant</div>
                                <div className="text-xl font-bold">{costs.fuel}€</div>
                                <div className="text-[10px] text-muted-foreground">{costs.breakdown.fuelDetails}</div>
                              </div>
                              
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground">Péages</div>
                                <div className="text-xl font-bold">{costs.tolls}€</div>
                                <div className="text-[10px] text-muted-foreground space-y-0.5">
                                  {Object.entries(costs.breakdown.tollsByCountry).map(([country, cost]) => (
                                    <div key={country}>{country}: {cost}€</div>
                                  ))}
                                  {Object.keys(costs.breakdown.tollsByCountry).length === 0 && (
                                    <div>Gratuit</div>
                                  )}
                                </div>
                              </div>
                              
                              <div className="space-y-1">
                                <div className="text-xs text-muted-foreground">Aires</div>
                                <div className="text-xl font-bold">{costs.campingSpots}€</div>
                                <div className="text-[10px] text-muted-foreground">{costs.breakdown.campingDetails}</div>
                              </div>
                            </div>
                            
                            <Separator className="my-2" />
                            
                            <div className="flex justify-between items-center">
                              <span className="font-semibold">Total estimé</span>
                              <span className="text-2xl font-bold text-primary">{costs.total}€</span>
                            </div>
                            
                            <p className="text-[10px] text-muted-foreground italic">
                              💡 Estimation indicative basée sur des moyennes. Les coûts réels varient selon la saison et vos choix.
                            </p>
                          </CardContent>
                        </Card>
                      );
                    })()}

                    <div className="space-y-2">
                      <Label>Tags</Label>
                      <div className="flex gap-2">
                        <Input
                          value={newTag}
                          onChange={(e) => setNewTag(e.target.value)}
                          placeholder="ex: Nature, Culture..."
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addTag();
                            }
                          }}
                        />
                        <Button type="button" onClick={addTag} size="sm" variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      {formData.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {formData.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="gap-1">
                              {tag}
                              <button type="button" onClick={() => removeTag(tag)} className="hover:text-destructive">
                                <X className="w-3 h-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Étapes */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        Étapes ({formData.stops.length})
                      </h3>
                      <Button
                        type="button"
                        onClick={addStop}
                        variant="outline"
                        size="sm"
                        className="gap-2 hover:bg-primary/10 hover:border-primary"
                      >
                        <Plus className="w-4 h-4" />
                        Ajouter
                      </Button>
                    </div>

                    {formData.stops.map((stop, stopIndex) => (
                      <Card key={stopIndex} className="relative border-l-4 border-l-primary/50 hover:border-l-primary transition-colors bg-muted/30">
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-2">
                              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                                {stopIndex + 1}
                              </span>
                              <CardTitle className="text-sm font-semibold">
                                {stop.place_name || `Étape ${stopIndex + 1}`}
                              </CardTitle>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeStop(stopIndex)}
                              className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-3 pt-2">
                          <div className="space-y-1.5">
                            <Label htmlFor={`place-${stopIndex}`} className="text-xs">Lieu</Label>
                            <Input
                              id={`place-${stopIndex}`}
                              placeholder="ex: Porto"
                              value={stop.place_name}
                              onChange={(e) => updateStop(stopIndex, "place_name", e.target.value)}
                              required
                              className="border-border/50 focus:border-primary text-sm h-8"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`desc-${stopIndex}`} className="text-xs">Description</Label>
                            <Textarea
                              id={`desc-${stopIndex}`}
                              placeholder="Décrivez cette étape..."
                              value={stop.description}
                              onChange={(e) => updateStop(stopIndex, "description", e.target.value)}
                              rows={2}
                              className="border-border/50 focus:border-primary resize-none text-sm min-h-[60px]"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <Label htmlFor={`lat-${stopIndex}`} className="text-xs">Latitude</Label>
                              <Input
                                id={`lat-${stopIndex}`}
                                type="number"
                                step="0.000001"
                                placeholder="38.7223"
                                value={stop.latitude || ""}
                                onChange={(e) => updateStop(stopIndex, "latitude", parseFloat(e.target.value))}
                                required
                                className="border-border/50 focus:border-primary text-sm h-8"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`lng-${stopIndex}`} className="text-xs">Longitude</Label>
                              <Input
                                id={`lng-${stopIndex}`}
                                type="number"
                                step="0.000001"
                                placeholder="-9.1393"
                                value={stop.longitude || ""}
                                onChange={(e) => updateStop(stopIndex, "longitude", parseFloat(e.target.value))}
                                required
                                className="border-border/50 focus:border-primary text-sm h-8"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <Label htmlFor={`duration-${stopIndex}`} className="flex items-center gap-1.5 text-xs">
                              <Clock className="w-3 h-3" />
                              Durée suggérée (heures)
                            </Label>
                            <Input
                              id={`duration-${stopIndex}`}
                              type="number"
                              min="1"
                              placeholder="2"
                              value={stop.suggested_duration_hours || ""}
                              onChange={(e) => updateStop(stopIndex, "suggested_duration_hours", parseInt(e.target.value))}
                              className="border-border/50 focus:border-primary text-sm h-8"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label className="flex items-center gap-1.5 text-xs">
                              <Tag className="w-3 h-3" />
                              Activités
                            </Label>
                            <div className="flex gap-2">
                              <Input
                                placeholder="ex: Visite guidée"
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    const input = e.currentTarget;
                                    if (input.value.trim()) {
                                      addActivity(stopIndex, input.value.trim());
                                      input.value = "";
                                    }
                                  }
                                }}
                                className="border-border/50 focus:border-primary text-sm h-8"
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                                  if (input.value.trim()) {
                                    addActivity(stopIndex, input.value.trim());
                                    input.value = "";
                                  }
                                }}
                                className="hover:bg-primary/10 hover:border-primary shrink-0 h-8 px-2"
                              >
                                <Plus className="w-3 h-3" />
                              </Button>
                            </div>
                            {stop.activities && stop.activities.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {stop.activities.map((activity, actIndex) => (
                                  <Badge
                                    key={actIndex}
                                    variant="secondary"
                                    className="gap-1 pr-0.5 bg-primary/10 hover:bg-primary/20 text-primary border-primary/20 text-xs h-6"
                                  >
                                    {activity}
                                    <button
                                      type="button"
                                      onClick={() => removeActivity(stopIndex, actIndex)}
                                      className="hover:bg-primary/20 rounded-full p-0.5"
                                    >
                                      <X className="w-2.5 h-2.5" />
                                    </button>
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>

                          {stop.camping_spots && stop.camping_spots.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-border/30">
                              <Label className="text-xs font-semibold text-primary flex items-center gap-1.5">
                                🚐 Aires de camping-car recommandées
                              </Label>
                              <div className="space-y-1.5">
                                {stop.camping_spots.map((spot, spotIndex) => (
                                  <div
                                    key={spotIndex}
                                    className="p-2 bg-accent/50 rounded border border-border/50 text-xs"
                                  >
                                    <div className="font-medium">{spot.name}</div>
                                    <div className="text-muted-foreground mt-0.5">
                                      <span className="inline-flex items-center gap-1">
                                        <Badge variant="outline" className="text-[10px] h-4 px-1">
                                          {spot.type}
                                        </Badge>
                                        {spot.services}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}

                    {formData.stops.length === 0 && (
                      <Card className="border-dashed border-2 border-primary/30 bg-primary/5">
                        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
                          <MapPin className="w-10 h-10 text-primary/50 mb-3" />
                          <p className="text-sm text-muted-foreground mb-3">
                            Cliquez sur la carte pour ajouter des étapes
                          </p>
                          <Button
                            type="button"
                            onClick={addStop}
                            variant="outline"
                            size="sm"
                            className="gap-2 hover:bg-primary/10 hover:border-primary"
                          >
                            <Plus className="w-3 h-3" />
                            Ajouter manuellement
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t border-border/50">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => navigate("/itineraries")}
                      className="flex-1 hover:bg-muted h-9"
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      disabled={isPending}
                      className="flex-1 gap-2 bg-gradient-to-r from-primary via-primary/90 to-primary/80 hover:shadow-lg transition-all h-9"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Création...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          Créer l'itinéraire
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default CreateItinerary;
