import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mountain, Heart, Users, Sparkles } from "lucide-react";
import { useInView } from "react-intersection-observer";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import adventureImage from "@/assets/collections/adventure-extreme.png";
import romanticImage from "@/assets/collections/romantic-escape.png";
import familyImage from "@/assets/collections/family-comfort.png";
import classicImage from "@/assets/collections/classic-icons.png";

const CollectionsCarousel = () => {
  const navigate = useNavigate();
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const collections = [
    {
      title: "Aventure Extrême",
      icon: Mountain,
      description: "Vans tout-terrain pour les routes les plus sauvages",
      bgImage: adventureImage,
      badge: "Populaire",
    },
    {
      title: "Évasion Romantique",
      icon: Heart,
      description: "Vans intimistes et élégants, parfaits pour deux",
      bgImage: romanticImage,
      badge: null,
    },
    {
      title: "Confort Familial",
      icon: Users,
      description: "Grands intégraux haut de gamme pour toute la famille",
      bgImage: familyImage,
      badge: null,
    },
    {
      title: "Icônes Classiques",
      icon: Sparkles,
      description: "Modèles emblématiques au charme intemporel",
      bgImage: classicImage,
      badge: "Nouveau",
    },
  ];

  return (
    <section ref={ref} className="py-24 bg-muted/30">
      <div className="container">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-primary/10 text-primary rounded-full">
            Collections
          </span>
          <h2 className="mb-4">Nos Sélections Exclusives</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Découvrez nos collections thématiques, soigneusement sélectionnées
          </p>
        </div>

        <div className={`max-w-6xl mx-auto ${inView ? "animate-fade-in stagger-2" : "opacity-0"}`}>
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {collections.map((collection, index) => {
                return (
                  <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full border-0 overflow-hidden group cursor-pointer rounded-2xl"
                          onClick={() => navigate("/campervans")}>
                      <CardContent className="p-0 relative">
                        {/* Background image without color filter - Optimized */}
                        <div className="relative h-80 overflow-hidden rounded-2xl">
                          <img 
                            src={collection.bgImage}
                            alt={`Collection ${collection.title} - Location camping-car ${collection.description.toLowerCase()} - Nomadly Portugal`}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                            width={640}
                            height={480}
                          />
                          {/* Subtle dark gradient at bottom for text readability only */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                          
                          {/* Badge */}
                          {collection.badge && (
                            <div className="absolute top-4 right-4 px-3 py-1 bg-white text-foreground text-xs font-semibold rounded-full">
                              {collection.badge}
                            </div>
                          )}

                          {/* Content - positioned at bottom left */}
                          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                            <h3 className="text-3xl font-serif font-bold mb-2 tracking-tight">
                              {collection.title}
                            </h3>
                            <p className="text-white/90 text-sm mb-4">
                              {collection.description}
                            </p>
                            <button className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-foreground text-sm font-medium rounded-full hover:bg-white/90 transition-colors">
                              <ArrowRight className="h-4 w-4" />
                              Découvrir
                            </button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious className="hidden md:flex -left-4" />
            <CarouselNext className="hidden md:flex -right-4" />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default CollectionsCarousel;
