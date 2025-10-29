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
  const { user } = useAuth();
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

  const [aiPreferences, setAiPreferences] = useState({
    duration_days: 7,
    interests: [] as string[],
    difficulty: "moderate",
  });

  const availableInterests = ["Nature", "Culture", "Plage", "Montagne", "Gastronomie", "Aventure"];

  useEffect(() => {
    if (!user) {
      navigate("/auth");
    }
  }, [user, navigate]);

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
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de générer l'itinéraire",
      });
    } finally {
      setIsGenerating(false);
    }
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
          latitude: 0,
          longitude: 0,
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
                          placeholder="Nom du lieu"
                          value={stop.place_name}
                          onChange={(e) => {
                            const newStops = [...formData.stops];
                            newStops[index].place_name = e.target.value;
                            setFormData((prev) => ({ ...prev, stops: newStops }));
                          }}
                        />
                        <Textarea
                          placeholder="Description"
                          value={stop.description}
                          onChange={(e) => {
                            const newStops = [...formData.stops];
                            newStops[index].description = e.target.value;
                            setFormData((prev) => ({ ...prev, stops: newStops }));
                          }}
                          rows={2}
                        />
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
