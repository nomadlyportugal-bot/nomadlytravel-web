import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Users, CheckCircle } from "lucide-react";

const guides = [
  {
    id: 1,
    title: "Guide complet : Bien choisir son camping-car de location",
    excerpt: "Découvrez tous nos conseils pour choisir le camping-car idéal selon vos besoins : nombre de voyageurs, budget, type de trajet.",
    category: "Conseils pratiques",
    readTime: "8 min",
    image: "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=400",
    content: [
      "Le choix d'un camping-car de location dépend de plusieurs critères essentiels. Tout d'abord, le nombre de voyageurs : pour un couple, un van compact de 2 places suffit (75-85€/jour). Pour une famille, optez pour un camping-car 4-6 places (95-145€/jour).",
      "Le budget est également crucial. En moyenne, comptez 75€ à 145€ par jour pour la location, plus le carburant. L'assurance est généralement incluse dans nos tarifs.",
      "Le type de trajet influence aussi votre choix : pour les routes de montagne, privilégiez un véhicule compact et maniable. Pour les longs trajets sur autoroute, un grand camping-car offrira plus de confort."
    ]
  },
  {
    id: 2,
    title: "Prix location camping-car au Portugal : Guide tarifaire 2024",
    excerpt: "Tous les prix détaillés pour louer un camping-car au Portugal : tarifs journaliers, frais supplémentaires, assurances.",
    category: "Budget",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?w=400",
    content: [
      "Les tarifs de location varient selon le type de véhicule : Van compact 2 places : 75-85€/jour, Camping-car 4 places : 95-110€/jour, Grand camping-car familial 6 places : 125-145€/jour.",
      "L'assurance tous risques est incluse dans nos tarifs. Le kilométrage est illimité sur tous nos véhicules.",
      "Conseils pour économiser : Réservez à l'avance (jusqu'à -15%), Louez pour une semaine minimum (-10%), Évitez la haute saison (juillet-août)."
    ]
  },
  {
    id: 3,
    title: "Top 5 des meilleurs itinéraires en camping-car au Portugal",
    excerpt: "Découvrez les routes les plus spectaculaires du Portugal, parfaites pour un road trip en camping-car.",
    category: "Destinations",
    readTime: "10 min",
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400",
    content: [
      "1. La Côte Atlantique (Lisbonne - Porto) : 320 km, 7 jours. Plages sauvages, villages de pêcheurs authentiques, gastronomie exceptionnelle.",
      "2. Parc National Peneda-Gerês : 180 km, 5 jours. Montagnes, cascades, villages traditionnels. Idéal pour la randonnée.",
      "3. L'Algarve écotouristique : 450 km, 10 jours. Criques secrètes, falaises spectaculaires, réserves naturelles.",
      "4. Vallée du Douro : Route des vins, paysages en terrasses, quintas traditionnelles.",
      "5. Costa Vicentina : Côte sauvage préservée, surf, nature intacte."
    ]
  },
  {
    id: 4,
    title: "Camping-car au Portugal : Où dormir et stationner légalement",
    excerpt: "Tous les bons plans pour stationner votre camping-car : aires, parkings autorisés, campings recommandés.",
    category: "Pratique",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?w=400",
    content: [
      "Au Portugal, le stationnement sauvage est toléré mais réglementé. Les aires de camping-car sont nombreuses et bien équipées (5-15€/nuit).",
      "Nos spots recommandés : Aires à Lisbonne (Parque das Nações), Porto (Vila Nova de Gaia), Algarve (Lagos, Sagres).",
      "Applications utiles : Park4Night, iOverlander pour trouver des emplacements. Respectez l'environnement et les règles locales."
    ]
  },
  {
    id: 5,
    title: "Liste de contrôle : Préparer son premier voyage en camping-car",
    excerpt: "La checklist complète pour ne rien oublier avant de partir en road trip.",
    category: "Débutants",
    readTime: "5 min",
    image: "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=400",
    content: [
      "Documents obligatoires : Permis B valide, Carte d'identité/passeport, Assurance (incluse), Carte bancaire pour caution.",
      "Équipements fournis : Vaisselle complète, Literie, Équipement camping, GPS.",
      "À prévoir : Provisions et eau, Vêtements adaptés, Cartes et guides, Trousse de premiers secours.",
      "Vérifications avant départ : État du véhicule, Niveaux (huile, eau, gaz), Fonctionnement équipements."
    ]
  },
  {
    id: 6,
    title: "Location camping-car pas cher : 10 astuces pour économiser",
    excerpt: "Nos meilleurs conseils pour louer un camping-car au meilleur prix sans compromis sur la qualité.",
    category: "Budget",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=400",
    content: [
      "1. Réservez tôt : Jusqu'à -15% de réduction. 2. Hors saison : Mai-juin et septembre-octobre sont idéals. 3. Location longue durée : -10% à partir de 7 jours.",
      "4. Comparez les options : Choisissez la taille adaptée à vos besoins. 5. Cuisinez : Économisez sur les restaurants. 6. Aires gratuites : Privilégiez les stationnements gratuits.",
      "7. Kilométrage : Planifiez vos itinéraires (illimité chez nous). 8. Carburant : Roulez à vitesse modérée. 9. Partage : Voyagez à plusieurs. 10. Évitez les extras : L'essentiel est inclus."
    ]
  }
];

const Guides = () => {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Guides et Conseils Location Camping-Car",
    "description": "Tous nos guides pratiques pour réussir votre location de camping-car au Portugal",
    "blogPost": guides.map(guide => ({
      "@type": "BlogPosting",
      "headline": guide.title,
      "description": guide.excerpt,
      "image": guide.image,
      "datePublished": "2024-01-01",
      "author": {
        "@type": "Organization",
        "name": "Nomadly"
      }
    }))
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Guides et Conseils Location Camping-Car Portugal"
        description="Découvrez tous nos guides pratiques : comment choisir son camping-car, prix détaillés, meilleurs itinéraires au Portugal, conseils stationnement. Tout pour réussir votre road trip."
        keywords="guide location camping-car, conseils camping-car Portugal, prix location camping-car, itinéraires Portugal, où dormir camping-car, stationnement camping-car"
        canonicalUrl="/guides"
        structuredData={structuredData}
      />
      <Navbar />
      <main className="flex-1 pt-20">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h1 className="mb-4">Guides et Conseils Location Camping-Car</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
                Tous nos conseils d'experts pour réussir votre location de camping-car au Portugal
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {guides.map((guide) => (
                <Card key={guide.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={guide.image}
                      alt={guide.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <Badge className="absolute top-4 left-4" variant="secondary">
                      {guide.category}
                    </Badge>
                  </div>
                  <CardHeader>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Clock className="h-4 w-4" />
                      <span>{guide.readTime}</span>
                    </div>
                    <CardTitle className="line-clamp-2">{guide.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 line-clamp-3">
                      {guide.excerpt}
                    </p>
                    <div className="space-y-3 mb-4">
                      {guide.content.slice(0, 2).map((paragraph, idx) => (
                        <div key={idx} className="flex gap-2">
                          <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {paragraph}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Button variant="outline" className="w-full">
                      Lire le guide complet
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* CTA Section */}
            <div className="mt-16 text-center bg-primary/5 rounded-lg p-8">
              <h2 className="text-3xl font-bold mb-4">Prêt à partir à l'aventure ?</h2>
              <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
                Découvrez notre flotte de camping-cars et réservez votre véhicule dès maintenant
              </p>
              <Button size="lg" onClick={() => window.location.href = '/campervans'}>
                Voir tous les camping-cars disponibles
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Guides;
