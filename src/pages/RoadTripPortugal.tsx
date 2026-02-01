import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, Euro, Car, Sun, Waves, Mountain, Wine, Camera, Users } from "lucide-react";
import { Link } from "react-router-dom";

// FAQs Road Trip pour Featured Snippets Google
const roadTripFAQs = [
  {
    question: "Comment organiser un road trip au Portugal en camping-car ?",
    answer: "1) Choisissez votre point de départ (Lisbonne, Porto ou Faro aéroport). 2) Réservez votre camping-car sur Nomadly (dès 65€/jour). 3) Planifiez votre itinéraire (Algarve 7j, Portugal complet 14j). 4) Réservez les aires de camping-car à l'avance en été. Budget : 100-150€/jour pour 2."
  },
  {
    question: "Quel budget pour un road trip Portugal en van ?",
    answer: "Budget road trip Portugal en van : Location van 65-90€/jour, essence 50€/semaine, aires camping-car 10-20€/nuit, nourriture 40€/jour/2pers. Total pour 2 semaines : 1800-2500€ pour 2 personnes. 30-40% moins cher qu'hôtel + location voiture."
  },
  {
    question: "Quelle est la meilleure période pour un road trip Portugal ?",
    answer: "Mai-juin et septembre-octobre sont idéaux : temps parfait (20-28°C), moins de touristes, prix bas. Été (juillet-août) : plages bondées mais vie nocturne animée. Hiver : Algarve reste douce (15-18°C), parfait pour road trip économique."
  },
  {
    question: "Peut-on dormir n'importe où en camping-car au Portugal ?",
    answer: "Le camping sauvage est techniquement interdit au Portugal. Utilisez les aires de camping-car officielles (10-25€/nuit), les campings, ou l'app Park4Night pour les spots tolérés. En Algarve, la police verbalise le stationnement sauvage sur les plages."
  },
  {
    question: "Quel itinéraire road trip Portugal 7 jours ?",
    answer: "Itinéraire 7 jours Algarve : J1 Faro→Lagos, J2 Lagos (Ponta da Piedade), J3 Sagres (surf), J4 Costa Vicentina, J5 Silves→Monchique, J6 Albufeira, J7 Tavira→Faro. 400km, rythme tranquille, toutes les incontournables."
  },
  {
    question: "Quel itinéraire road trip Portugal 14 jours ?",
    answer: "Road trip 14 jours Portugal complet : Lisbonne (2j) → Sintra (1j) → Nazaré (1j) → Porto (2j) → Douro (2j) → Coimbra (1j) → Tomar (1j) → Algarve (4j). 1200km, découverte complète du pays, mélange culture et plages."
  }
];

const itineraries = [
  {
    title: "Road Trip Algarve Express",
    duration: "5 jours",
    distance: "300 km",
    price: "455€",
    highlights: ["Lagos", "Ponta da Piedade", "Sagres", "Albufeira"],
    icon: Sun,
    color: "text-orange-500"
  },
  {
    title: "Portugal Nord-Sud Complet",
    duration: "14 jours", 
    distance: "1200 km",
    price: "1100€",
    highlights: ["Porto", "Douro", "Lisbonne", "Algarve"],
    icon: MapPin,
    color: "text-primary"
  },
  {
    title: "Surf Trip Costa Vicentina",
    duration: "7 jours",
    distance: "400 km", 
    price: "560€",
    highlights: ["Sagres", "Arrifana", "Ericeira", "Nazaré"],
    icon: Waves,
    color: "text-cyan-500"
  },
  {
    title: "Route des Vins Douro",
    duration: "5 jours",
    distance: "250 km",
    price: "490€",
    highlights: ["Porto", "Pinhão", "Régua", "Lamego"],
    icon: Wine,
    color: "text-purple-600"
  }
];

