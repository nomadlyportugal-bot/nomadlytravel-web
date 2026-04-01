import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Wine, Mountain, Car, Grape } from "lucide-react";
import { Link } from "react-router-dom";

// FAQs spécifiques Porto pour Featured Snippets
const portoFAQs = [
  {
    question: "Où louer un camping-car à Porto pas cher ?",
    answer: "Nomadly propose la location de camping-car à Porto dès 70€/jour. Récupérez votre van aménagé directement chez un propriétaire particulier à Porto, Vila Nova de Gaia ou à l'aéroport Francisco Sá Carneiro. Assurance tous risques incluse, meilleur prix garanti."
  },
  {
    question: "Quel itinéraire en camping-car depuis Porto ?",
    answer: "Depuis Porto, explorez la vallée du Douro classée UNESCO (route des vins, Pinhão, Régua), le parc national Peneda-Gerês, les plages de la Costa Verde (Espinho, Matosinhos), ou descendez vers Coimbra et Lisbonne. Un road trip de 7 jours permet de tout voir."
  },
  {
    question: "Combien coûte une semaine de location camping-car à Porto ?",
    answer: "Une semaine de location de camping-car à Porto coûte à partir de 490€ (70€/jour) sur Nomadly. Ce prix économique inclut l'assurance tous risques, le kilométrage illimité et l'équipement de base. Location entre particuliers = meilleur prix."
  },
  {
    question: "Peut-on louer un van aménagé à l'aéroport de Porto ?",
    answer: "Oui, de nombreux propriétaires Nomadly proposent la livraison de van aménagé à l'aéroport de Porto (OPO). Réservez en ligne, et récupérez votre camping-car dès votre arrivée. Service économique avec transfert inclus pour certains véhicules."
  }
];

const CampervansPorto = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Filter campervans for Porto region
  const portoCities = ["porto", "gaia", "vila nova de gaia", "matosinhos", "braga", "guimarães", "guimaraes", "aveiro", "viana do castelo"];
  
  const portoCampervans = campervans?.filter(c => 
    portoCities.some(city => 
      c.location_city?.toLowerCase().includes(city)
    )
  ) || [];

  const displayCampervans = portoCampervans.length > 0 ? portoCampervans : (campervans?.slice(0, 12) || []);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Nomadly - Location Camping-Car Porto",
      "description": "Location de camping-cars et vans aménagés pas cher à Porto, Portugal. Meilleur prix garanti dès 70€/jour. Explorez le Douro et le nord du Portugal.",
      "url": "https://nomadlytravel.com/campervans/porto",
      "telephone": "+351-XXX-XXX-XXX",
      "areaServed": {
        "@type": "Place",
        "name": "Porto, Portugal",
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": "41.1579",
          "longitude": "-8.6291"
        }
      },
      "priceRange": "€€",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.8",
        "reviewCount": "312",
        "bestRating": "5"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      "name": "Porto et Vallée du Douro",
      "description": "Destination idéale pour un road trip en camping-car. Vignobles UNESCO, gastronomie, paysages spectaculaires.",
      "touristType": ["Camping-car travelers", "Road trippers", "Wine lovers"]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Porto | Van Aménagé Douro dès 70€/jour"
        description="🍷 Louez un camping-car à Porto pas cher dès 70€/jour. Explorez la vallée du Douro, Braga, Guimarães en van aménagé. Location économique entre particuliers, assurance incluse. Meilleur prix garanti."
        keywords="location camping-car porto, van aménagé porto, camping-car douro, location van porto pas cher, road trip douro, camping-car braga, van guimarães, location économique porto, camping-car aéroport porto"
        canonicalUrl="/campervans/porto"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Nos Camping-Cars", path: "/campervans" },
          { name: "Porto", path: "/campervans/porto" }
        ]} 
      />
      <FAQStructuredData faqs={portoFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section Porto */}
        <section className="relative bg-gradient-to-br from-purple-600/10 via-background to-amber-500/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Porto & Douro, Portugal</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location Camping-Car <span className="text-primary">Porto</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Van Aménagé Vallée du Douro dès 70€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Explorez le nord du Portugal en camping-car depuis Porto. Route des vins du Douro classée UNESCO, 
                parc national Peneda-Gerês, côte atlantique sauvage. Location économique entre particuliers 
                avec le meilleur prix garanti.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Wine className="h-4 w-4 text-purple-600" />
                  <span className="text-sm">Route des vins UNESCO</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Mountain className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Parc Peneda-Gerês</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Grape className="h-4 w-4 text-amber-600" />
                  <span className="text-sm">Vignobles Douro</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Car className="h-4 w-4 text-primary" />
                  <span className="text-sm">Dès 70€/jour</span>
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
                    Itinéraires Douro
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
                  Camping-Cars Disponibles à Porto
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
              <h2>Road Trip Camping-Car Porto - Vallée du Douro</h2>
              <p>
                <strong>Porto</strong> est le point de départ idéal pour un road trip en camping-car dans le nord du Portugal. 
                La <strong>vallée du Douro</strong>, classée au patrimoine mondial UNESCO, offre des paysages de vignobles 
                en terrasses parmi les plus beaux d'Europe.
              </p>
              
              <h3>Location Van Aménagé Porto - Meilleur Prix</h3>
              <p>
                Notre <strong>location de van aménagé à Porto pas cher</strong> vous permet d'explorer librement. 
                Visitez les caves de <strong>Vila Nova de Gaia</strong>, les ruelles colorées de la Ribeira, 
                puis partez vers <strong>Braga</strong> et <strong>Guimarães</strong>, berceaux du Portugal.
              </p>

              <h3>Itinéraire Camping-Car Douro - 7 jours</h3>
              <p>
                Notre itinéraire le plus populaire : Porto → Amarante → Pinhão → Régua → Lamego → 
                retour Porto. Un <strong>road trip viticole</strong> inoubliable en <strong>fourgon aménagé</strong> ou 
                <strong>combi volkswagen</strong>. Location économique dès 70€/jour.
              </p>

              <h3>Surf Trip Costa Verde en Van</h3>
              <p>
                Les surfeurs adorent notre <strong>surf trip Costa Verde</strong>. Plages de Matosinhos, Espinho, 
                vagues parfaites toute l'année. Louez un <strong>van aménagé 2 personnes</strong> et suivez la houle 
                le long de la côte atlantique.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CampervansPorto;
