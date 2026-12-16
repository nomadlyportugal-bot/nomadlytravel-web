import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle, Loader2 } from "lucide-react";
import { usePublishedGuides } from "@/hooks/useGuides";
import { useTranslation } from "react-i18next";

const Guides = () => {
  const { i18n } = useTranslation();
  const currentLang = i18n.language || 'fr';
  const { data: guides, isLoading } = usePublishedGuides(currentLang);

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

  const featuredGuide = guides?.[0];
  const otherGuides = guides?.slice(1);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEOHead
        title={currentLang === 'pt' ? 'Guias e Dicas Aluguer Autocaravanas Portugal' : currentLang === 'en' ? 'Campervan Rental Guides & Tips Portugal' : 'Guides et Conseils Location Camping-Car Portugal'}
        description={currentLang === 'pt' ? 'Descubra todos os nossos guias práticos para o seu aluguer.' : currentLang === 'en' ? 'Discover all our practical guides for your campervan rental.' : 'Découvrez tous nos guides pratiques pour réussir votre location de camping-car au Portugal.'}
        keywords="guide location camping-car, conseils camping-car Portugal, prix location, itinéraires Portugal"
        canonicalUrl="/guides"
        structuredData={structuredData}
      />
      <Navbar />

      <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))]">
        {/* Hero */}
        <section className="relative py-20 overflow-hidden bg-gradient-to-br from-primary/5 to-background">
          <div className="container mx-auto px-4 text-center">
            <Badge className="mb-4">Ressources</Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Guides & Conseils</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tout ce que vous devez savoir pour réussir votre location de camping-car au Portugal
            </p>
          </div>
        </section>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : (
          <section className="py-12">
            <div className="container mx-auto px-4">
              {/* Featured Guide */}
              {featuredGuide && (
                <Link to={`/guides/${featuredGuide.slug}`} className="group block mb-12">
                  <Card className="overflow-hidden hover:shadow-xl transition-all">
                    <div className="grid md:grid-cols-2 gap-0">
                      <div className="relative h-64 md:h-auto">
                        <img
                          src={featuredGuide.image_url || "/placeholder.svg"}
                          alt={featuredGuide.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            const img = e.target as HTMLImageElement;
                            if (img.src !== "/placeholder.svg") {
                              img.src = "/placeholder.svg";
                            }
                          }}
                        />
                        <Badge className="absolute top-4 left-4">{featuredGuide.category}</Badge>
                      </div>
                      <div className="p-8 md:p-12 flex flex-col justify-center">
                        <Badge variant="outline" className="w-fit mb-4">À la une</Badge>
                        <h2 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-primary transition-colors">
                          {featuredGuide.title}
                        </h2>
                        <p className="text-muted-foreground mb-6 line-clamp-3">
                          {featuredGuide.excerpt}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>{featuredGuide.read_time}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              )}

              {/* Other Guides Grid */}
              {otherGuides && otherGuides.length > 0 && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {otherGuides.map((guide) => (
                    <Link key={guide.id} to={`/guides/${guide.slug}`} className="group">
                      <Card className="overflow-hidden h-full hover:shadow-lg transition-all">
                        <div className="relative h-48 overflow-hidden">
                          <img
                            src={guide.image_url || "/placeholder.svg"}
                            alt={guide.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onError={(e) => {
                              const img = e.target as HTMLImageElement;
                              if (img.src !== "/placeholder.svg") {
                                img.src = "/placeholder.svg";
                              }
                            }}
                          />
                          <Badge className="absolute top-3 left-3">{guide.category}</Badge>
                        </div>
                        <CardContent className="p-5">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                            <Clock className="h-4 w-4" />
                            <span>{guide.read_time}</span>
                          </div>
                          <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {guide.title}
                          </h3>
                          <p className="text-muted-foreground text-sm line-clamp-2">
                            {guide.excerpt}
                          </p>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}

              {(!guides || guides.length === 0) && (
                <div className="text-center py-20">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">Aucun guide disponible</h2>
                  <p className="text-muted-foreground">Revenez bientôt pour découvrir nos guides.</p>
                </div>
              )}

              {/* CTA */}
              <div className="mt-16 text-center bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8 md:p-12">
                <h2 className="text-2xl md:text-3xl font-bold mb-4">Prêt à partir à l'aventure ?</h2>
                <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                  Découvrez notre flotte de camping-cars et réservez votre véhicule dès maintenant
                </p>
                <Button size="lg" className="w-full sm:w-auto h-auto whitespace-normal py-4 px-6 text-center" asChild>
                  <Link to="/campervans">Voir les camping-cars</Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Guides;
