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
import bgImage from "@/assets/road-trip.jpg";
import SEOHead from "@/components/SEOHead";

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
  const { user, loading, signInAnonymously } = useAuth();

  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const { mutate: createItinerary, isPending } = useCreateItinerary();

  const [aiLoading, setAiLoading] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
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
    seo_article: "",
    is_public: true,
  });

  const [magicPrompt, setMagicPrompt] = useState("");

  useEffect(() => {
    const promptParam = searchParams.get("prompt");
    if (promptParam) {
      setMagicPrompt(promptParam);
      parseIntentLive(promptParam);
    }
  }, [searchParams]);

  const [detectedIntent, setDetectedIntent] = useState({
    duration: 7,
    startLocation: "Départ flexible",
    pace: "Équilibré",
    interests: [] as string[],
    style: "Roadtrip classique"
  });

  const parseIntentLive = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // Duration
    const durationMatch = lowerText.match(/(\d+)\s*(jour|nuit|semaine|mois)/);
    let duration = 7;
    if (durationMatch) {
       const val = parseInt(durationMatch[1]);
       if (durationMatch[2] === "semaine") duration = val * 7;
       else if (durationMatch[2] === "mois") duration = val * 30;
       else duration = val;
    } else if (lowerText.includes("weekend") || lowerText.includes("week-end")) {
       duration = 3;
    }

    // Pace
    let pace = "Équilibré";
    if (lowerText.match(/\b(chill|lent|slow|détente|detente|tranquille|repos|zen)\b/)) pace = "Chill & Slow";
    if (lowerText.match(/\b(rapide|intense|speed|express|sportif|découverte)\b/)) pace = "Intense";

    // Interests & Style
    const interests = [];
    let style = "Roadtrip classique";
    if (lowerText.match(/\b(surf|plages?|oc[eé]ans?|mers?|c[oô]tes?|littoral)\b/)) { interests.push("Océan & Plage"); style = "Roadtrip Côtier"; }
    if (lowerText.match(/\b(montagnes?|alpes|pyr[eé]n[eé]es|rando|randonn[eé]e|sommets?|lacs?)\b/)) { interests.push("Montagne"); style = "Aventure Alpine"; }
    if (lowerText.match(/\b(vins?|vignobles?|d[eé]gustations?|caves?)\b/)) interests.push("Vignobles");
    if (lowerText.match(/\b(familles?|enfants?|kids)\b/)) interests.push("En Famille");
    if (lowerText.match(/\b(sauvage|natures?|for[eê]ts?|bivouacs?)\b/)) { interests.push("Nature"); style = "Into the Wild"; }
    if (lowerText.match(/\b(cultures?|patrimoines?|ch[aâ]teaux?|histoires?|villes?)\b/)) interests.push("Culture");

    // Location (very basic heuristical matching)
    let startLocation = "Départ flexible";
    const locMatch = lowerText.match(/depuis\s+([a-zA-Zéèàôîïê\s\-]+)/) || lowerText.match(/au départ de\s+([a-zA-Zéèàôîïê\s\-]+)/) || lowerText.match(/vers\s+([a-zA-Zéèàôîïê\s\-]+)/);
    if (locMatch && locMatch[1]) {
       startLocation = locMatch[1].trim().split(/(\s|,|\.)/)[0];
       startLocation = startLocation.charAt(0).toUpperCase() + startLocation.slice(1);
    } else {
       const enMatch = lowerText.match(/en\s+([a-z0-9éèàôîïê\s\-]+)/) || lowerText.match(/à\s+([a-z0-9éèàôîïê\s\-]+)/) || lowerText.match(/au\s+([a-z0-9éèàôîïê\s\-]+)/);
       if (enMatch && enMatch[1]) {
           let word = enMatch[1].trim().split(/(\s|,|\.)/)[0];
           if (word.length > 2) {
             startLocation = word.charAt(0).toUpperCase() + word.slice(1);
           }
       }
    }

    setDetectedIntent({ duration, startLocation, pace, interests, style });
  };

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
     setMagicPrompt(e.target.value);
     if (isGenerated) setIsGenerated(false); // Reset generated timeline on new typing
     parseIntentLive(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      (e.target as HTMLElement).blur();
      generateWithAI();
    }
  };

  /* Guests can create itineraries too */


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
    if (!user || user.is_anonymous) {
      toast({
        title: "Inscription requise",
        description: "Veuillez vous inscrire gratuitement pour utiliser l'IA générative et créer votre itinéraire.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }

    setAiLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-itinerary", {
        body: {
          preferences: {
            magic_prompt: magicPrompt,
            duration_days: detectedIntent.duration,
            start_location: detectedIntent.startLocation !== "Départ flexible" ? detectedIntent.startLocation : "Au choix (voir instruction du voyageur)",
            interests: detectedIntent.interests,
            pace: detectedIntent.pace,
            difficulty: "moderate"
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
        duration_days: data.duration_days || detectedIntent.duration,
        difficulty: data.difficulty || "moderate",
        seo_article: data.seo_article || "",
        tags: data.tags || [],
        stops: data.stops || [],
        total_distance_km: data.total_distance_km || 0,
        total_driving_hours: data.total_driving_hours || 0,
      });

      setIsGenerated(true);
      
    } catch (error: any) {
      console.error("AI Error:", error);
      toast({
        title: "Oh non !",
        description: error.message || "Impossible de parser une logique de voyage sur ce secteur. Soyez plus précis sur le pays.",
        variant: "destructive",
      });
    } finally {
      setAiLoading(false);
    }
  };

  const handleStartGPS = () => {
    if (formData.stops.length === 0) return;
    
    if (!user || user.is_anonymous) {
      toast({
        title: "Inscription requise",
        description: "Veuillez vous inscrire pour utiliser le guidage GPS.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    
    // Encode waypoints as stops=lat,lon;lat,lon
    const stopsString = formData.stops.map(s => `${s.longitude},${s.latitude}`).join(";");
    navigate(`/navigator?stops=${stopsString}`);
    
    toast({
      title: "Lancement du GPS",
      description: "Votre itinéraire complet a été transmis au navigateur.",
    });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.stops.length < 2) {
      toast({
        title: "Itinéraire trop court",
        description: "Ajoutez au moins deux étapes.",
        variant: "destructive",
      });
      return;
    }

    if (!user || user.is_anonymous) {
      toast({
        title: "Inscription requise",
        description: "Veuillez vous inscrire pour sauvegarder cet itinéraire.",
        variant: "destructive",
      });
      navigate("/auth");
      return;
    }
    createItinerary(formData);
  };



  if (loading) return null;


  return (
    <div className="relative min-h-screen bg-black text-white selection:bg-emerald-500/30 font-sans overflow-x-hidden">
        <SEOHead title="Créer un itinéraire | Nomadly" description="Générez votre itinéraire de roadtrip idéal avec notre IA." noIndex={true} />
        {/* Top Navbar */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent pb-10">
           <Navbar />
        </div>
        
        {/* Cinematic Background */}
        <div className="fixed inset-0 z-0 select-none pointer-events-none">
          <img src={bgImage} alt="Journey background" className="w-full h-full object-cover opacity-50 scale-105 animate-[pulse_20s_infinite_alternate]" />
          <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-slate-900/60 to-[#0f172a]/90 backdrop-blur-[2px]"></div>
        </div>

        {/* Main Interface Content */}
        <div className="dark relative z-10 flex flex-col items-center justify-center min-h-screen w-full pt-32 pb-24 px-4 sm:px-6">
          
          {/* Header Title */}
          {!isGenerated && (
            <div className="text-center space-y-4 mb-12 animate-in fade-in slide-in-from-top-8 duration-700">
              <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span className="text-xs font-bold tracking-widest text-emerald-100 uppercase">Noma IA 2.1</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/50">
                Où souhaitez-vous aller ?
              </h1>
              <p className="text-xl text-white/50 font-medium max-w-2xl mx-auto">
                Sélectionnez vos critères. Notre IA génère un voyage exclusif.
              </p>
            </div>
          )}

          {/* Floating Glass Console */}
          <div className="w-full max-w-4xl p-1 rounded-[2.5rem] bg-gradient-to-b from-white/10 to-white/5 shadow-2xl backdrop-blur-2xl ring-1 ring-white/10 animate-in fade-in slide-in-from-bottom-12 duration-1000">
             <div className="bg-[#0f172a]/60 rounded-[2.4rem] p-6 sm:p-10 space-y-10">
                
                {/* Ligne 1: Magic Prompt Area */}
                <div className="relative space-y-4">
                   <Textarea 
                      value={magicPrompt}
                      onChange={handlePromptChange}
                      onKeyDown={handleKeyDown}
                      placeholder="Ex: 10 jours en van de l'Espagne au Portugal, plutôt chill, avec max de surf et de montagne..."
                      className={`w-full text-2xl leading-relaxed md:text-3xl font-medium bg-transparent border-0 ring-0 focus-visible:ring-0 resize-none text-white placeholder:text-white/20 p-2 md:p-6 transition-all duration-700 ${isGenerated ? 'min-h-[100px] text-white/50' : 'min-h-[160px]'}`}
                      autoFocus
                   />
                </div>

                {/* Live Intent Preview Panel (Real-time Interpretation) */}
                {!isGenerated && (
                  <div className="pt-8 border-t border-white/10 animate-in fade-in duration-500">
                     <Label className="text-[11px] text-white/40 font-black uppercase tracking-[0.2em] mb-5 block flex items-center gap-2">
                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
                       Analyse en direct de vos intentions
                     </Label>
                     <div className="flex flex-wrap gap-3">
                        <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 backdrop-blur-md hover:bg-white/10 transition-colors">
                           <span className="opacity-50 text-emerald-400"><Clock className="w-4 h-4" /></span>
                           <span className="font-semibold text-white/90">{detectedIntent.duration} jours</span>
                        </div>
                        <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 backdrop-blur-md hover:bg-white/10 transition-colors">
                           <span className="opacity-50 text-emerald-400"><MapPin className="w-4 h-4" /></span>
                           <span className="font-semibold text-white/90">{detectedIntent.startLocation}</span>
                        </div>
                        <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 backdrop-blur-md hover:bg-white/10 transition-colors">
                           <span className="opacity-50 text-emerald-400"><Sparkles className="w-4 h-4" /></span>
                           <span className="font-semibold text-white/90">{detectedIntent.pace}</span>
                        </div>
                        <div className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 backdrop-blur-md hover:bg-white/10 transition-colors">
                           <span className="opacity-50 text-emerald-400"><Tag className="w-4 h-4" /></span>
                           <span className="font-semibold text-white/90">{detectedIntent.style}</span>
                        </div>
                        {detectedIntent.interests.map(i => (
                            <div key={i} className="px-5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 backdrop-blur-md hover:bg-emerald-500/20 transition-colors">
                               <span className="opacity-80 text-emerald-400 font-bold">+</span>
                               <span className="font-semibold text-emerald-300">{i}</span>
                            </div>
                        ))}
                     </div>
                  </div>
                )}

                {/* Submit Actions */}
                {!isGenerated && (
                  <div className="flex flex-col-reverse sm:flex-row gap-4 pt-6 border-t border-white/10">
                     <Button 
                        variant="ghost"
                        onClick={() => setUseAI(false)}
                        className="sm:w-1/3 h-16 rounded-2xl font-bold text-white/50 hover:text-white hover:bg-white/10"
                     >
                       Faire sans l'IA (Manuel)
                     </Button>
                     <Button 
                        onClick={generateWithAI} 
                        disabled={aiLoading}
                        className="sm:w-2/3 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-xl shadow-[0_0_40px_-10px_rgba(16,185,129,0.8)] hover:shadow-[0_0_60px_-10px_rgba(16,185,129,1)] transition-all duration-500 hover:scale-[1.02]"
                     >
                       {aiLoading ? (
                          <div className="flex items-center gap-3">
                             <Loader2 className="animate-spin w-6 h-6" />
                             <span className="animate-pulse">Matérialisation du voyage en cours...</span>
                          </div>
                       ) : (
                          <div className="flex items-center gap-3">
                             <Sparkles className="w-6 h-6 text-emerald-950" />
                             <span className="tracking-tight text-emerald-950">CRÉER MON ITINÉRAIRE</span>
                          </div>
                       )}
                     </Button>
                  </div>
                )}

                {/* Generative Timeline AI Result */}
                {isGenerated && (
                  <div className="pt-8 border-t border-white/10 animate-in slide-in-from-bottom-8 duration-700">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                       <div>
                          <div className="flex items-center gap-3 mb-4">
                            <Sparkles className="text-emerald-400 w-6 h-6" />
                            <h2 className="text-3xl font-black text-white px-0 ring-0">{formData.title}</h2>
                          </div>
                          <p className="text-emerald-100/70 text-lg leading-relaxed max-w-2xl">{formData.description}</p>
                       </div>
                       
                       {/* Metrics Bar */}
                       <div className="flex md:flex-col flex-wrap gap-3 w-full md:w-auto shrink-0">
                          <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 custom-backdrop-blur">
                             <Clock className="w-5 h-5 text-emerald-400" />
                             <span className="font-bold text-white">{formData.duration_days} jours</span>
                          </div>
                          <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 custom-backdrop-blur">
                             <MapPin className="w-5 h-5 text-emerald-400" />
                             <span className="font-bold text-white">{formData.stops.length} étapes</span>
                          </div>
                          <div className="px-5 py-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 custom-backdrop-blur">
                             <Navigation className="w-5 h-5 text-emerald-400" />
                             <span className="font-bold text-white">{Math.round(formData.total_distance_km)} km</span>
                          </div>
                       </div>
                    </div>

                    {/* Timeline Sequence */}
                    <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[1.4rem] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-[calc(100%-4rem)] before:w-1 before:bg-gradient-to-b before:from-emerald-500/50 before:via-emerald-500/20 before:to-transparent mt-12 mb-12">
                      {formData.stops.map((stop, i) => (
                        <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active animate-in fade-in slide-in-from-bottom-8" style={{ animationDelay: `${i * 150}ms`, animationFillMode: "both" }}>
                          {/* Icon */}
                          <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-[#0f172a] bg-emerald-500 text-slate-900 shadow shadow-emerald-500/50 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 font-black text-lg">
                            {i + 1}
                          </div>
                          {/* Card */}
                          <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-white/5 hover:bg-white/10 transition-colors rounded-3xl p-6 md:p-8 border border-white/10 shadow-2xl backdrop-blur-md">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 mb-4">
                              <h3 className="font-black text-emerald-400 text-xl tracking-wide">{stop.place_name}</h3>
                              <span className="text-white/60 text-xs font-bold px-3 py-1.5 bg-black/40 rounded-lg inline-flex max-w-fit">{stop.suggested_duration_hours}h sur place</span>
                            </div>
                            <p className="text-white/80 text-base leading-relaxed mb-6 font-medium">{stop.description}</p>
                            {stop.activities && stop.activities.length > 0 && (
                              <div className="space-y-3 bg-black/20 p-4 rounded-xl border border-white/5">
                                {stop.activities.map((act: string, j: number) => (
                                  <div key={j} className="flex items-start gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                                    <span className="text-white/90 font-medium">{act}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Final Actions */}
                    <div className="pt-12 flex flex-col sm:flex-row gap-4 border-t border-white/10">
                      <Button onClick={() => setIsGenerated(false)} variant="ghost" className="sm:w-1/3 h-16 rounded-2xl bg-white/5 hover:bg-white/10 text-white font-bold border border-white/10">
                        Ajuster le prompt
                      </Button>
                      <Button onClick={(e) => handleSubmit(e as any)} disabled={isPending} className="sm:w-2/3 h-16 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xl shadow-[0_0_40px_-10px_rgba(16,185,129,0.8)] hover:shadow-[0_0_60px_-10px_rgba(16,185,129,1)] transition-all duration-500 hover:scale-[1.02]">
                        {isPending ? "Sauvegarde en cours..." : "⭐ ENREGISTRER LE VOYAGE"}
                      </Button>
                    </div>

                  </div>
                )}

             </div>
          </div>
        </div>
    </div>
  );
};

export default CreateItinerary;
