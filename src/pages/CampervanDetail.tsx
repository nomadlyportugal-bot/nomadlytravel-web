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
import { useReviews, useCampervanRating, useCanReview } from "@/hooks/useReviews";
import { useFavorites } from "@/hooks/useFavorites";
import { ReviewForm } from "@/components/reviews/ReviewForm";
import { ReviewsList } from "@/components/reviews/ReviewsList";
import { PhotoGallery } from "@/components/campervans/PhotoGallery";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  MapPin,
  Users,
  Calendar as CalendarIcon,
  Star,
  ArrowLeft,
  Shield,
  Fuel,
  Gauge,
  Heart,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { DateRange } from "react-day-picker";

const CampervanDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: campervan, isLoading, error } = useCampervan(id || "");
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

  // Build structured data with real ratings
  const structuredData = campervan ? {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": campervan.name,
    "description": campervan.description || `Location de camping-car ${campervan.brand} ${campervan.model} à ${campervan.location_city}, Portugal`,
    "brand": {
      "@type": "Brand",
      "name": campervan.brand
    },
    "model": campervan.model,
    "vehicleSeatingCapacity": campervan.capacity,
    "productionDate": campervan.year.toString(),
    "image": campervan.main_photo_url,
    "offers": {
      "@type": "Offer",
      "price": campervan.price_per_day,
      "priceCurrency": "EUR",
      "availability": "https://schema.org/InStock",
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": campervan.price_per_day,
        "priceCurrency": "EUR",
        "unitText": "DAY"
      },
      "seller": {
        "@type": "Organization",
        "name": "Nomadly"
      }
    },
    // Only include aggregateRating if there are reviews
    ...(reviewCount > 0 && {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": averageRating.toString(),
        "reviewCount": reviewCount.toString()
      }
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12">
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
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12">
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
      <main className="flex-1 pt-20">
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

        <div className="container mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Header */}
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="mb-2">Location {campervan.name} - {campervan.brand} {campervan.model}</h1>
                    <p className="text-muted-foreground">
                      Camping-car {campervan.year} • {campervan.capacity} personnes • {campervan.location_city}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">
                      {campervan.price_per_day}€
                    </p>
                    <p className="text-sm text-muted-foreground">par jour</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {campervan.location_city}, {campervan.location_country}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    {campervan.capacity} personnes
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    {reviewCount > 0 ? (
                      <span>{averageRating} ({reviewCount} avis)</span>
                    ) : (
                      <span className="text-muted-foreground">Aucun avis</span>
                    )}
                  </div>
                </div>
              </div>

              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Description du Véhicule</h2>
                <p className="text-muted-foreground leading-relaxed">
              {campervan.description ||
                    `Découvrez ce magnifique camping-car ${campervan.brand} ${campervan.model}, parfait pour vos aventures au Portugal. Véhicule ${campervan.year} entièrement équipé et prêt à partir pour votre prochaine escapade. Capacité ${campervan.capacity} personnes avec tout le confort nécessaire.`}
                </p>
              </Card>

              {/* Options disponibles */}
              {options.length > 0 && (
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Options disponibles</h2>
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

              {/* Video et Tour virtuel */}
              {(campervan.video_url || campervan.virtual_tour_url) && (
                <Card className="p-6">
                  <h2 className="text-2xl font-bold mb-4">Découvrez le véhicule</h2>
                  <div className="space-y-6">
                    {campervan.video_url && (
                      <div>
                        <h3 className="font-semibold mb-3">Vidéo de présentation</h3>
                        <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                          <iframe
                            src={campervan.video_url.replace("watch?v=", "embed/")}
                            className="w-full h-full"
                            allowFullScreen
                            title="Vidéo du camping-car"
                          />
                        </div>
                      </div>
                    )}
                    {campervan.virtual_tour_url && (
                      <div>
                        <h3 className="font-semibold mb-3">Tour virtuel 360°</h3>
                        <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                          <iframe
                            src={campervan.virtual_tour_url}
                            className="w-full h-full"
                            allowFullScreen
                            title="Tour virtuel du camping-car"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )}

              {/* Features */}
              <Card className="p-6">
                <h2 className="text-2xl font-bold mb-4">Équipements</h2>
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
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-bold">Avis des voyageurs</h2>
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
                    <ReviewForm
                      bookingId={canReviewData.bookingId}
                      campervanId={id}
                      onSuccess={() => setShowReviewForm(false)}
                    />
                  </div>
                )}

                <ReviewsList reviews={reviews} />
              </Card>
            </div>

            {/* Booking Sidebar */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h3 className="text-xl font-bold mb-4">Réserver ce véhicule</h3>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Dates de location
                    </label>
                    <Calendar
                      mode="range"
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={1}
                      locale={fr}
                      disabled={{ before: new Date() }}
                      className="rounded-md border"
                    />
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
                          {calculateTotalPrice()}€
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

                  <p className="text-xs text-muted-foreground text-center">
                    Vous ne serez pas débité pour le moment
                  </p>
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

export default CampervanDetail;
