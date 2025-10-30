import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useCreateItinerary } from "@/hooks/useItineraries";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Sparkles, Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CreateItinerary = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();
  const { toast } = useToast();
  const { mutate: createItinerary, isPending } = useCreateItinerary();

  const [useAI, setUseAI] = useState(searchParams.get("ai") === "true");
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration_days: 7,
    difficulty: "moderate",
    tags: [] as string[],
    is_public: true,
    stops: [] as Array<{
      place_name: string;
      description: string;
      latitude: number;
      longitude: number;
      stop_order: number;
      suggested_duration_hours: number;
      activities: string[];
    }>,
  });

  const [newTag, setNewTag] = useState("");
  const [newActivity, setNewActivity] = useState<{ [key: number]: string }>({});

  const [aiPreferences, setAiPreferences] = useState({
    duration_days: 7,
    interests: [] as string[],
    difficulty: "moderate",
  });

  const availableInterests = ["Nature", "Culture", "Plage", "Montagne", "Gastronomie", "Aventure"];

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
    if (aiPreferences.interests.length === 0) {
      toast({
        variant: "destructive",
        title: "Sélectionnez au moins un intérêt",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke("generate-itinerary", {
        body: {
          preferences: aiPreferences,
        },
      });

      if (error) throw error;

      setFormData({
        title: data.title,
        description: data.description,
        duration_days: data.duration_days,
        difficulty: data.difficulty,
        tags: data.tags || [],
        is_public: true,
        stops: data.stops,
      });

      setUseAI(false);
      toast({
        title: "Itinéraire généré !",
        description: "Vous pouvez maintenant personnaliser votre itinéraire.",
      });
    } catch (error: any) {
      console.error("Error generating itinerary:", error);
      
      let errorMessage = error.message || "Impossible de générer l'itinéraire";
      
      // Handle specific error codes from Lovable AI
      if (error.message?.includes("429") || error.message?.includes("rate limit")) {
        errorMessage = "Trop de requêtes. Veuillez réessayer dans quelques instants.";
      } else if (error.message?.includes("402") || error.message?.includes("credit")) {
        errorMessage = "Crédit insuffisant. Veuillez ajouter des crédits à votre compte.";
      }
      
      toast({
        variant: "destructive",
        title: "Erreur",
        description: errorMessage,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const validateGPS = (lat: number, lon: number): boolean => {
    // Portugal bounds: lat 36.96-42.15, lon -9.5 to -6.18
    return lat >= 36.96 && lat <= 42.15 && lon >= -9.5 && lon <= -6.18;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.description) {
      toast({
        variant: "destructive",
        title: "Champs requis",
        description: "Veuillez remplir tous les champs obligatoires",
      });
      return;
    }

    if (formData.stops.length < 2) {
      toast({
        variant: "destructive",
        title: "Étapes manquantes",
        description: "Ajoutez au moins 2 étapes à votre itinéraire",
      });
      return;
    }

    // Validate all stops have required data
    for (let i = 0; i < formData.stops.length; i++) {
      const stop = formData.stops[i];
      
      if (!stop.place_name || !stop.description) {
        toast({
          variant: "destructive",
          title: "Étape incomplète",
          description: `L'étape ${i + 1} doit avoir un nom et une description`,
        });
        return;
      }

      if (!validateGPS(stop.latitude, stop.longitude)) {
        toast({
          variant: "destructive",
          title: "Coordonnées GPS invalides",
          description: `L'étape ${i + 1} doit avoir des coordonnées GPS valides au Portugal`,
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
          place_name: "",
          description: "",
          latitude: 39.5, // Center of Portugal as default
          longitude: -8.0,
          stop_order: prev.stops.length + 1,
          suggested_duration_hours: 2,
          activities: [],
        },
      ],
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

  const addActivityToStop = (stopIndex: number) => {
    const activity = newActivity[stopIndex]?.trim();
    if (activity) {
      const newStops = [...formData.stops];
      newStops[stopIndex].activities = [...newStops[stopIndex].activities, activity];
      setFormData((prev) => ({ ...prev, stops: newStops }));
      setNewActivity((prev) => ({ ...prev, [stopIndex]: "" }));
    }
  };

  const removeActivityFromStop = (stopIndex: number, activityIndex: number) => {
    const newStops = [...formData.stops];
    newStops[stopIndex].activities = newStops[stopIndex].activities.filter(
      (_, i) => i !== activityIndex
    );
    setFormData((prev) => ({ ...prev, stops: newStops }));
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

  if (loading) return null;
  if (!user) return null;

  if (useAI) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <section className="py-12">
            <div className="container mx-auto px-4 max-w-2xl">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h1 className="mb-2">Générer un itinéraire avec l'IA</h1>
                <p className="text-muted-foreground">
                  Décrivez vos préférences et laissez l'IA créer un itinéraire personnalisé
                </p>
              </div>

              <Card className="p-6 space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Durée du voyage (jours)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="30"
                    value={aiPreferences.duration_days}
                    onChange={(e) =>
                      setAiPreferences((prev) => ({
                        ...prev,
                        duration_days: parseInt(e.target.value),
                      }))
                    }
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Centres d'intérêt *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {availableInterests.map((interest) => (
                      <Badge
                        key={interest}
                        variant={
                          aiPreferences.interests.includes(interest) ? "default" : "outline"
                        }
                        className="cursor-pointer"
                        onClick={() => toggleInterest(interest)}
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Difficulté</label>
                  <Select
                    value={aiPreferences.difficulty}
                    onValueChange={(value) =>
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
                    disabled={isGenerating}
                  >
                    Créer manuellement
                  </Button>
                  <Button
                    onClick={generateWithAI}
                    className="flex-1"
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Génération...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Générer
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        <section className="py-12">
          <div className="container mx-auto px-4 max-w-3xl">
            <div className="mb-8">
              <h1 className="mb-2">Créer un itinéraire</h1>
              <p className="text-muted-foreground">
                Partagez votre parcours avec la communauté Nomadly
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <Card className="p-6 space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Titre *</label>
                  <Input
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Ex: Route des vignobles du Douro"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Description *</label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, description: e.target.value }))
                    }
                    placeholder="Décrivez votre itinéraire..."
                    rows={4}
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Durée (jours)</label>
                    <Input
                      type="number"
                      min="1"
                      value={formData.duration_days}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          duration_days: parseInt(e.target.value),
                        }))
                      }
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Difficulté</label>
                    <Select
                      value={formData.difficulty}
                      onValueChange={(value) =>
                        setFormData((prev) => ({ ...prev, difficulty: value }))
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
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tags</label>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        placeholder="Ex: Nature, Plage, Culture..."
                        onKeyPress={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                      />
                      <Button type="button" onClick={addTag} size="sm">
                        Ajouter
                      </Button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag) => (
                          <Badge key={tag} variant="secondary">
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="ml-2 hover:text-destructive"
                            >
                              ×
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_public"
                    checked={formData.is_public}
                    onCheckedChange={(checked) =>
                      setFormData((prev) => ({ ...prev, is_public: checked as boolean }))
                    }
                  />
                  <label htmlFor="is_public" className="text-sm">
                    Rendre cet itinéraire public
                  </label>
                </div>
              </Card>

              {/* Stops */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">
                    Étapes ({formData.stops.length})
                  </h2>
                  <Button type="button" onClick={addStop} size="sm">
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter une étape
                  </Button>
                </div>

                <div className="space-y-4">
                  {formData.stops.map((stop, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="font-medium">Étape {index + 1}</h3>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeStop(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="space-y-3">
                        <Input
                          placeholder="Nom du lieu *"
                          value={stop.place_name}
                          onChange={(e) => {
                            const newStops = [...formData.stops];
                            newStops[index].place_name = e.target.value;
                            setFormData((prev) => ({ ...prev, stops: newStops }));
                          }}
                          required
                        />
                        <Textarea
                          placeholder="Description *"
                          value={stop.description}
                          onChange={(e) => {
                            const newStops = [...formData.stops];
                            newStops[index].description = e.target.value;
                            setFormData((prev) => ({ ...prev, stops: newStops }));
                          }}
                          rows={2}
                          required
                        />
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Latitude * (36.96-42.15)
                            </label>
                            <Input
                              type="number"
                              step="0.000001"
                              placeholder="Ex: 39.557191"
                              value={stop.latitude}
                              onChange={(e) => {
                                const newStops = [...formData.stops];
                                newStops[index].latitude = parseFloat(e.target.value) || 0;
                                setFormData((prev) => ({ ...prev, stops: newStops }));
                              }}
                              min="36.96"
                              max="42.15"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">
                              Longitude * (-9.5 à -6.18)
                            </label>
                            <Input
                              type="number"
                              step="0.000001"
                              placeholder="Ex: -8.840735"
                              value={stop.longitude}
                              onChange={(e) => {
                                const newStops = [...formData.stops];
                                newStops[index].longitude = parseFloat(e.target.value) || 0;
                                setFormData((prev) => ({ ...prev, stops: newStops }));
                              }}
                              min="-9.5"
                              max="-6.18"
                              required
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Durée suggérée (heures) *
                          </label>
                          <Input
                            type="number"
                            min="0.5"
                            step="0.5"
                            value={stop.suggested_duration_hours}
                            onChange={(e) => {
                              const newStops = [...formData.stops];
                              newStops[index].suggested_duration_hours = parseFloat(e.target.value) || 2;
                              setFormData((prev) => ({ ...prev, stops: newStops }));
                            }}
                            required
                          />
                        </div>

                        <div>
                          <label className="text-xs text-muted-foreground mb-1 block">
                            Activités *
                          </label>
                          <div className="space-y-2">
                            <div className="flex gap-2">
                              <Input
                                placeholder="Ex: Randonnée, Visite..."
                                value={newActivity[index] || ""}
                                onChange={(e) =>
                                  setNewActivity((prev) => ({ ...prev, [index]: e.target.value }))
                                }
                                onKeyPress={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    addActivityToStop(index);
                                  }
                                }}
                              />
                              <Button
                                type="button"
                                onClick={() => addActivityToStop(index)}
                                size="sm"
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                            {stop.activities.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {stop.activities.map((activity, actIndex) => (
                                  <Badge key={actIndex} variant="outline">
                                    {activity}
                                    <button
                                      type="button"
                                      onClick={() => removeActivityFromStop(index, actIndex)}
                                      className="ml-2 hover:text-destructive"
                                    >
                                      ×
                                    </button>
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          💡 Astuce : Obtenez les coordonnées GPS sur{" "}
                          <a
                            href="https://www.google.com/maps"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            Google Maps
                          </a>
                          {" "}en cliquant droit sur un lieu
                        </p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => navigate("/itineraries")}
                >
                  Annuler
                </Button>
                <Button type="submit" className="flex-1" disabled={isPending}>
                  {isPending ? "Création..." : "Créer l'itinéraire"}
                </Button>
              </div>
            </form>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default CreateItinerary;
