import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData, TouristTripSchema, HowToStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Calendar, Euro, Car, Sun, Waves, Mountain, Wine, Camera, Users, Compass, Tent } from "lucide-react";
import { Link } from "react-router-dom";

// FAQs Road Trip optimisées pour Featured Snippets Google
const roadTripFAQs = [
  {
    question: "Comment organiser un road trip au Portugal en camping-car ?",
    answer: "1) Choisissez votre point de départ (Lisbonne, Porto ou aéroport Faro). 2) Réservez votre camping-car sur Nomadly dès 65€/jour avec assurance incluse. 3) Planifiez votre itinéraire : Algarve 7 jours ou Portugal complet 14 jours. 4) Téléchargez Park4Night pour les aires. Budget moyen : 100-150€/jour pour 2 personnes tout compris."
  },
  {
    question: "Quel budget pour un road trip Portugal en van ?",
    answer: "Budget road trip Portugal en van pour 2 personnes : Location van 65-90€/jour, essence 50€/semaine, aires camping-car 10-20€/nuit, nourriture 40€/jour. Total 2 semaines : 1800-2500€. C'est 30-40% moins cher qu'hôtel + location voiture classique."
  },
  {
    question: "Quelle est la meilleure période pour un road trip Portugal ?",
    answer: "Mai-juin et septembre-octobre sont idéaux : temps parfait (20-28°C), moins de touristes, meilleurs prix de location. Été (juillet-août) : réservez tôt, plages animées. Hiver : Algarve douce (15-18°C), tarifs très avantageux dès 55€/jour."
  },
  {
    question: "Peut-on dormir n'importe où en camping-car au Portugal ?",
    answer: "Le camping sauvage est techniquement interdit au Portugal, surtout en Algarve où la police verbalise. Options légales : aires de camping-car officielles (10-25€/nuit), campings, app Park4Night pour spots tolérés, fermes via Portugal Passion."
  },
  {
    question: "Quel itinéraire road trip Portugal 7 jours ?",
    answer: "Itinéraire 7 jours Algarve recommandé : J1 Faro→Lagos (Ponta da Piedade), J2 Lagos plages, J3 Sagres (surf, Cap Saint-Vincent), J4 Costa Vicentina, J5 Silves→Monchique, J6 Albufeira, J7 Tavira→Faro. 400km total, rythme tranquille."
  },
  {
    question: "Quel itinéraire road trip Portugal 14 jours ?",
    answer: "Road trip 14 jours Portugal complet : Lisbonne (2j) → Sintra (1j) → Nazaré (1j) → Porto (2j) → Vallée du Douro (2j) → Coimbra (1j) → Tomar (1j) → Évora (1j) → Algarve (3j). 1200km, découverte complète du pays, mélange culture et plages."
  },
  {
    question: "Où faire un surf trip en camping-car au Portugal ?",
    answer: "Meilleurs spots surf camping-car Portugal : Sagres et Costa Vicentina (Algarve), Ericeira (près Lisbonne, réserve mondiale surf), Nazaré (vagues géantes), Peniche (super tubes). Aires camping-car proches de chaque spot. Louez un van compact pour suivre la houle."
  },
  {
    question: "Quelles plages visiter en camping-car en Algarve ?",
    answer: "Top plages Algarve accessibles en camping-car : Praia da Marinha (plus belle d'Europe), Praia Dona Ana Lagos, Praia de Benagil (grotte célèbre), Praia da Falésia (6km de sable), Praia do Camilo. Stationnement camping-car disponible à proximité de chaque plage."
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
    color: "text-orange-500",
    description: "L'essentiel de l'Algarve : falaises, grottes, plages dorées"
  },
  {
    title: "Portugal Nord-Sud Complet",
    duration: "14 jours", 
    distance: "1200 km",
    price: "1100€",
    highlights: ["Porto", "Douro", "Lisbonne", "Algarve"],
    icon: MapPin,
    color: "text-primary",
    description: "Le grand tour : vignobles, villes historiques, plages"
  },
  {
    title: "Surf Trip Costa Vicentina",
    duration: "7 jours",
    distance: "400 km", 
    price: "560€",
    highlights: ["Sagres", "Arrifana", "Ericeira", "Nazaré"],
    icon: Waves,
    color: "text-cyan-500",
    description: "Les meilleurs spots de surf du Portugal en van"
  },
  {
    title: "Route des Vins Douro",
    duration: "5 jours",
    distance: "250 km",
    price: "490€",
    highlights: ["Porto", "Pinhão", "Régua", "Lamego"],
    icon: Wine,
    color: "text-purple-600",
    description: "Vignobles en terrasses et dégustation de Porto"
  },
  {
    title: "Aventure Nature Sintra",
    duration: "4 jours",
    distance: "200 km",
    price: "380€",
    highlights: ["Sintra", "Cascais", "Cabo da Roca", "Mafra"],
    icon: Mountain,
    color: "text-green-600",
    description: "Palais féeriques et nature préservée près de Lisbonne"
  },
  {
    title: "Portugal Authentique",
    duration: "10 jours",
    distance: "800 km",
    price: "850€",
    highlights: ["Évora", "Monsaraz", "Marvão", "Alentejo"],
    icon: Compass,
    color: "text-amber-600",
    description: "Villages blancs et paysages de l'Alentejo secret"
  }
];

