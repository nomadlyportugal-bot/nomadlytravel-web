import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useCampervan } from "@/hooks/useCampervans";
import { useCampervanOptions } from "@/hooks/useCampervanOptions";
import { useCampervanPhotos } from "@/hooks/useCampervanPhotos";
import { useCreateBooking } from "@/hooks/useCreateBooking";
import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { useReviews, useCampervanRating, useCanReview } from "@/hooks/useReviews";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/hooks/use-toast";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { DetailedReviewForm } from "@/components/reviews/DetailedReviewForm";
import { ReviewsList } from "@/components/reviews/ReviewsList";
import { PhotoGallery } from "@/components/campervans/PhotoGallery";
import { Campervan3DViewer } from "@/components/campervans/Campervan3DViewer";
import { EliteBadge } from "@/components/campervans/EliteBadge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, Fuel, Gauge, Users, MapPin, Star, Calendar as CalendarIcon, MessageSquare, ArrowLeft, Share2, Heart, Play, Maximize2, Rotate3d, ShoppingBag, CheckCircle2, Bell, MessageCircle } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";

const CampervanDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: campervanData, isLoading, error } = useCampervan(id || "");

  // 🛡️ EMERGENCY LOCK: Force all vehicles to showcase mode for the simulation phase
  const campervan = campervanData ? { ...campervanData, is_showcase: true } : null;
  const { options, isLoading: optionsLoading } = useCampervanOptions(id);
  const { data: photos = [] } = useCampervanPhotos(id);
  const { mutate: createBooking, isPending } = useCreateBooking();
  const { data: reviews = [], isLoading: reviewsLoading } = useReviews(id || "");
  const { averageRating, reviewCount } = useCampervanRating(id || "");
  const { data: canReviewData } = useCanReview(id || "");
  const { isFavorite, toggleFavorite, isToggling } = useFavorites();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const { createConversation, getOrCreateConversation, isCreating: isCreatingConversation } = useConversations(user?.id);
  const [isContacting, setIsContacting] = useState(false);
  const { toast } = useToast();


  // Build ultra-detailed structured data for AI engines
  const structuredData = campervan ? {
    "@context": "https://schema.org",
    "@type": "Car",
    "name": campervan.name,
    "description": campervan.description || `Location de camping-car ${campervan.brand} ${campervan.model} à ${campervan.location_city}, Portugal. Parfait pour un road trip en toute liberté.`,
    "brand": {
      "@type": "Brand",
      "name": campervan.brand
    },
    "model": campervan.model,
    "vehicleSeatingCapacity": campervan.capacity,
    "bodyType": "Campervan",
    "productionDate": campervan.year.toString(),
    "image": photos.length > 0 ? photos.map(p => p.photo_url) : [campervan.main_photo_url],
    "offers": {
      "@type": "Offer",
      "price": campervan.price_per_day,
      "priceCurrency": "EUR",
      "availability": "https://schema.org/InStock",
      "validFrom": new Date().toISOString(),
      "url": window.location.href,
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": campervan.price_per_day,
        "priceCurrency": "EUR",
        "unitText": "DAY"
      },
      "seller": {
        "@type": "Organization",
        "name": "Nomadly",
        "url": "https://nomadlytravel.com"
      }
    },
    "location": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": campervan.location_city,
        "addressCountry": "PT"
      }
    },
    // AI Content: Amenity Features
    "amenityFeature": options.map(opt => ({
      "@type": "LocationFeatureSpecification",
      "name": opt.feature_name,
      "value": opt.feature_value || true
    })),
    // Only include aggregateRating if there are reviews
    ...(reviewCount > 0 && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": averageRating.toString(),
        "reviewCount": reviewCount.toString(),
        "bestRating": "5",
        "worstRating": "1"
      },
      "review": reviews.slice(0, 5).map(r => ({
        "@type": "Review",
        "reviewRating": {
          "@type": "Rating",
          "ratingValue": r.rating.toString()
        },
        "author": {
          "@type": "Person",
          "name": r.reviewer?.first_name || "Voyageur Nomadly"
        },
        "reviewBody": r.comment
      }))
    })
  } : null;

  const calculateTotalPrice = () => {
    if (!dateRange?.from || !dateRange?.to || !campervan) return 0;
    const days = Math.ceil(
      (dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)
    );
    const basePrice = days * campervan.price_per_day;
    const optionsPrice = selectedOptions.reduce((sum, optionId) => {
      const option = options.find(o => o.id === optionId);
      return sum + (option?.is_paid ? (option.price_per_day * days) : 0);
    }, 0);
    return basePrice + optionsPrice;
  };

  const handleBooking = () => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (!dateRange?.from || !dateRange?.to || !id || !campervan) {
      return;
    }

    createBooking({
      campervan_id: id,
      start_date: dateRange.from.toISOString().split("T")[0],
      end_date: dateRange.to.toISOString().split("T")[0],
      total_price: calculateTotalPrice(),
      selected_options: selectedOptions,
    });
  };

  const handleContactOwner = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }

    if (!campervan?.owner_id) {
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Propriétaire non trouvé",
      });
      return;
    }

    if (user.id === campervan.owner_id) {
      toast({
        title: "C'est votre annonce",
        description: "Vous ne pouvez pas vous envoyer de message à vous-même.",
      });
      return;
    }

    setIsContacting(true);
    try {
      const convId = await getOrCreateConversation(campervan.owner_id);
      if (convId) {
        navigate(`/messages?conversation=${convId}`);
      }
    } catch (err) {
      console.error("Error starting conversation:", err);
    } finally {
      setIsContacting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6">
            <Skeleton className="h-96 w-full mb-8" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="h-12 w-3/4" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
              <div className="lg:col-span-1">
                <Skeleton className="h-96 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !campervan) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="container mx-auto px-4 py-6">
            <div className="text-center">
              <h1 className="mb-4">Camping-car non trouvé</h1>
              <p className="text-muted-foreground mb-8">
                Ce camping-car n'existe pas ou n'est plus disponible.
              </p>
              <Button onClick={() => navigate("/campervans")}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour au catalogue
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {campervan && (
        <SEOHead
          title={`Location ${campervan.name} - ${campervan.brand} ${campervan.model} à ${campervan.location_city}`}
          description={`Louez un ${campervan.brand} ${campervan.model} (${campervan.year}) à ${campervan.location_city} dès ${campervan.price_per_day}€/jour. Camping-car ${campervan.capacity} personnes, équipé, assurance incluse. Réservez en ligne.`}
          keywords={`location ${campervan.brand}, louer ${campervan.model}, camping-car ${campervan.location_city}, location camping-car ${campervan.capacity} personnes, ${campervan.name}`}
          canonicalUrl={`/campervans/${id}`}
          ogImage={campervan.main_photo_url || undefined}
          ogType="product"
          structuredData={structuredData}
        />
      )}
      <Navbar />
      <main className="flex-1">
        {/* Photo Gallery */}
        <section className="relative h-96 md:h-[500px] bg-muted">
          <PhotoGallery
            mainPhoto={campervan.main_photo_url}
            photos={photos}
            alt={campervan.name}
          />
          <Button
            variant="secondary"
            size="sm"
            className="absolute top-4 left-4 z-10"
            onClick={() => navigate("/campervans")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Retour
          </Button>
          {id && user && (
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-4 right-4 z-10"
              onClick={() => toggleFavorite(id)}
              disabled={isToggling}
            >
              <Heart
                className={`h-5 w-5 ${isFavorite(id) ? "fill-red-500 text-red-500" : ""}`}
              />
            </Button>
          )}
        </section>

        <div className="container mx-auto px-4 py-6">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-medium">
                      {campervan.brand}
                    </Badge>
                    {campervan.is_featured && (
                      <Badge className="bg-amber-500 text-white border-none">
                        <Star className="h-3 w-3 mr-1 fill-white" />
                        Coups de cœur
                      </Badge>
                    )}
                    {campervan.is_for_sale && campervan.sale_price && (
                      <Badge className="bg-amber-500 text-white border-none shadow-sm">
                        À VENDRE
                      </Badge>
                    )}
                    {campervan.is_fleet && (
                      <Badge className="bg-primary text-white border-none shadow-sm">
                        FLOTTE NOMADLY
                      </Badge>
                    )}
                  </div>
                  {campervan.is_elite_host && <EliteBadge className="mb-2" />}
                  <h1 className="text-xl md:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
                    {campervan.name}
                  </h1>

                  {/* Price - always below title, never overflows */}
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-1">
                    <span className="text-2xl font-black text-primary">{campervan.price_per_day}€</span>
                    <span className="text-muted-foreground text-sm font-medium">/ jour</span>
                    <Badge variant="outline" className="ml-2 bg-green-500/10 text-green-600 border-green-200 text-[10px] font-bold py-0 h-5">
                      0% COMMISSION
                    </Badge>
                    {campervan.is_for_sale && campervan.sale_price && (
                      <span className="text-sm font-semibold text-green-600 ml-1">
                        · Vente : {campervan.sale_price.toLocaleString()}€
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-6 p-4 rounded-2xl bg-muted/30 border border-muted/50 backdrop-blur-sm">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <div className="p-1.5 rounded-lg bg-background shadow-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                    </div>
                    <span>{campervan.location_city}, {campervan.location_country}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <div className="p-1.5 rounded-lg bg-background shadow-sm">
                      <Users className="h-4 w-4 text-primary" />
                    </div>
                    <span>{campervan.capacity} personnes</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <div className="p-1.5 rounded-lg bg-background shadow-sm">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 border-none" />
                    </div>
                    {reviewCount > 0 ? (
                      <span className="flex items-center gap-1">
                        {averageRating} <span className="text-muted-foreground">({reviewCount} avis)</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Aucun avis</span>
                    )}
                  </div>
                </div>
              </div>

              <Card className="p-5">
                <h2 className="text-lg font-bold mb-3">Description du Véhicule</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                  {campervan.description ||
                    `Découvrez ce magnifique camping-car ${campervan.brand} ${campervan.model}, parfait pour vos aventures au Portugal. Véhicule ${campervan.year} entièrement équipé et prêt à partir pour votre prochaine escapade. Capacité ${campervan.capacity} personnes avec tout le confort nécessaire.`}
                </p>
              </Card>

              {/* Visite 3D Inline */}
              {campervan.virtual_tour_url && (
                <Card className="p-5 overflow-hidden">
                  <div className="flex items-center gap-2 mb-4">
                    <Rotate3d className="w-6 h-6 text-primary" />
                    <h2 className="text-lg font-bold">Visite Virtuelle 3D</h2>
                  </div>
                  {(campervan.virtual_tour_url.toLowerCase().split('?')[0].endsWith('.usdz') || campervan.virtual_tour_url.toLowerCase().split('?')[0].endsWith('.glb')) ? (
                    <Campervan3DViewer modelUrl={campervan.virtual_tour_url} />
                  ) : (
                    <div className="w-full h-[400px] md:h-[500px] rounded-xl overflow-hidden shadow-sm border border-border">
                      <iframe
                        src={campervan.virtual_tour_url}
                        className="w-full h-full border-none"
                        allowFullScreen
                        title="Tour virtuel"
                      />
                    </div>
                  )}
                </Card>
              )}

              {/* Options disponibles */}
              {options.length > 0 && (
                <Card className="p-5">
                  <h2 className="text-lg font-bold mb-3">Options disponibles</h2>
                  <div className="space-y-4">
                    {options.map((option) => (
                      <div key={option.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                        <Checkbox
                          id={option.id}
                          checked={selectedOptions.includes(option.id!)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedOptions([...selectedOptions, option.id!]);
                            } else {
                              setSelectedOptions(selectedOptions.filter(id => id !== option.id));
                            }
                          }}
                        />
                        <div className="flex-1">
                          <label
                            htmlFor={option.id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                          >
                            {option.feature_name}
                          </label>
                          {option.feature_value && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {option.feature_value}
                            </p>
                          )}
                          {option.is_paid && (
                            <Badge variant="secondary" className="mt-2">
                              +{option.price_per_day}€/jour
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Video de présentation */}
              {campervan.video_url && (
                <Card className="p-5">
                  <h2 className="text-lg font-bold mb-3">Vidéo de présentation</h2>
                  <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                    <iframe
                      src={campervan.video_url.replace("watch?v=", "embed/")}
                      className="w-full h-full"
                      allowFullScreen
                      title="Vidéo du camping-car"
                    />
                  </div>
                </Card>
              )}

              {/* Features */}
              <Card className="p-5">
                <h2 className="text-lg font-bold mb-3">Équipements</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Assurance complète</p>
                      <p className="text-sm text-muted-foreground">Incluse</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Fuel className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Carburant</p>
                      <p className="text-sm text-muted-foreground">Diesel</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Gauge className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Kilométrage</p>
                      <p className="text-sm text-muted-foreground">Illimité</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Couchages</p>
                      <p className="text-sm text-muted-foreground">
                        {campervan.capacity} personnes
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Reviews Section */}
              <Card className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold">Avis des voyageurs</h2>
                  {reviewCount > 0 && (
                    <div className="flex items-center gap-2">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold">{averageRating}</span>
                      <span className="text-muted-foreground">({reviewCount})</span>
                    </div>
                  )}
                </div>

                {canReviewData?.canReview && !showReviewForm && (
                  <Button
                    variant="outline"
                    className="w-full mb-4"
                    onClick={() => setShowReviewForm(true)}
                  >
                    Laisser un avis
                  </Button>
                )}

                {showReviewForm && canReviewData?.bookingId && id && (
                  <div className="mb-6">
                    <DetailedReviewForm
                      bookingId={canReviewData.bookingId}
                      campervanId={id}
                      hostId={campervan.owner_id || ""}
                      onSuccess={() => setShowReviewForm(false)}
                    />
                  </div>
                )}

                <ReviewsList reviews={reviews} />
              </Card>
            </div>

            {/* Booking Sidebar */}
            {/* Booking Sidebar */}
            <div className="lg:col-span-1 mt-8 lg:mt-0">
              <Card className="p-5 lg:sticky lg:top-[calc(6rem+env(safe-area-inset-top,0px))]">
                {campervan.is_showcase ? (
                  <>
                    <div className="text-center space-y-4">
                      <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 px-4 py-2 rounded-full text-sm font-medium">
                        ✨ Véhicule vitrine
                      </div>
                      <h3 className="text-xl font-bold">Bientôt disponible</h3>
                      <p className="text-muted-foreground text-sm">
                        Ce véhicule sera prochainement disponible à la location sur Nomadly.
                        Inscrivez-vous pour être notifié dès son ouverture !
                      </p>
                      <div className="pt-2 space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">À partir de</span>
                          <span className="font-bold text-primary text-lg">{campervan.price_per_day}€/jour</span>
                        </div>
                        <Button
                          className="w-full font-bold h-12 rounded-2xl shadow-lg border-2"
                          size="lg"
                          variant={user ? "outline" : "default"}
                          onClick={() => {
                            if (user) {
                              toast({
                                title: "Demande enregistrée !",
                                description: "Vous serez informé dès que ce véhicule sera disponible à la location."
                              });
                            } else {
                              navigate("/auth");
                            }
                          }}
                        >
                          {user ? (
                            <><CheckCircle2 className="mr-2 h-5 w-5 text-green-600" /> Intérêt confirmé</>
                          ) : (
                            <><Bell className="mr-2 h-5 w-5" /> Me notifier</>
                          )}
                        </Button>
                        <Button
                          className="w-full font-bold h-12 rounded-2xl shadow-lg border-2"
                          size="lg"
                          variant="ghost"
                          onClick={handleContactOwner}
                          disabled={isContacting}
                        >
                          <MessageCircle className="mr-2 h-5 w-5" />
                          Contacter le propriétaire
                        </Button>
                        {!user && (
                          <p className="text-[10px] text-center text-muted-foreground italic">
                            Réservé aux membres Nomadly. Inscription rapide.
                          </p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-xl font-bold mb-4">Réserver ce véhicule</h3>

                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">
                          Dates de location
                        </label>
                        <div className="flex justify-center -mx-2 sm:mx-0">
                          <Calendar
                            mode="range"
                            selected={dateRange}
                            onSelect={setDateRange}
                            numberOfMonths={1}
                            locale={fr}
                            disabled={{ before: new Date() }}
                            className="rounded-md border bg-background shadow-sm w-full sm:w-auto"
                          />
                        </div>
                      </div>

                      {dateRange?.from && dateRange?.to && (
                        <div className="space-y-2 pt-4 border-t">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Du</span>
                            <span className="font-medium">
                              {format(dateRange.from, "dd MMM yyyy", { locale: fr })}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Au</span>
                            <span className="font-medium">
                              {format(dateRange.to, "dd MMM yyyy", { locale: fr })}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm pt-2">
                            <span className="text-muted-foreground">
                              {Math.ceil(
                                (dateRange.to.getTime() - dateRange.from.getTime()) /
                                (1000 * 60 * 60 * 24)
                              )}{" "}
                              jours × {campervan.price_per_day}€
                            </span>
                            <span className="font-medium">
                              {Math.ceil(
                                (dateRange.to.getTime() - dateRange.from.getTime()) /
                                (1000 * 60 * 60 * 24)
                              ) * campervan.price_per_day}€
                            </span>
                          </div>

                          <div className="flex justify-between font-bold text-lg pt-2 border-t">
                            <span>Total</span>
                            <span className="text-primary">
                              {calculateTotalPrice()}€
                            </span>
                          </div>
                        </div>
                      )}

                      <Button
                        className="w-full"
                        size="lg"
                        onClick={handleBooking}
                        disabled={!dateRange?.from || !dateRange?.to || isPending}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {isPending ? "Réservation..." : "Réserver maintenant"}
                      </Button>

                      <div className="flex items-center justify-center gap-2 py-2 px-3 bg-green-500/5 rounded-lg border border-green-200/50">
                        <Shield className="h-3 w-3 text-green-600" />
                        <span className="text-[10px] font-bold text-green-700 uppercase tracking-tight">0% Frais de plateforme Nomadly</span>
                      </div>

                      <p className="text-xs text-muted-foreground text-center">
                        Vous ne serez pas débité pour le moment
                      </p>

                      <Button
                        variant="outline"
                        className="w-full h-12 rounded-xl mt-2 font-semibold"
                        onClick={handleContactOwner}
                        disabled={isContacting}
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Envoyer un message
                      </Button>
                    </div>
                    {campervan.is_for_sale && campervan.sale_price && (
                      <div className="mt-6 pt-6 border-t border-dashed">
                        <div className="flex items-center gap-2 mb-3">
                          <ShoppingBag className="w-5 h-5 text-amber-600" />
                          <h3 className="text-sm font-bold uppercase tracking-wider text-amber-700">Option Achat</h3>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 mb-4">
                          <p className="text-xs text-amber-700 dark:text-amber-400 mb-1">Prix de vente direct</p>
                          <p className="text-2xl font-black text-amber-600 font-mono tracking-tight">{campervan.sale_price.toLocaleString()}€</p>
                        </div>
                        <Button 
                          variant="outline" 
                          className="w-full border-amber-200 hover:bg-amber-50 text-amber-700"
                          onClick={handleContactOwner}
                          disabled={isContacting || isCreatingConversation}
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          {isCreatingConversation ? "Création..." : "Contacter pour l'achat"}
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CampervanDetail;
