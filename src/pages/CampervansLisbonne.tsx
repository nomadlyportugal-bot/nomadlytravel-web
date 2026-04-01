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
import { MapPin, Building2, Compass, Car } from "lucide-react";
import { Link } from "react-router-dom";

const CampervansLisbonne = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Filter campervans for Lisbon region
  const lisbonCities = ["lisbonne", "lisbon", "lisboa", "sintra", "cascais", "estoril", "setúbal", "setubal", "almada"];
  
  const lisbonCampervans = campervans?.filter(c => 
    lisbonCities.some(city => 
      c.location_city?.toLowerCase().includes(city)
    )
  ) || [];

  // If no Lisbon-specific campervans, show all
  const displayCampervans = lisbonCampervans.length > 0 ? lisbonCampervans : (campervans?.slice(0, 12) || []);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Nomadly - Location Camping-Car Lisbonne",
    "description": "Location de camping-cars et vans aménagés pas cher à Lisbonne, Portugal. Meilleur prix garanti dès 75€/jour.",
    "url": "https://nomadlytravel.com/campervans/lisbonne",
    "areaServed": {
      "@type": "Place",
      "name": "Lisbonne, Portugal",
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": "38.7223",
        "longitude": "-9.1393"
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

  const lisbonFAQs = seoFAQs.filter(faq => 
    faq.question.toLowerCase().includes("lisbonne") || 
    faq.question.toLowerCase().includes("portugal")
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Lisbonne | Van Aménagé Pas Cher dès 75€/jour"
        description="Louez un camping-car ou van aménagé à Lisbonne pas cher. Meilleur prix garanti dès 75€/jour. Sintra, Cascais, Setúbal. Location économique, assurance incluse, véhicules vérifiés."
        keywords="location camping-car lisbonne, location van lisbonne, camping-car lisbonne pas cher, van aménagé lisbonne, location économique lisbonne, loc van lisbonne, meilleur prix lisbonne, camping-car sintra, camping-car cascais"
        canonicalUrl="/campervans/lisbonne"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Nos Camping-Cars", path: "/campervans" },
          { name: "Lisbonne", path: "/campervans/lisbonne" }
        ]} 
      />
      <FAQStructuredData faqs={lisbonFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section Lisbonne */}
        <section className="relative bg-gradient-to-br from-yellow-500/10 via-background to-red-500/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Lisbonne, Portugal</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location Camping-Car <span className="text-primary">Lisbonne</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Van Aménagé Pas Cher dès 75€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Partez à l'aventure depuis la capitale portugaise. Location de camping-car économique 
                à Lisbonne avec le meilleur prix garanti. Sintra, Cascais, côte atlantique - 
                tous nos véhicules sont vérifiés et l'assurance est incluse.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Building2 className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm">Capitale historique</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Compass className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Accès nord & sud</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Car className="h-4 w-4 text-primary" />
                  <span className="text-sm">Dès 75€/jour</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/campervans">
                  <Button size="lg" className="gap-2">
                    Voir tous les véhicules
                  </Button>
                </Link>
                <Link to="/campervans/algarve">
                  <Button size="lg" variant="outline" className="gap-2">
                    Location Algarve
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
                  Camping-Cars Disponibles à Lisbonne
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
              <h2>Location de Camping-Car à Lisbonne - Point de Départ Idéal</h2>
              <p>
                <strong>Lisbonne</strong> est le point de départ parfait pour votre road trip en camping-car 
                au Portugal. Depuis la capitale, explorez le nord vers Porto ou descendez vers l'Algarve 
                ensoleillée. Notre <strong>location économique</strong> vous permet de voyager sans vous ruiner.
              </p>
              
              <h3>Van Aménagé Pas Cher au Départ de Lisbonne</h3>
              <p>
                Notre <strong>loc van pas cher</strong> à Lisbonne vous offre la liberté d'explorer. 
                Visitez les palais féeriques de <strong>Sintra</strong>, les plages de <strong>Cascais</strong>, 
                et la réserve naturelle de l'Arrábida. Tous nos vans sont au meilleur prix garanti.
              </p>

              <h3>Meilleur Prix - Location Économique Lisbonne</h3>
              <p>
                Chez Nomadly, nous proposons la <strong>location de camping-car la plus économique</strong> au 
                départ de Lisbonne. Prix dès 75€/jour, assurance tous risques incluse. 
                Réservez votre <strong>van aménagé pas cher</strong> et partez à l'aventure.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CampervansLisbonne;
