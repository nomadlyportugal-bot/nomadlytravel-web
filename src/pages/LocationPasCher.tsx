import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData, ServiceStructuredData, ProductSchema, RentalCarSchema } from "@/components/seo";
import FAQStructuredData from "@/components/seo/FAQStructuredData";
import { useCampervans } from "@/hooks/useCampervans";
import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Euro, Shield, Star, CheckCircle, Percent, TrendingDown, BadgeCheck, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const LocationPasCher = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  const { data: stats } = usePlatformStats();
  
  // Véhicules les moins chers d'abord
  const cheapestCampervans = [...(campervans || [])]
    .sort((a, b) => a.price_per_day - b.price_per_day)
    .slice(0, 9);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Location Camping-Car Pas Cher Portugal - Nomadly",
    "description": "Location de camping-car et van aménagé pas cher au Portugal. Les meilleurs prix du marché dès 65€/jour en Algarve, Lisbonne, Porto. Économisez jusqu'à 40%.",
    "url": "https://nomadlytravel.com/location-camping-car-pas-cher",
    "provider": {
      "@type": "Organization",
      "name": "Nomadly",
      "url": "https://nomadlytravel.com"
    },
    "areaServed": {
      "@type": "Country",
      "name": "Portugal"
    },
    "serviceType": "Location de véhicules économique",
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "65",
      "highPrice": "200",
      "priceCurrency": "EUR",
      "offerCount": campervans?.length || 0
    },
    ...(stats?.total_reviews && stats.total_reviews > 0 && stats?.average_owner_rating && stats.average_owner_rating > 0 ? {
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": stats.average_owner_rating.toFixed(1),
        "reviewCount": stats.total_reviews.toString(),
        "bestRating": "5"
      }
    } : {})
  };

  const pasCherFAQs = [
    {
      question: "Quel est le prix minimum pour louer un camping-car au Portugal ?",
      answer: "Sur Nomadly, la location de camping-car au Portugal commence à partir de 65€/jour. Ce tarif économique inclut l'assurance tous risques et le kilométrage illimité. C'est le meilleur prix du marché pour une location de qualité."
    },
    {
      question: "Comment trouver une location de van pas cher en Algarve ?",
      answer: "Pour une location de van pas cher en Algarve, utilisez Nomadly. Notre plateforme de location entre particuliers propose des vans aménagés dès 65€/jour à Faro, Lagos et Albufeira. Réservez à l'avance pour les meilleurs tarifs."
    },
    {
      question: "La location pas cher est-elle de qualité ?",
      answer: "Absolument ! Nos prix économiques sont possibles grâce à la location directe entre particuliers (pas d'intermédiaire). Tous les véhicules sont vérifiés, entretenus et l'assurance est incluse."
    },
    {
      question: "Quand réserver pour avoir le meilleur prix ?",
      answer: "Pour obtenir les meilleurs prix de location camping-car au Portugal : réservez 2-3 mois à l'avance, privilégiez la basse saison (octobre-avril), et choisissez des locations de 7 jours ou plus pour bénéficier de remises."
    },
    {
      question: "Y a-t-il des frais cachés sur Nomadly ?",
      answer: "Non, zéro frais cachés ! Le prix affiché inclut : assurance tous risques, kilométrage illimité, équipement de base. Seules les options supplémentaires (vélos, GPS) sont en supplément, clairement indiquées."
    },
    {
      question: "Comment économiser sur ma location de camping-car ?",
      answer: "Astuces pour économiser : 1) Réservez tôt, 2) Choisissez la basse saison, 3) Optez pour 7+ jours de location, 4) Comparez les véhicules similaires, 5) Utilisez Nomadly (30-40% moins cher que les agences)."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Pas Cher Portugal | Van dès 65€/jour | Nomadly"
        description="🚐 Location camping-car & van VRAIMENT pas cher au Portugal. Dès 65€/jour en Algarve, Lisbonne, Porto. Économisez 40% vs agences. Assurance incluse, 0 frais cachés. Meilleur prix garanti!"
        keywords="location camping-car pas cher, location van pas cher portugal, camping-car economique algarve, van aménagé pas cher, location camping-car petit prix, loc van economique portugal, meilleur prix camping-car"
        canonicalUrl="/location-camping-car-pas-cher"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData 
        items={[
          { name: "Location Pas Cher", path: "/location-camping-car-pas-cher" }
        ]} 
      />
      <ServiceStructuredData
        serviceName="Location Camping-Car Pas Cher Portugal"
        description="Les meilleurs prix pour louer un camping-car au Portugal. Location économique dès 65€/jour en Algarve, Lisbonne, Porto."
        areaServed={["Portugal", "Algarve", "Lisbonne", "Porto", "Faro"]}
        priceRange="65-150"
        aggregateRating={stats?.total_reviews && stats.total_reviews > 0 ? { ratingValue: stats.average_owner_rating, reviewCount: stats.total_reviews } : undefined}
      />
      <ProductSchema 
        productName="Location Camping-Car Pas Cher Portugal"
        description="Location économique de camping-car et van aménagé au Portugal. Meilleur prix garanti dès 65€/jour."
        priceRange={{ min: 65, max: 150 }}
      />
      <RentalCarSchema pricePerDay={65} />
      <FAQStructuredData faqs={pasCherFAQs} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section - Focus Prix */}
        <section className="relative bg-gradient-to-br from-green-600/20 via-background to-primary/10 py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl">
              <div className="flex items-center gap-2 text-green-600 mb-4">
                <TrendingDown className="h-5 w-5" />
                <span className="text-sm font-bold uppercase tracking-wider">Meilleur Prix Garanti</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 speakable-headline">
                Location <span className="text-primary">Camping-Car</span>
                <br /><span className="text-green-600">Pas Cher</span> au Portugal
                <br />
                <span className="text-2xl md:text-3xl font-normal text-muted-foreground speakable-price">
                  À partir de seulement 65€/jour
                </span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl speakable-description">
                Louez un camping-car ou van aménagé <strong>vraiment pas cher</strong> au Portugal. 
                Grâce à notre modèle de location entre particuliers, vous <strong>économisez 30 à 40%</strong> par rapport 
                aux agences traditionnelles. Zéro frais cachés, assurance incluse.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="flex items-center gap-2 bg-green-500/10 backdrop-blur-sm rounded-lg p-3 border border-green-500/20">
                  <Euro className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="font-bold text-lg text-green-600">65€</div>
                    <div className="text-xs text-muted-foreground">Prix minimum/jour</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Percent className="h-5 w-5 text-primary" />
                  <div>
                    <div className="font-semibold text-sm">-40%</div>
                    <div className="text-xs text-muted-foreground">vs agences</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Shield className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="font-semibold text-sm">0€ frais</div>
                    <div className="text-xs text-muted-foreground">Cachés</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-background/80 backdrop-blur-sm rounded-lg p-3 border">
                  <Shield className="h-5 w-5 text-green-500" />
                  <div>
                    <div className="font-semibold text-sm">Assurance</div>
                    <div className="text-xs text-muted-foreground">Tous risques incluse</div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link to="/campervans">
                  <Button size="lg" className="gap-2 bg-green-600 hover:bg-green-700">
                    <TrendingDown className="h-4 w-4" />
                    Voir les prix les plus bas
                  </Button>
                </Link>
                <Link to="/campervans-algarve">
                  <Button size="lg" variant="outline" className="gap-2">
                    Location Algarve dès 65€
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Why Cheap Section */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
              Pourquoi Nos Prix Sont Si Bas ?
            </h2>
            <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Pas de magie, juste un modèle économique intelligent qui vous fait économiser.
            </p>
            
            <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BadgeCheck className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Pas d'Intermédiaire</h3>
                <p className="text-sm text-muted-foreground">
                  Location directe entre particuliers = pas de marge d'agence
                </p>
              </div>
              
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Véhicules Personnels</h3>
                <p className="text-sm text-muted-foreground">
                  Les propriétaires rentabilisent leur véhicule sans surcoût
                </p>
              </div>
              
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Euro className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Frais Plateforme Bas</h3>
                <p className="text-sm text-muted-foreground">
                  Commission réduite = économies répercutées sur vous
                </p>
              </div>
              
              <div className="text-center p-6 rounded-xl bg-muted/50">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="font-semibold mb-2">Tout Inclus</h3>
                <p className="text-sm text-muted-foreground">
                  Assurance, km illimité inclus = pas de surprise à la fin
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Cheapest Campervans */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold text-foreground">
                  Nos Camping-Cars les Moins Chers
                </h2>
                <p className="text-muted-foreground mt-2">
                  Les meilleurs prix du Portugal, triés du moins cher au plus cher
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
                {cheapestCampervans.map((campervan, index) => (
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

        {/* Price Comparison */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
              Comparatif des Prix : Nomadly vs Agences
            </h2>
            
            <div className="max-w-3xl mx-auto">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-muted">
                      <th className="p-4 text-left font-semibold">Type de véhicule</th>
                      <th className="p-4 text-center font-semibold">Agences traditionnelles</th>
                      <th className="p-4 text-center font-semibold text-green-600">Nomadly</th>
                      <th className="p-4 text-center font-semibold">Économie</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-4">Van aménagé 2 places</td>
                      <td className="p-4 text-center text-muted-foreground line-through">100€/jour</td>
                      <td className="p-4 text-center font-bold text-green-600">65€/jour</td>
                      <td className="p-4 text-center text-green-600 font-semibold">-35%</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-4">Camping-car 4 places</td>
                      <td className="p-4 text-center text-muted-foreground line-through">140€/jour</td>
                      <td className="p-4 text-center font-bold text-green-600">85€/jour</td>
                      <td className="p-4 text-center text-green-600 font-semibold">-39%</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-4">Camping-car familial 6 places</td>
                      <td className="p-4 text-center text-muted-foreground line-through">200€/jour</td>
                      <td className="p-4 text-center font-bold text-green-600">120€/jour</td>
                      <td className="p-4 text-center text-green-600 font-semibold">-40%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-muted-foreground mt-4 text-center">
                * Prix moyens constatés. Assurance incluse sur Nomadly.
              </p>
            </div>
          </div>
        </section>

        {/* SEO Content */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-lg dark:prose-invert">
              <h2>Location de Camping-Car Pas Cher au Portugal</h2>
              <p>
                Vous cherchez une <strong>location de camping-car pas cher au Portugal</strong> ? 
                Nomadly est la solution idéale pour un <strong>road trip économique</strong> en 
                Algarve, Lisbonne ou Porto. Notre plateforme de location entre particuliers 
                vous permet de louer un van aménagé ou camping-car à prix réduit.
              </p>
              
              <h3>Meilleur Prix Garanti - Dès 65€/jour</h3>
              <p>
                Nos prix commencent à seulement <strong>65€ par jour</strong>, assurance tous risques 
                et kilométrage illimité inclus. C'est en moyenne <strong>30 à 40% moins cher</strong> que 
                les agences de location traditionnelles. Comment ? Pas d'intermédiaire coûteux, 
                juste des propriétaires qui partagent leur véhicule.
              </p>

              <h3>Location Van Pas Cher en Algarve</h3>
              <p>
                L'<strong>Algarve</strong> est la destination idéale pour un <strong>road trip pas cher</strong> 
                en van aménagé. Plages paradisiaques, falaises spectaculaires, spots de camping gratuits... 
                Et avec Nomadly, la <strong>location de van en Algarve</strong> est accessible à tous les budgets.
              </p>

              <h3>Camping-Car Économique à Lisbonne et Porto</h3>
              <p>
                Depuis <strong>Lisbonne</strong> ou <strong>Porto</strong>, partez explorer le Portugal en 
                camping-car sans vous ruiner. Nos véhicules <strong>pas chers</strong> sont parfaitement 
                équipés pour un voyage confortable. Location économique, expérience premium.
              </p>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
              Questions sur les Prix et Tarifs
            </h2>
            
            <div className="max-w-3xl mx-auto space-y-4">
              {pasCherFAQs.map((faq, index) => (
                <div key={index} className="bg-muted/50 rounded-lg p-6 border">
                  <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-green-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Réservez au Meilleur Prix Maintenant
            </h2>
            <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
              Véhicules disponibles dès 65€/jour. Assurance incluse, 0 frais cachés.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/campervans">
                <Button size="lg" variant="secondary" className="gap-2">
                  <TrendingDown className="h-4 w-4" />
                  Voir tous les prix
                </Button>
              </Link>
              <Link to="/campervans-algarve">
                <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-green-600 gap-2">
                  Location Algarve Pas Cher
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

export default LocationPasCher;
