import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import FAQStructuredData, { seoFAQs } from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Sun, Waves, Car } from "lucide-react";
import { Link } from "react-router-dom";

const CampervansAlgarve = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Filter campervans for Algarve region
  const algarveCities = ["faro", "lagos", "albufeira", "portimão", "portimao", "tavira", "sagres", "algarve", "olhão", "olhao", "vilamoura", "loulé", "loule"];
  
  const algarveCampervans = campervans?.filter(c => 
    algarveCities.some(city => 
      c.location_city?.toLowerCase().includes(city) ||
      c.location_country?.toLowerCase().includes("algarve")
    )
  ) || [];

  // If no Algarve-specific campervans, show all
  const displayCampervans = algarveCampervans.length > 0 ? algarveCampervans : (campervans?.slice(0, 12) || []);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Nomadly - Location Camping-Car Algarve",
    "description": "Location de camping-cars et vans aménagés pas cher en Algarve, Portugal. Meilleur prix garanti dès 65€/jour.",
    "url": "https://nomadlytravel.com/campervans/algarve",
    "areaServed": {
      "@type": "Place",
      "name": "Algarve, Portugal",
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "37.0179",
        "longitude": "-7.9304"
      }
    },
    "priceRange": "€€",
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "08:00",
      "closes": "20:00"
    }
  };

  const algarveFAQs = seoFAQs.filter(faq => 
    faq.question.toLowerCase().includes("algarve") || 
    faq.question.toLowerCase().includes("portugal")
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Algarve | Van Aménagé Pas Cher dès 65€/jour"
        description="Louez un camping-car ou van aménagé en Algarve pas cher. Meilleur prix garanti dès 65€/jour. Faro, Lagos, Albufeira. Location économique, assurance incluse, véhicules vérifiés."
        keywords="location camping-car algarve, location van algarve, camping-car algarve pas cher, van aménagé algarve, location économique algarve, loc van algarve, meilleur prix algarve, camping-car faro, camping-car lagos"
        canonicalUrl="/campervans/algarve"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Nos Camping-Cars", path: "/campervans" },
          { name: "Algarve", path: "/campervans/algarve" }
        ]} 
      />
      <FAQStructuredData faqs={algarveFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section Algarve */}
        <section className="relative bg-gradient-to-br from-orange-500/10 via-background to-blue-500/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Algarve, Portugal</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location Camping-Car <span className="text-primary">Algarve</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Van Aménagé Pas Cher dès 65€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Explorez les plus belles plages d'Europe en camping-car. Location économique en Algarve 
                avec le meilleur prix garanti. Faro, Lagos, Albufeira - tous nos véhicules sont vérifiés 
                et l'assurance est incluse.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Sun className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">300 jours de soleil/an</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Waves className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">150km de côte</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Car className="h-4 w-4 text-primary" />
                  <span className="text-sm">Dès 65€/jour</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/campervans">
                  <Button size="lg" className="gap-2">
                    Voir tous les véhicules
                  </Button>
                </Link>
                <Link to="/itineraries">
                  <Button size="lg" variant="outline" className="gap-2">
                    Itinéraires Algarve
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Campervans Section */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Camping-Cars Disponibles en Algarve
                </h2>
                <p className="text-muted-foreground mt-2">
                  {displayCampervans.length} véhicules économiques pour votre road trip
                </p>
              </div>
              <Link to="/campervans">
                <Button variant="outline">Voir tout</Button>
              </Link>
            </div>

            {isLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-48 w-full rounded-xl" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="text-center py-12">
                <p className="text-destructive">
                  Erreur lors du chargement. Veuillez réessayer.
                </p>
              </div>
            )}

            {!isLoading && !error && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayCampervans.map((campervan, index) => (
                  <CampervanCard
                    key={campervan.id}
                    campervan={campervan}
                    index={index}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SEO Content Section */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-lg">
              <h2>Pourquoi Louer un Camping-Car en Algarve ?</h2>
              <p>
                L'<strong>Algarve</strong> est la destination parfaite pour un road trip en camping-car. 
                Avec plus de 300 jours de soleil par an et 150km de côte spectaculaire, cette région du 
                sud du Portugal offre des paysages à couper le souffle.
              </p>
              
              <h3>Location de Van Pas Cher en Algarve</h3>
              <p>
                Notre <strong>location de van en Algarve pas cher</strong> vous permet d'explorer la 
                région en toute liberté. Des falaises de <strong>Lagos</strong> aux plages de <strong>Faro</strong>, 
                en passant par les villages de pêcheurs authentiques, vivez l'aventure au meilleur prix.
              </p>

              <h3>Meilleur Prix Garanti - Location Économique</h3>
              <p>
                Chez Nomadly, nous proposons la <strong>location de camping-car la plus économique</strong> en 
                Algarve. Prix dès 65€/jour, assurance tous risques incluse, aucun frais caché. 
                Réservez votre <strong>van aménagé pas cher</strong> en quelques clics.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CampervansAlgarve;