const RoadTripPortugal = () => {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      "name": "Road Trip Portugal en Camping-Car",
      "description": "Guide complet pour organiser votre road trip au Portugal en camping-car ou van aménagé. Itinéraires, budget, conseils pratiques.",
      "touristType": ["Camping-car travelers", "Road trippers", "Adventure seekers"],
      "itinerary": {
        "@type": "ItemList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Lisbonne et Sintra" },
          { "@type": "ListItem", "position": 2, "name": "Porto et Douro" },
          { "@type": "ListItem", "position": 3, "name": "Algarve et Sagres" }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      "name": "Comment organiser un road trip Portugal en camping-car",
      "description": "Guide étape par étape pour planifier votre road trip au Portugal",
      "totalTime": "PT14D",
      "estimatedCost": {
        "@type": "MonetaryAmount",
        "currency": "EUR",
        "value": "1800-2500"
      },
      "step": [
        { "@type": "HowToStep", "name": "Choisir son camping-car", "text": "Réservez sur Nomadly dès 65€/jour" },
        { "@type": "HowToStep", "name": "Planifier l'itinéraire", "text": "Algarve 7j ou Portugal complet 14j" },
        { "@type": "HowToStep", "name": "Réserver les aires", "text": "Utilisez Park4Night ou camping-car.pt" },
        { "@type": "HowToStep", "name": "Partir à l'aventure", "text": "Profitez de la liberté du road trip !" }
      ]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Road Trip Portugal Camping-Car | Guide Complet 2025"
        description="🚐 Guide complet road trip Portugal en camping-car. Itinéraires 7-14 jours, budget détaillé, meilleurs spots. Van aménagé dès 65€/jour. Algarve, Porto, Lisbonne."
        keywords="road trip portugal, camping-car portugal, van aménagé portugal, itinéraire portugal, road trip algarve, surf trip portugal, vacances portugal camping-car, route portugal, voyage portugal van"
        canonicalUrl="/road-trip-portugal"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Road Trip Portugal", path: "/road-trip-portugal" }
        ]} 
      />
      <FAQStructuredData faqs={roadTripFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-20">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-green-600/10 via-background to-red-500/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Road Trip <span className="text-primary">Portugal</span>
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Guide Complet Camping-Car & Van Aménagé 2025
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Le Portugal est LA destination parfaite pour un road trip en camping-car. 
                Climat doux, paysages variés, coût de vie abordable. Notre guide complet vous aide 
                à organiser votre aventure : itinéraires, budget, conseils pratiques.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-sm">5 à 21 jours</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Euro className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Dès 65€/jour</span>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-full px-4 py-2 border">
                  <Car className="h-4 w-4 text-primary" />
                  <span className="text-sm">500+ véhicules</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/campervans">
                  <Button size="lg" className="gap-2">
                    Réserver un Camping-Car
                  </Button>
                </Link>
                <Link to="/itineraries">
                  <Button size="lg" variant="outline" className="gap-2">
                    Voir les Itinéraires
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Itinéraires populaires */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-4">Itinéraires Road Trip Populaires</h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Nos itinéraires les plus demandés, testés et approuvés par notre communauté de voyageurs
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {itineraries.map((itinerary, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-full bg-background flex items-center justify-center mb-4 border`}>
                      <itinerary.icon className={`h-6 w-6 ${itinerary.color}`} />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{itinerary.title}</h3>
                    <div className="flex gap-4 text-sm text-muted-foreground mb-3">
                      <span>{itinerary.duration}</span>
                      <span>•</span>
                      <span>{itinerary.distance}</span>
                    </div>
                    <p className="text-primary font-bold mb-3">dès {itinerary.price}</p>
                    <div className="flex flex-wrap gap-1">
                      {itinerary.highlights.map((highlight, i) => (
                        <span key={i} className="text-xs bg-muted px-2 py-1 rounded-full">
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Budget Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Budget Road Trip Portugal</h2>
            
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="text-center">
                <CardContent className="p-6">
                  <Euro className="h-10 w-10 text-green-600 mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Économique</h3>
                  <p className="text-3xl font-bold text-primary mb-2">80€<span className="text-lg font-normal">/jour</span></p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Van aménagé 2 pers.</li>
                    <li>Aires gratuites</li>
                    <li>Courses supermarché</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card className="text-center border-primary">
                <CardContent className="p-6">
                  <Users className="h-10 w-10 text-primary mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Confort</h3>
                  <p className="text-3xl font-bold text-primary mb-2">130€<span className="text-lg font-normal">/jour</span></p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Camping-car familial</li>
                    <li>Campings équipés</li>
                    <li>Mix resto/courses</li>
                  </ul>
                </CardContent>
              </Card>
              
              <Card className="text-center">
                <CardContent className="p-6">
                  <Camera className="h-10 w-10 text-amber-500 mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Premium</h3>
                  <p className="text-3xl font-bold text-primary mb-2">200€<span className="text-lg font-normal">/jour</span></p>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>Camping-car luxe</li>
                    <li>Campings 4-5 étoiles</li>
                    <li>Restaurants + activités</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* SEO Content */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-lg">
              <h2>Guide Complet : Road Trip Portugal en Camping-Car</h2>
              
              <h3>Pourquoi le Portugal est Idéal pour un Road Trip</h3>
              <p>
                Le <strong>Portugal</strong> offre tout ce qu'un road-tripper recherche : climat doux toute l'année, 
                paysages variés (plages, montagnes, vignobles), excellente gastronomie, et coût de vie parmi 
                les plus bas d'Europe occidentale. En <strong>camping-car</strong> ou <strong>van aménagé</strong>, 
                vous profitez d'une liberté totale pour explorer ce pays à votre rythme.
              </p>

              <h3>Meilleure Période pour un Road Trip au Portugal</h3>
              <p>
                Le Portugal se visite toute l'année. <strong>Mai-juin</strong> et <strong>septembre-octobre</strong> 
                offrent le meilleur compromis : temps idéal (20-28°C), moins de touristes, tarifs de location 
                avantageux. L'<strong>Algarve</strong> reste douce même en hiver (15-18°C), parfait pour un 
                <strong>road trip économique hors saison</strong>.
              </p>

              <h3>Où Dormir en Camping-Car au Portugal</h3>
              <p>
                Le camping sauvage est officiellement interdit, mais de nombreuses options existent :
              </p>
              <ul>
                <li><strong>Aires de camping-car</strong> : 10-25€/nuit, services inclus</li>
                <li><strong>Campings</strong> : 20-40€/nuit, piscine et animations</li>
                <li><strong>Park4Night</strong> : spots communautaires tolérés</li>
                <li><strong>Fermes et vignobles</strong> : accueil via France Passion Portugal</li>
              </ul>

              <h3>Équipement Recommandé</h3>
              <p>
                Nos <strong>vans aménagés</strong> incluent l'équipement de base. Pour un confort optimal, 
                pensez à : table et chaises camping, parasol, glacière supplémentaire, vélos (option 
                disponible sur certains véhicules), planches de surf si vous visez les spots de 
                <strong>surf trip</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* CTA Final */}
        <section className="py-16 bg-primary/5">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">Prêt pour l'Aventure ?</h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Réservez votre camping-car ou van aménagé et partez explorer le Portugal
            </p>
            <Link to="/campervans">
              <Button size="lg" className="gap-2">
                Voir les Véhicules Disponibles
              </Button>
            </Link>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default RoadTripPortugal;
