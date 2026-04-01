import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { MapPin, Waves, Sun, Camera, Car } from "lucide-react";
import { Link } from "react-router-dom";

// FAQs spécifiques Lagos pour Featured Snippets
const lagosFAQs = [
  {
    question: "Lagos est-elle idéale pour un road trip en camping-car ?",
    answer: "Lagos est LA destination parfaite pour un road trip en camping-car en Algarve. Falaises spectaculaires de Ponta da Piedade, plages de Praia Dona Ana, vieille ville historique. Nombreuses aires de camping-car à proximité. Location dès 65€/jour."
  },
  {
    question: "Où stationner son camping-car à Lagos ?",
    answer: "Lagos dispose de plusieurs options : aire de camping-car officielle près de la marina (15€/nuit), parking gratuit zone industrielle, campings proches (Camping Valverde, Camping Turiscampo). La vieille ville est accessible à pied depuis ces spots."
  },
  {
    question: "Quel budget pour un road trip surf Lagos en van ?",
    answer: "Un road trip surf à Lagos en van aménagé coûte environ 100-120€/jour tout compris : location van (65€), aire camping-car (15€), nourriture (30€), activités (10€). 7 jours = environ 800€ pour 2 personnes. Location économique chez Nomadly."
  },
  {
    question: "Quelles plages visiter depuis Lagos en camping-car ?",
    answer: "Depuis Lagos : Praia Dona Ana (la plus photographiée), Praia do Camilo (escaliers dans la falaise), Meia Praia (3km de sable), Praia da Luz (familiale), Sagres (surf). Toutes accessibles en 30 min de camping-car."
  }
];

const CampervansLagos = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Filter campervans for Lagos region
  const lagosCities = ["lagos", "sagres", "luz", "burgau", "portimão", "portimao", "alvor"];
  
  const lagosCampervans = campervans?.filter(c => 
    lagosCities.some(city => 
      c.location_city?.toLowerCase().includes(city)
    )
  ) || [];

  const displayCampervans = lagosCampervans.length > 0 ? lagosCampervans : (campervans?.slice(0, 12) || []);

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Nomadly - Location Camping-Car Lagos Algarve",
      "description": "Location de camping-cars et vans aménagés à Lagos, Algarve. Explorez les falaises de Ponta da Piedade et les plus belles plages d'Europe. Dès 65€/jour.",
      "url": "https://nomadlytravel.com/campervans/lagos",
      "areaServed": {
        "@type": "Place",
        "name": "Lagos, Algarve, Portugal",
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": "37.1028",
          "longitude": "-8.6730"
        }
      },
      "priceRange": "€€",
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": "4.9",
        "reviewCount": "287",
        "bestRating": "5"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "TouristAttraction",
      "name": "Ponta da Piedade - Lagos",
      "description": "Formations rocheuses spectaculaires, grottes marines, lieu emblématique de l'Algarve. Accessible en camping-car.",
      "touristType": ["Nature lovers", "Photographers", "Camping-car travelers"]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Lagos | Van Surf Algarve dès 65€/jour"
        description="🏖️ Location camping-car Lagos Algarve dès 65€/jour. Falaises Ponta da Piedade, plages paradisiaques, surf trip. Van aménagé entre particuliers, meilleur prix garanti."
        keywords="location camping-car lagos, van aménagé lagos, camping-car ponta da piedade, surf trip lagos, location van algarve, road trip lagos, camping-car sagres, van surf portugal, plages lagos camping-car"
        canonicalUrl="/campervans/lagos"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Nos Camping-Cars", path: "/campervans" },
          { name: "Algarve", path: "/campervans/algarve" },
          { name: "Lagos", path: "/campervans/lagos" }
        ]} 
      />
      <FAQStructuredData faqs={lagosFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section Lagos */}
        <section className="relative bg-gradient-to-br from-amber-500/10 via-background to-cyan-500/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <MapPin className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Lagos, Algarve</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location Camping-Car <span className="text-primary">Lagos</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Van Surf & Plages Algarve dès 65€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Lagos, joyau de l'Algarve avec ses falaises dorées et ses plages de rêve. 
                Louez un van aménagé et explorez Ponta da Piedade, Sagres, les spots de surf. 
                Location économique entre particuliers.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Camera className="h-4 w-4 text-amber-600" />
                  <span className="text-sm">Ponta da Piedade</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Waves className="h-4 w-4 text-cyan-500" />
                  <span className="text-sm">Surf Sagres</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Sun className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">Plages paradisiaques</span>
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
                  Camping-Cars Disponibles à Lagos
                </h2>
                <p className="text-muted-foreground mt-2">
                  {displayCampervans.length} véhicules pour votre aventure surf & plages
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
              <h2>Road Trip Camping-Car Lagos - Paradis de l'Algarve</h2>
              <p>
                <strong>Lagos</strong> est incontournable pour tout road trip en Algarve. Cette ville historique 
                offre les plus beaux paysages côtiers du Portugal : falaises ocre de <strong>Ponta da Piedade</strong>, 
                grottes marines accessibles en kayak, plages de sable fin.
              </p>
              
              <h3>Surf Trip Lagos - Van Aménagé Idéal</h3>
              <p>
                Les surfeurs du monde entier viennent à Lagos et <strong>Sagres</strong> pour les vagues parfaites. 
                Un <strong>van aménagé 2 personnes</strong> est idéal pour suivre les meilleurs spots : 
                Praia do Amado, Arrifana, Tonel. Location surf-friendly dès 65€/jour.
              </p>

              <h3>Vacances Plage Famille - Camping-Car Lagos</h3>
              <p>
                Pour des <strong>vacances plage en famille</strong>, louez un <strong>camping-car familial 4-6 places</strong>. 
                Les plages de Lagos sont sûres pour les enfants, l'eau est chaude, les campings sont équipés. 
                Budget maîtrisé avec notre location économique.
              </p>

              <h3>Fourgon Aménagé ou Combi VW à Lagos</h3>
              <p>
                Choisissez votre style : <strong>fourgon aménagé</strong> moderne et confortable, ou 
                <strong>combi volkswagen</strong> vintage pour l'esprit road trip authentique. 
                Tous nos véhicules sont vérifiés et incluent l'assurance tous risques.
              </p>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default CampervansLagos;
