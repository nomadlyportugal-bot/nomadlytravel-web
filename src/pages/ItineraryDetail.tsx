import { useParams, useNavigate } from "react-router-dom";
import { isUuid } from "@/lib/slug-utils";

import { useEffect } from "react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useItinerary } from "@/hooks/useItineraries";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

import { generateItinerarySEO } from "@/hooks/useDynamicSEO";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import ItineraryMap from "@/components/ItineraryMap";
import ItineraryPDFPreview from "@/components/ItineraryPDFPreview";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  TrendingUp,
  Clock,
  Heart,
  Share2,
  Navigation
} from "lucide-react";
import { getDifficultyColor, getDifficultyLabel } from "@/lib/itinerary-utils";

const ItineraryDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: itinerary, isLoading } = useItinerary(id || "");
  
  useEffect(() => {
    if (itinerary?.slug && isUuid(id)) {

      navigate(`/itineraries/${itinerary.slug}`, { replace: true });
    }
  }, [itinerary?.slug, id, navigate]);


  
  // Generate dynamic SEO
  const seoData = itinerary ? generateItinerarySEO(itinerary) : null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-96 w-full mb-8" />
            <div className="space-y-4">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-32 w-full" />
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!itinerary) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <div className="container mx-auto px-4 py-12 text-center">
            <h1 className="mb-4">Itinéraire non trouvé</h1>
            <Button onClick={() => navigate("/itineraries")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux itinéraires
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {seoData && (
        <SEOHead
          title={seoData.title}
          description={seoData.description}
          keywords={seoData.keywords}
          canonicalUrl={`/itineraries/${itinerary.slug || id}`}

          ogImage={seoData.ogImage}
          ogType="article"
          structuredData={seoData.structuredData}
        />
      )}
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero */}
        <section className="relative h-96 bg-gradient-to-br from-primary/20 to-primary/5">
          {itinerary.cover_photo_url ? (
            <img
              src={itinerary.cover_photo_url}
              alt={itinerary.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <MapPin className="h-24 w-24 text-primary/40" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 left-4"
            onClick={() => navigate("/itineraries")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
          <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="secondary" size="icon">
              <Heart className="h-4 w-4" />
            </Button>
            <Button variant="secondary" size="icon">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </section>

        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="outline" className={getDifficultyColor(itinerary.difficulty)}>
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {getDifficultyLabel(itinerary.difficulty)}
                  </Badge>
                  <Badge variant="outline">
                    <Calendar className="h-3 w-3 mr-1" />
                    {itinerary.duration_days} jours
                  </Badge>
                  <Badge variant="outline">
                    <MapPin className="h-3 w-3 mr-1" />
                    {itinerary.stops?.length || 0} étapes
                  </Badge>
                  {itinerary.is_featured && (
                    <Badge className="bg-primary">⭐ Recommandé</Badge>
                  )}
                </div>

                <h1 className="mb-4">{itinerary.title}</h1>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  {itinerary.description}
                </p>

                {itinerary.tags && itinerary.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-6">
                    {itinerary.tags.map((tag, idx) => (
                      <Badge key={idx} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Stops */}
              <div>
                <h2 className="text-2xl font-bold mb-6">Étapes de l'itinéraire</h2>
                <div className="space-y-6">
                  {itinerary.stops?.map((stop, index) => (
                    <Card key={stop.id} className="p-6">
                      <div className="flex gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-lg font-bold text-primary">
                              {index + 1}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                             <h3 className="text-xl font-bold">{stop.place_name}</h3>
                             <Button 
                                variant="outline" 
                                size="sm" 
                                className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500 hover:text-white font-bold rounded-full transition-all"
                                onClick={() => {
                                  if (!user || user.is_anonymous) {
                                    toast({
                                      title: "Inscription requise",
                                      description: "Veuillez vous inscrire pour utiliser le guidage GPS.",
                                      variant: "destructive",
                                    });
                                    navigate("/auth");
                                    return;
                                  }
                                  navigate(`/navigator?stops=${stop.longitude},${stop.latitude}`);
                                }}
                             >
                                <Navigation className="w-4 h-4 mr-2" />
                                Naviguer
                             </Button>

                          </div>
                          <p className="text-muted-foreground mb-4">{stop.description}</p>

                          {stop.suggested_duration_hours && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                              <Clock className="h-4 w-4" />
                              <span>Durée suggérée: {stop.suggested_duration_hours}h</span>
                            </div>
                          )}

                          {stop.activities && stop.activities.length > 0 && (
                            <div>
                              <p className="text-sm font-medium mb-2">Activités suggérées:</p>
                              <div className="flex flex-wrap gap-2">
                                {stop.activities.map((activity, idx) => (
                                  <Badge key={idx} variant="outline">
                                    {activity}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Interactive Map */}
              <div>
                <h2 className="text-2xl font-bold mb-4">Carte de l'itinéraire</h2>
                <ItineraryMap stops={itinerary.stops || []} height="600px" />
                <p className="text-xs text-muted-foreground mt-3 text-center">
                  🔵 Étapes de l'itinéraire • 🚐 Aires de camping-car
                </p>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24 space-y-6">
                <div>
                  <h3 className="text-lg font-bold mb-4">Informations</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Durée</span>
                      <span className="font-medium">{itinerary.duration_days} jours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Étapes</span>
                      <span className="font-medium">{itinerary.stops?.length || 0}</span>
                    </div>
                    {itinerary.total_distance_km && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Distance</span>
                        <span className="font-medium">{itinerary.total_distance_km} km</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Difficulté</span>
                      <span className="font-medium">
                        {getDifficultyLabel(itinerary.difficulty)}
                      </span>
                    </div>
                    {itinerary.eco_score && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Score éco</span>
                        <span className="font-medium">{itinerary.eco_score}/10</span>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />
                <div className="space-y-3">
                  <Button 
                    className="w-full bg-primary hover:bg-primary/90 text-white font-bold h-12 rounded-xl shadow-lg border-b-4 border-primary-foreground/20 active:border-b-0 active:translate-y-1 transition-all" 
                    size="lg"
                    onClick={() => {
                      if (!user || user.is_anonymous) {
                        toast({
                          title: "Inscription requise",
                          description: "Veuillez vous inscrire pour utiliser le guidage GPS.",
                          variant: "destructive",
                        });
                        navigate("/auth");
                        return;
                      }
                      navigate(`/navigator?dest=${itinerary.stops?.[0]?.place_name || itinerary.title}`);
                    }}
                  >
                    <Navigation className="mr-2 h-5 w-5 animate-pulse" />
                    Démarrer le Guidage GPS
                  </Button>
                  <Button className="w-full" variant="outline" size="lg">
                    <Heart className="mr-2 h-4 w-4" />
                    Sauvegarder
                  </Button>
                  <ItineraryPDFPreview itinerary={itinerary} />
                  <Button variant="ghost" className="w-full" size="lg">
                    Voir les camping-cars
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ItineraryDetail;
