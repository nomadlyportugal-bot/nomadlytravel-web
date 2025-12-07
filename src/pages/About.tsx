import { useNavigate } from "react-router-dom";
import { useInView } from "react-intersection-observer";
import { Compass, Target, Users, Leaf, DollarSign, Globe, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SEOHead from "@/components/SEOHead";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import roadTripImage from "@/assets/road-trip.jpg";

const About = () => {
  const navigate = useNavigate();
  const [heroRef, heroInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [storyRef, storyInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [foundersRef, foundersInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [engagementRef, engagementInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [valuesRef, valuesInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [ctaRef, ctaInView] = useInView({ triggerOnce: true, threshold: 0.1 });

  const engagementPillars = [
    {
      icon: Globe,
      title: "Accessibilité",
      description: "Le voyage en camping-car accessible à tous, économiquement viable"
    },
    {
      icon: DollarSign,
      title: "Économie Collaborative",
      description: "Réduire les coûts pour les locataires, générer des revenus pour les propriétaires"
    },
    {
      icon: Leaf,
      title: "Éco-responsabilité",
      description: "Optimiser l'utilisation des ressources et réduire l'empreinte carbone"
    },
    {
      icon: Users,
      title: "Communauté",
      description: "Une communauté basée sur le partage et l'écotourisme"
    }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Nomadly",
    "url": "https://nomadly.lovable.app",
    "description": "Plateforme de location de camping-cars entre particuliers au Portugal",
    "founders": [
      {
        "@type": "Person",
        "name": "Franck Salomon",
        "jobTitle": "Expert SEO"
      },
      {
        "@type": "Person",
        "name": "Stéphane Dordoigne",
        "jobTitle": "Gestionnaire"
      }
    ]
  };

  return (
    <>
      <SEOHead
        title="À propos de Nomadly"
        description="Découvrez l'histoire de Nomadly, plateforme de location de camping-cars entre particuliers créée par Franck et Stéphane. Économie collaborative, éco-responsabilité et communauté."
        keywords="à propos Nomadly, location camping-car particuliers, économie collaborative, voyage éco-responsable, Franck Salomon, Stéphane Dordoigne"
        canonicalUrl="/about"
        structuredData={structuredData}
      />
      <Navbar />
      
      <main className="min-h-screen">
        {/* Hero Section */}
        <section
          ref={heroRef}
          className="relative min-h-[60vh] md:min-h-[70vh] flex items-center justify-center overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${roadTripImage})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background" />
          
          <div
            className={`relative z-10 container mx-auto px-4 text-center transition-all duration-1000 ${
              heroInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              La Route de l'Économie Partagée
              <br />
              <span className="text-primary">et de l'Évasion</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
              Bienvenue sur Nomadly, l'aventure de deux passionnés qui ont décidé de réinventer 
              la location de camping-car entre particuliers.
            </p>
          </div>
        </section>

        {/* Notre Histoire */}
        <section ref={storyRef} className="py-16 md:py-24 bg-muted/30">
          <div
            className={`container mx-auto px-4 transition-all duration-700 ${
              storyInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <div className="max-w-4xl mx-auto text-center">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-primary/10">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold mb-6">Notre Histoire</h2>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Nomadly est née de la rencontre de <strong>Franck</strong> et <strong>Stéphane</strong>, 
                deux passionnés qui ont décidé de réinventer la location de camping-car entre particuliers 
                en y ajoutant une dimension économique et collaborative forte.
              </p>
            </div>
          </div>
        </section>

        {/* Fondateurs */}
        <section ref={foundersRef} className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <h2
              className={`text-2xl md:text-4xl font-bold text-center mb-12 transition-all duration-700 ${
                foundersInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              Les Fondateurs
            </h2>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Franck */}
              <Card
                className={`overflow-hidden transition-all duration-700 delay-100 ${
                  foundersInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <Compass className="w-10 h-10 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-bold">Franck Salomon</h3>
                      <p className="text-primary font-medium">Le Compas Numérique</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Expert en SEO, Franck est celui qui s'assure que vous nous trouviez facilement, 
                    où que vous soyez sur la toile. Sa mission est de rendre l'accès à l'évasion en 
                    camping-car plus simple et plus économique que jamais, en optimisant chaque recoin 
                    de notre plateforme Nomadly pour une expérience utilisateur fluide et intuitive.
                  </p>
                </CardContent>
              </Card>

              {/* Stéphane */}
              <Card
                className={`overflow-hidden transition-all duration-700 delay-200 ${
                  foundersInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                      <Target className="w-10 h-10 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-bold">Stéphane Dordoigne</h3>
                      <p className="text-primary font-medium">Le Moteur de l'Expérience</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    Gestionnaire aguerri, Stéphane est le garant de la qualité et de la fluidité de 
                    vos locations. Il orchestre chaque détail pour que propriétaires et locataires 
                    vivent une expérience sereine et économiquement avantageuse. Sa vision : faire de 
                    chaque location via Nomadly un souvenir mémorable et intelligent, sans tracas.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Notre Engagement */}
        <section ref={engagementRef} className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div
              className={`text-center mb-12 transition-all duration-700 ${
                engagementInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              <h2 className="text-2xl md:text-4xl font-bold mb-4">Notre Engagement</h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Démocratiser l'Accès au Voyage et Optimiser les Ressources
              </p>
            </div>

            <div className="max-w-4xl mx-auto mb-12">
              <Card
                className={`transition-all duration-700 delay-100 ${
                  engagementInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                }`}
              >
                <CardContent className="p-6 md:p-8">
                  <p className="text-muted-foreground leading-relaxed text-center">
                    Nous avons créé Nomadly avec une conviction forte : le voyage en camping-car doit être 
                    accessible à tous, économiquement viable et respectueux de notre planète. Notre plateforme 
                    est née de l'envie de démocratiser et faciliter la location de camping-car entre particuliers, 
                    en bâtissant une véritable communauté basée sur le partage et l'écotourisme, synonyme 
                    d'économie collaborative.
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {engagementPillars.map((pillar, index) => (
                <Card
                  key={pillar.title}
                  className={`text-center transition-all duration-700 hover:shadow-lg ${
                    engagementInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}
                  style={{ transitionDelay: `${(index + 2) * 100}ms` }}
                >
                  <CardContent className="p-6">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <pillar.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-bold mb-2">{pillar.title}</h3>
                    <p className="text-sm text-muted-foreground">{pillar.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Nos Valeurs */}
        <section ref={valuesRef} className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div
              className={`max-w-4xl mx-auto transition-all duration-700 ${
                valuesInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
            >
              <h2 className="text-2xl md:text-4xl font-bold text-center mb-8">
                Un Tourisme Plus Intelligent
              </h2>

              <Card className="mb-8">
                <CardContent className="p-6 md:p-8">
                  <p className="text-muted-foreground leading-relaxed mb-6">
                    Nous croyons en un tourisme plus intelligent, où le partage des véhicules permet de 
                    réduire les coûts pour les locataires et de générer des revenus pour les propriétaires.
                  </p>
                  
                  <blockquote className="border-l-4 border-primary pl-6 py-4 bg-primary/5 rounded-r-lg">
                    <p className="text-foreground italic font-medium">
                      "En louant via Nomadly, vous participez à une économie collaborative, optimisez 
                      l'utilisation des ressources (en évitant l'achat coûteux pour une utilisation ponctuelle), 
                      réduisez votre empreinte carbone et découvrez la liberté de voyager autrement, 
                      sans peser sur votre budget."
                    </p>
                  </blockquote>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA Final */}
        <section ref={ctaRef} className="py-16 md:py-24 bg-primary/5">
          <div
            className={`container mx-auto px-4 text-center transition-all duration-700 ${
              ctaInView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <h2 className="text-2xl md:text-4xl font-bold mb-4">
              Rejoignez notre communauté Nomadly
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Prenez le volant de votre prochaine aventure, à la fois écoresponsable et économiquement maline !
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => navigate("/campervans")}
                className="text-lg px-8 py-6"
              >
                Louer un camping-car
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate("/become-owner")}
                className="text-lg px-8 py-6"
              >
                Devenir propriétaire
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default About;
