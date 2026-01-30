import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData, ServiceStructuredData } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Users, Shield, Euro, Star, CheckCircle, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const LocationEntreParticuliers = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  
  // Featured campervans
  const displayCampervans = campervans?.slice(0, 9) || [];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Location de Camping-Car Entre Particuliers - Nomadly",
    "description": "Plateforme de location de camping-cars et vans aménagés entre particuliers au Portugal. Louez directement auprès de propriétaires vérifiés, économisez jusqu'à 40%.",
    "url": "https://nomadly.lovable.app/location-entre-particuliers",
    "provider": {
      "@type": "Organization",
      "name": "Nomadly",
      "url": "https://nomadly.lovable.app"
    },
    "areaServed": {
      "@type": "Country",
      "name": "Portugal"
    },
    "serviceType": "Location de véhicules entre particuliers",
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "65",
      "highPrice": "200",
      "priceCurrency": "EUR",
      "offerCount": campervans?.length || 500
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "1247",
      "bestRating": "5"
    }
  };

  const p2pFAQs = [
    {
      question: "Comment fonctionne la location de camping-car entre particuliers ?",
      answer: "Sur Nomadly, vous louez directement auprès de propriétaires particuliers vérifiés. Choisissez votre véhicule, réservez en ligne avec paiement sécurisé, et récupérez les clés auprès du propriétaire. L'assurance tous risques est incluse dans chaque location."
    },
    {
      question: "La location entre particuliers est-elle moins chère que les agences ?",
      answer: "Oui ! La location de camping-car entre particuliers sur Nomadly est en moyenne 30 à 40% moins chère que les agences traditionnelles. Nos tarifs commencent à 65€/jour avec assurance incluse."
    },
    {
      question: "Les camping-cars entre particuliers sont-ils fiables ?",
      answer: "Absolument. Tous les véhicules sur Nomadly sont vérifiés par nos équipes. Chaque propriétaire est certifié, les véhicules sont contrôlés, et vous bénéficiez d'une assurance tous risques. Plus de 98% de nos clients sont satisfaits."
    },
    {
      question: "Quelle assurance pour une location entre particuliers ?",
      answer: "Toutes les locations Nomadly incluent une assurance tous risques complète. Couverture vol, dommages, responsabilité civile - tout est compris dans le prix affiché. Aucun frais caché."
    },
    {
      question: "Puis-je louer mon camping-car sur Nomadly ?",
      answer: "Oui ! Devenez propriétaire partenaire et gagnez jusqu'à 15 000€/an en louant votre camping-car. Inscription gratuite, vous fixez vos prix et disponibilités. Nomadly gère les réservations, paiements et assurances."
    },
    {
      question: "Comment sont sélectionnés les propriétaires sur Nomadly ?",
      answer: "Chaque propriétaire passe par un processus de vérification : validation d'identité, contrôle technique du véhicule, assurance vérifiée. Seuls les propriétaires sérieux et les véhicules en excellent état sont acceptés sur la plateforme."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Entre Particuliers | Portugal - Pas Cher dès 65€"
        description="Location de camping-car et van entre particuliers au Portugal. Économisez 40% vs agences. Propriétaires vérifiés, assurance incluse. Algarve, Lisbonne, Porto dès 65€/jour."
        keywords="location camping-car entre particuliers, location van entre particuliers, location camping-car particulier portugal, camping-car particulier pas cher, loc van particulier, louer camping-car propriétaire, P2P camping-car"
        canonicalUrl="/location-entre-particuliers"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Location Entre Particuliers", path: "/location-entre-particuliers" }
        ]} 
      />
      <ServiceStructuredData
        serviceName="Location Camping-Car Entre Particuliers Portugal"
        description="Louez un camping-car directement auprès de particuliers vérifiés. Économies garanties, assurance incluse, flexibilité maximale."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto"]}
        priceRange="65-200"
      />
      <FAQStructuredData faqs={p2pFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-20">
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
                  <Star className="h-5 w-5 text-yellow-500" />
                  <div>
                    <div className="font-semibold text-sm">4.8/5</div>
                    <div className="text-xs text-muted-foreground">+1200 avis</div>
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

        {/* Why P2P Section */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              Pourquoi Louer Entre Particuliers ?
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Euro className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Économies Réelles</h3>
                <p className="text-muted-foreground">
                  Sans les marges des agences, vous économisez 30 à 40% sur votre location 
                  de camping-car. Prix dès 65€/jour tout compris.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Contact Humain</h3>
                <p className="text-muted-foreground">
                  Échangez directement avec le propriétaire. Conseils personnalisés, 
                  flexibilité sur les horaires, accueil chaleureux garanti.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Sécurité Totale</h3>
                <p className="text-muted-foreground">
                  Tous les propriétaires et véhicules sont vérifiés. Assurance tous risques 
                  incluse, paiement sécurisé, support 24/7.
                </p>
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
                  Camping-Cars de Particuliers au Portugal
                </h2>
                <p className="text-muted-foreground mt-2">
                  {campervans?.length || 500}+ véhicules de propriétaires vérifiés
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
              Rejoignez les milliers de voyageurs qui économisent grâce à la location entre particuliers.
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
