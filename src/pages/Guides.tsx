import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle, Loader2 } from "lucide-react";
import { usePublishedGuides } from "@/hooks/useGuides";

const Guides = () => {
  const { data: guides, isLoading } = usePublishedGuides();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "name": "Guides et Conseils Location Camping-Car",
    "description": "Tous nos guides pratiques pour réussir votre location de camping-car au Portugal",
    "blogPost": (guides || []).map(guide => ({
      "@type": "BlogPosting",
      "headline": guide.title,
      "description": guide.excerpt,
      "image": guide.image_url,
      "datePublished": guide.created_at,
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

            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {guides?.map((guide) => (
                  <Card key={guide.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={guide.image_url || "https://images.unsplash.com/photo-1527786356703-4b100091cd2c?w=400"}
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
                        <span>{guide.read_time}</span>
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
                      <Button variant="outline" className="w-full" asChild>
                        <Link to={`/guides/${guide.id}`}>Lire le guide complet</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                {(!guides || guides.length === 0) && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    Aucun guide disponible pour le moment.
                  </div>
                )}
              </div>
            )}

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
