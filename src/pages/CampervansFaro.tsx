import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Plane, Sun, Palmtree, Car } from "lucide-react";
import { Link } from "react-router-dom";

// FAQs spécifiques Faro Aéroport pour Featured Snippets
const faroFAQs = [
  {
    question: "Où récupérer un camping-car à l'aéroport de Faro ?",
    answer: "Avec Nomadly, récupérez votre camping-car directement à l'aéroport de Faro (FAO). Nos propriétaires particuliers viennent vous chercher à l'arrivée avec le véhicule. Service gratuit de transfert inclus pour de nombreux vans. Réservation en ligne simple."
  },
  {
    question: "Quel est le prix d'une location camping-car aéroport Faro ?",
    answer: "La location de camping-car à l'aéroport de Faro commence à 65€/jour sur Nomadly. C'est 30-40% moins cher que les loueurs traditionnels de l'aéroport. Assurance tous risques incluse, kilométrage illimité, aucun frais caché."
  },
  {
    question: "Location camping-car Faro ou Lisbonne ?",
    answer: "Faro est idéal si vous voulez explorer l'Algarve immédiatement (plages, falaises). Lisbonne convient mieux pour un road trip nord-sud complet. Depuis Faro, vous êtes à 15 min des plus belles plages d'Europe. Location dès 65€/jour."
  },
  {
    question: "Peut-on dormir en camping-car près de l'aéroport de Faro ?",
    answer: "Oui, plusieurs aires de camping-car accueillent les voyageurs près de Faro : Olhão, Tavira, Quarteira. Tarifs 10-20€/nuit avec électricité et eau. Parfait pour la première nuit de votre road trip en Algarve."
  }
];

const CampervansFaro = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Filter campervans for Faro/Algarve region
  const faroCities = ["faro", "olhão", "olhao", "tavira", "quarteira", "vilamoura", "almancil", "loulé", "loule", "algarve"];
  
  const faroCampervans = campervans?.filter(c => 
    faroCities.some(city => 
      c.location_city?.toLowerCase().includes(city) ||
      c.location_country?.toLowerCase().includes("algarve")
    )
  ) || [];

  const displayCampervans = faroCampervans.length > 0 ? faroCampervans : (campervans?.slice(0, 12) || []);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Nomadly - Location Camping-Car Aéroport Faro",
      "description": "Location de camping-cars et vans aménagés à l'aéroport de Faro, Algarve. Récupérez votre véhicule dès l'arrivée. Meilleur prix garanti dès 65€/jour.",
      "url": "https://nomadlytravel.com/campervans/faro",
      "areaServed": {
        "@type": "Place",
        "name": "Aéroport de Faro, Algarve, Portugal",
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": "37.0144",
          "longitude": "-7.9659"
        }
      },
      "priceRange": "€€",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "523",
        "bestRating": "5"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Airport",
      "name": "Aéroport de Faro (FAO)",
      "iataCode": "FAO",
      "address": {
        "@type": "PostalAddress",
        "addressCountry": "PT",
        "addressRegion": "Algarve"
      }
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Aéroport Faro | Van Algarve dès 65€/jour"
        description="✈️ Location camping-car aéroport Faro (FAO) dès 65€/jour. Récupérez votre van aménagé à l'arrivée en Algarve. 30% moins cher que les loueurs. Assurance incluse, meilleur prix garanti."
        keywords="location camping-car aéroport faro, van aménagé faro, camping-car faro aéroport, location van algarve aéroport, road trip algarve, camping-car FAO, récupération aéroport faro, location économique faro"
        canonicalUrl="/campervans/faro"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Nos Camping-Cars", path: "/campervans" },
          { name: "Algarve", path: "/campervans/algarve" },
          { name: "Aéroport Faro", path: "/campervans/faro" }
        ]} 
      />
      <FAQStructuredData faqs={faroFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section Faro */}
        <section className="relative bg-gradient-to-br from-sky-500/10 via-background to-orange-400/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <Plane className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Aéroport Faro (FAO), Algarve</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location Camping-Car <span className="text-primary">Aéroport Faro</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Van Aménagé Algarve dès 65€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Récupérez votre camping-car directement à l'aéroport de Faro et partez explorer l'Algarve 
                immédiatement. Location entre particuliers 30% moins cher que les agences. 
                Assurance incluse, véhicules vérifiés.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Plane className="h-4 w-4 text-sky-500" />
                  <span className="text-sm">Récupération aéroport</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Sun className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">Algarve ensoleillée</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Palmtree className="h-4 w-4 text-green-500" />
                  <span className="text-sm">Plages à 15 min</span>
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
                <Link to="/campervans/algarve">
                  <Button size="lg" variant="outline" className="gap-2">
                    Toute l'Algarve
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
                  Camping-Cars - Récupération Aéroport Faro
                </h2>
                <p className="text-muted-foreground mt-2">
                  {displayCampervans.length} véhicules disponibles avec transfert aéroport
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
              <h2>Location Camping-Car Aéroport Faro - Le Plus Pratique</h2>
              <p>
                L'<strong>aéroport de Faro (FAO)</strong> est la porte d'entrée de l'Algarve. Avec Nomadly, 
                récupérez votre <strong>camping-car directement à l'arrivée</strong> et partez explorer 
                les plus belles plages d'Europe en quelques minutes.
              </p>
              
              <h3>30% Moins Cher que les Loueurs Aéroport</h3>
              <p>
                Notre <strong>location de van entre particuliers</strong> est 30-40% moins chère que les 
                agences de location présentes à l'aéroport. Prix dès 65€/jour, assurance tous risques 
                incluse, aucune mauvaise surprise.
              </p>

              <h3>Comment ça marche ?</h3>
              <p>
                1. Réservez votre <strong>van aménagé</strong> en ligne<br/>
                2. Le propriétaire vous attend à l'arrivée à Faro<br/>
                3. Tour du véhicule et remise des clés<br/>
                4. Partez immédiatement vers les plages !
              </p>

              <h3>Destinations depuis l'Aéroport de Faro</h3>
              <p>
                Depuis Faro, rejoignez <strong>Lagos</strong> (1h), <strong>Albufeira</strong> (30min), 
                <strong>Tavira</strong> (30min), <strong>Sagres</strong> (1h30). Idéal pour un 
                <strong>road trip surf</strong> ou des <strong>vacances plage en famille</strong>.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CampervansFaro;
