import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData, ServiceStructuredData, ProductSchema } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Shield, 
  Euro, 
  Star, 
  CheckCircle, 
  Heart,
  TrendingDown,
  MessageCircle,
  Award,
  Clock,
  Wallet
} from "lucide-react";
import { Link } from "react-router-dom";

const LocationEntreParticuliers = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  const { data: stats } = usePlatformStats();
  
  const vehicleCount = stats?.total_campervans || 0;
  
  // Featured campervans
  const displayCampervans = campervans?.slice(0, 9) || [];

  // Schema avancé avec Service + AggregateOffer + OfferCatalog
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://nomadlytravel.com/location-entre-particuliers#service",
    "name": "Location Camping-Car Entre Particuliers Portugal - P2P",
    "alternateName": ["Location Van P2P", "Camping-Car Particulier Portugal", "Location C2C Portugal"],
    "description": "Plateforme de location de camping-cars et vans aménagés entre particuliers au Portugal. Véhicules vérifiés, assurance incluse, propriétaires certifiés.",
    "url": "https://nomadlytravel.com/location-entre-particuliers",
    "serviceType": "Peer-to-peer vehicle rental",
    "category": "Location de véhicules récréatifs",
    "provider": {
      "@type": "Organization",
      "name": "Nomadly",
      "url": "https://nomadlytravel.com",
      "logo": "https://nomadlytravel.com/icon-512.png",
      "sameAs": ["https://www.facebook.com/nomadlyportugal", "https://www.instagram.com/nomadlyportugal"]
    },
    "areaServed": [
      { "@type": "Country", "name": "Portugal" },
      { "@type": "AdministrativeArea", "name": "Algarve" },
      { "@type": "City", "name": "Lisbonne" },
      { "@type": "City", "name": "Porto" },
      { "@type": "City", "name": "Faro" },
      { "@type": "City", "name": "Lagos" }
    ],
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "55",
      "highPrice": "200",
      "priceCurrency": "EUR",
      "offerCount": vehicleCount.toString(),
      "availability": "https://schema.org/InStock"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Véhicules de particuliers",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Van aménagé 2 places", "description": "Location de van aménagé entre particuliers dès 55€/jour" } },
        { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Fourgon aménagé 4 places", "description": "Location de fourgon aménagé entre particuliers dès 75€/jour" } },
        { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Camping-car familial 6 places", "description": "Location de camping-car familial entre particuliers dès 95€/jour" } },
        { "@type": "Offer", "itemOffered": { "@type": "Product", "name": "Combi VW vintage", "description": "Location de combi Volkswagen entre particuliers dès 85€/jour" } }
      ]
    },
    "termsOfService": "https://nomadlytravel.com/terms",
    "slogan": "Économisez 40% sur votre location de camping-car"
  };

  const p2pFAQs = [
    {
      question: "Comment fonctionne la location de camping-car entre particuliers ?",
      answer: "Sur Nomadly, vous louez directement auprès de propriétaires particuliers vérifiés. 1) Choisissez votre véhicule parmi nos camping-cars. 2) Réservez en ligne avec paiement sécurisé. 3) Échangez avec le propriétaire pour organiser la remise. 4) Récupérez les clés et partez à l'aventure. Assurance tous risques incluse."
    },
    {
      question: "La location entre particuliers est-elle moins chère que les agences ?",
      answer: "Oui, absolument ! La location entre particuliers sur Nomadly coûte 30 à 40% moins cher que les agences traditionnelles. Sans les frais d'intermédiaires, vous économisez en moyenne 300-500€ sur 2 semaines de location. Prix dès 55€/jour tout compris."
    },
    {
      question: "Les camping-cars entre particuliers sont-ils fiables ?",
      answer: "Tous les véhicules sur Nomadly passent par un processus de vérification strict : contrôle technique à jour, assurance vérifiée, photos validées, propriétaire certifié."
    },
    {
      question: "Quelle assurance pour une location entre particuliers ?",
      answer: "Toutes les locations Nomadly incluent une assurance tous risques complète : responsabilité civile, vol, dommages, bris de glace, assistance 24/7. Zéro frais caché, tout est compris dans le prix affiché."
    },
    {
      question: "Puis-je louer mon camping-car sur Nomadly ?",
      answer: "Oui ! Devenez propriétaire partenaire et gagnez jusqu'à 15 000€/an en louant votre camping-car quand vous ne l'utilisez pas. Inscription gratuite, vous fixez vos prix et disponibilités. Nomadly gère tout : réservations, paiements, assurances."
    },
    {
      question: "Comment sont sélectionnés les propriétaires sur Nomadly ?",
      answer: "Chaque propriétaire est vérifié : identité, permis de conduire, assurance véhicule, contrôle technique. Les véhicules sont inspectés et photographiés. Seuls les propriétaires avec un dossier complet et des avis positifs peuvent louer sur Nomadly."
    },
    {
      question: "Que faire en cas de problème pendant la location ?",
      answer: "Notre support client est disponible par téléphone et chat. En cas de panne, l'assistance routière est incluse dans l'assurance. Pour tout problème, nous intervenons rapidement."
    },
    {
      question: "Comment se passe la remise des clés entre particuliers ?",
      answer: "Vous convenez directement avec le propriétaire du lieu et de l'heure. La remise se fait généralement chez le propriétaire ou dans un lieu public pratique. Le propriétaire fait le tour du véhicule, explique les équipements et partage ses conseils locaux. C'est l'avantage du contact humain !"
    }
  ];

  const advantages = [
    { icon: TrendingDown, title: "30-40% moins cher", description: "Économisez par rapport aux agences traditionnelles grâce à la location directe." },
    { icon: Shield, title: "Assurance incluse", description: "Assurance tous risques comprise. Zéro surprise, zéro frais cachés." },
    { icon: Users, title: "Propriétaires vérifiés", description: "Tous nos propriétaires sont vérifiés : identité, permis, assurance." },
    { icon: MessageCircle, title: "Conseils locaux", description: "Bénéficiez des conseils personnalisés des propriétaires locaux." },
    { icon: Heart, title: "Véhicules uniques", description: "Des camping-cars personnalisés et bien entretenus avec amour." },
    { icon: Clock, title: "Flexibilité", description: "Horaires de remise flexibles - l'avantage du contact direct." }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Entre Particuliers Portugal | -40% vs Agences"
        description="🚐 Location camping-car & van entre particuliers au Portugal. Véhicules vérifiés, assurance incluse, propriétaires certifiés. N°1 location P2P."
        keywords="location camping-car entre particuliers, location van entre particuliers, location p2p portugal, camping-car particulier portugal, van aménagé particulier, louer camping-car propriétaire, location économique camping-car, fourgon particulier, combi vw particulier"
        canonicalUrl="/location-entre-particuliers"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Location Entre Particuliers", path: "/location-entre-particuliers" }
        ]} 
      />
      <ProductSchema 
        productName="Location Camping-Car Entre Particuliers Portugal"
        description="Location de camping-cars et vans entre particuliers au Portugal. Économisez jusqu'à 40% par rapport aux agences traditionnelles."
        priceRange={{ min: 55, max: 200 }}
        reviewCount={stats?.total_reviews}
        ratingValue={stats?.average_owner_rating}
      />
      <ServiceStructuredData
        serviceName="Location Camping-Car P2P Portugal"
        description="Louez un camping-car directement auprès de particuliers vérifiés. Économies garanties, assurance incluse."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto", "Faro", "Lagos"]}
        priceRange="55-200"
        aggregateRating={stats?.total_reviews && stats.total_reviews > 0 ? { ratingValue: stats.average_owner_rating, reviewCount: stats.total_reviews } : undefined}
      />
      <FAQStructuredData faqs={p2pFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-primary mb-4">
                <Users className="h-5 w-5" />
                <span className="text-sm font-medium uppercase tracking-wider">Location Entre Particuliers</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
                Location <span className="text-primary">Camping-Car</span>
                <br />Entre Particuliers
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground">
                  Économisez jusqu'à 40% • Dès 65€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl">
                Louez un camping-car ou van aménagé directement auprès de propriétaires particuliers 
                vérifiés au Portugal. Meilleur prix garanti, assurance incluse, sans intermédiaire.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Euro className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-semibold text-sm">-40%</div>
                    <div className="text-xs text-muted-foreground">vs agences</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Shield className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="font-semibold text-sm">Assurance</div>
                    <div className="text-xs text-muted-foreground">Tous risques incluse</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Shield className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="font-semibold text-sm">Assurance</div>
                    <div className="text-xs text-muted-foreground">Tous risques incluse</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <CheckCircle className="h-5 w-5 text-blue-500" />
                  <div>
                    <div className="font-semibold text-sm">Vérifiés</div>
                    <div className="text-xs text-muted-foreground">100% des véhicules</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/campervans">
                  <Button size="lg" className="gap-2">
                    Voir les véhicules disponibles
                  </Button>
                </Link>
                <Link to="/become-owner">
                  <Button size="lg" variant="outline" className="gap-2">
                    <Heart className="h-4 w-4" />
                    Devenir propriétaire
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Why P2P Section - Avantages */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Pourquoi la Location Entre Particuliers ?
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Découvrez les avantages de louer directement auprès de propriétaires passionnés.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {advantages.map((advantage, index) => (
                <div 
                  key={index} 
                  className="bg-muted/30 rounded-2xl p-6 border hover:shadow-lg transition-shadow"
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                    <advantage.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{advantage.title}</h3>
                  <p className="text-muted-foreground">{advantage.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Trust Signals Section */}
        <section className="py-12 bg-primary/5">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-primary mb-2">{vehicleCount}</div>
                <div className="text-muted-foreground">Véhicules vérifiés</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">✓</div>
                <div className="text-muted-foreground">Assurance incluse</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">24/7</div>
                <div className="text-muted-foreground">Support client</div>
              </div>
              <div>
                <div className="text-4xl font-bold text-primary mb-2">-40%</div>
                <div className="text-muted-foreground">vs agences</div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Comment Ça Marche ?
              </h2>
              <p className="text-lg text-muted-foreground">
                Louer un camping-car entre particuliers n'a jamais été aussi simple.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                { step: 1, title: "Trouvez votre véhicule", description: "Parcourez nos camping-cars de propriétaires vérifiés au Portugal." },
                { step: 2, title: "Réservez en ligne", description: "Paiement sécurisé, assurance tous risques incluse automatiquement." },
                { step: 3, title: "Échangez avec le propriétaire", description: "Organisez la remise et recevez les meilleurs conseils locaux." },
                { step: 4, title: "Partez à l'aventure", description: "Récupérez les clés et explorez le Portugal en toute liberté." }
              ].map((item) => (
                <div key={item.step} className="text-center">
                  <div className="w-16 h-16 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Campervans Section */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Camping-Cars de Particuliers au Portugal
                </h2>
                <p className="text-muted-foreground mt-2">
                  {campervans?.length || 0} véhicules de propriétaires vérifiés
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
            <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
              <h2>Location de Camping-Car Entre Particuliers au Portugal</h2>
              <p>
                La <strong>location de camping-car entre particuliers</strong> révolutionne le voyage 
                en van au Portugal. Sur Nomadly, louez directement auprès de propriétaires passionnés 
                qui partagent leur véhicule. Fini les agences impersonnelles et les prix gonflés !
              </p>
              
              <h3>Comment Ça Marche ?</h3>
              <p>
                Nomadly met en relation voyageurs et propriétaires de camping-cars au Portugal. 
                Choisissez parmi notre sélection de véhicules en <strong>Algarve</strong>, 
                <strong>Lisbonne</strong> ou <strong>Porto</strong>. Réservez en ligne en toute 
                sécurité et récupérez votre van chez le propriétaire. Simple, économique, humain.
              </p>

              <h3>Avantages de la Location Entre Particuliers</h3>
              <ul>
                <li><strong>Prix réduits</strong> : Économisez 30-40% par rapport aux agences traditionnelles</li>
                <li><strong>Véhicules uniques</strong> : Vans aménagés personnalisés, camping-cars familiaux équipés</li>
                <li><strong>Flexibilité</strong> : Horaires adaptés, conseils locaux du propriétaire</li>
                <li><strong>Assurance complète</strong> : Tous risques incluse, zéro stress</li>
              </ul>

              <h3>Location Camping-Car Pas Cher - Meilleur Prix Garanti</h3>
              <p>
                Notre modèle de <strong>location entre particuliers</strong> permet d'offrir les 
                meilleurs prix du marché. Vans aménagés dès 65€/jour, camping-cars familiaux dès 85€/jour. 
                Tous nos prix incluent l'assurance et le kilométrage illimité au Portugal.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
              Questions Fréquentes - Location Entre Particuliers
            </h2>
            
            <div className="max-w-3xl mx-auto space-y-4">
              {p2pFAQs.map((faq, index) => (
                <div key={index} className="bg-background rounded-lg p-6 border">
                  <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Prêt à Louer Votre Camping-Car ?
            </h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Rejoignez les voyageurs qui économisent grâce à la location entre particuliers.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/campervans">
                <Button size="lg" variant="secondary" className="gap-2">
                  Trouver mon camping-car
                </Button>
              </Link>
              <Link to="/become-owner">
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary gap-2">
                  Louer mon véhicule
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default LocationEntreParticuliers;