// HowTo steps pour schema
const howToSteps = [
  { name: "Choisir son camping-car", text: "Parcourez notre catalogue de véhicules. Vans 2 places, camping-cars familiaux. Tous vérifiés avec assurance incluse." },
  { name: "Planifier l'itinéraire", text: "Choisissez entre Algarve (7 jours), Portugal complet (14 jours), ou créez votre propre parcours. Téléchargez nos itinéraires PDF gratuits." },
  { name: "Réserver les aires", text: "Utilisez Park4Night ou camping-car.pt pour repérer les aires. En été, réservez les campings populaires à l'avance." },
  { name: "Préparer le véhicule", text: "Le propriétaire vous fait le tour du camping-car. Vérifiez eau, gaz, électricité. Téléchargez les apps utiles : Park4Night, Maps.me, Waze." },
  { name: "Partir à l'aventure", text: "Profitez de la liberté ! Suivez votre instinct, changez de plan selon la météo, découvrez les spots secrets des locaux." }
];

const RoadTripPortugal = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    "@id": "https://nomadlytravel.com/road-trip-portugal#trip",
    "name": "Road Trip Portugal en Camping-Car - Guide Complet 2025",
    "alternateName": ["Voyage Portugal Van", "Circuit Portugal Camping-Car"],
    "description": "Guide complet pour organiser votre road trip au Portugal en camping-car ou van aménagé. Itinéraires 7-14 jours, budget détaillé, meilleurs spots, conseils pratiques. Location dès 65€/jour.",
    "touristType": ["Camping-car travelers", "Road trippers", "Adventure seekers", "Nature lovers", "Surf enthusiasts"],
    "itinerary": {
      "@type": "ItemList",
      "name": "Étapes du road trip Portugal",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Lisbonne et Sintra - Capitale et palais féeriques" },
        { "@type": "ListItem", "position": 2, "name": "Nazaré et Óbidos - Vagues géantes et cité médiévale" },
        { "@type": "ListItem", "position": 3, "name": "Porto et Douro - Vin et vignobles en terrasses" },
        { "@type": "ListItem", "position": 4, "name": "Coimbra et Centre - Université historique" },
        { "@type": "ListItem", "position": 5, "name": "Algarve et Sagres - Plages et falaises spectaculaires" }
      ]
    },
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "55",
      "highPrice": "200",
      "priceCurrency": "EUR",
      "availability": "https://schema.org/InStock"
    },
    "provider": {
      "@type": "Organization",
      "name": "Nomadly",
      "url": "https://nomadlytravel.com"
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Road Trip Portugal Camping-Car | Guide Complet 2025 + Itinéraires"
        description="🚐 Guide complet road trip Portugal en camping-car & van. Itinéraires 7-14 jours, budget détaillé (dès 80€/j), meilleurs spots, surf trip. Location van dès 55€/jour, assurance incluse."
        keywords="road trip portugal, camping-car portugal, van aménagé portugal, itinéraire portugal camping-car, road trip algarve, surf trip portugal, vacances portugal camping-car, circuit portugal van, route des vins douro, voyage portugal"
        canonicalUrl="/road-trip-portugal"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Road Trip Portugal", path: "/road-trip-portugal" }
        ]} 
      />
      <TouristTripSchema
        tripName="Road Trip Portugal en Camping-Car"
        description="Le voyage ultime au Portugal : de Porto à l'Algarve en camping-car ou van aménagé. Vignobles, plages, surf, gastronomie."
        duration="P7D à P21D"
        startLocation="Lisbonne ou Porto ou Faro"
        endLocation="Algarve"
        highlights={["Porto et vallée du Douro", "Lisbonne et Sintra", "Nazaré vagues géantes", "Algarve plages et falaises", "Surf Costa Vicentina", "Évora et Alentejo"]}
        priceRange={{ min: 455, max: 2500 }}
      />
      <HowToStructuredData
        name="Comment organiser un road trip Portugal en camping-car"
        description="Guide étape par étape pour planifier votre road trip au Portugal en camping-car ou van aménagé. De la réservation au départ."
        steps={howToSteps}
        totalTime="PT2H"
      />
      <FAQStructuredData faqs={roadTripFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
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
                  <span className="text-sm">Véhicules vérifiés</span>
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
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map((itinerary, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow group">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-full bg-background flex items-center justify-center mb-4 border group-hover:scale-110 transition-transform`}>
                      <itinerary.icon className={`h-6 w-6 ${itinerary.color}`} />
                    </div>
                    <h3 className="font-bold text-lg mb-2">{itinerary.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3">{itinerary.description}</p>
                    <div className="flex gap-4 text-sm text-muted-foreground mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {itinerary.duration}
                      </span>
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
