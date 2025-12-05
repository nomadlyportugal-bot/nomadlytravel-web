import { Button } from "@/components/ui/button";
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
      gradient: "from-emerald-600 to-teal-700",
      bgImage: adventureImage,
      badge: "Populaire",
    },
    {
      title: "Évasion Romantique",
      icon: Heart,
      description: "Vans intimistes et élégants, parfaits pour deux",
      gradient: "from-rose-500 to-pink-600",
      bgImage: romanticImage,
      badge: null,
    },
    {
      title: "Confort Familial",
      icon: Users,
      description: "Grands intégraux haut de gamme pour toute la famille",
      gradient: "from-blue-500 to-indigo-600",
      bgImage: familyImage,
      badge: null,
    },
    {
      title: "Icônes Classiques",
      icon: Sparkles,
      description: "Modèles emblématiques au charme intemporel",
      gradient: "from-amber-500 to-orange-600",
      bgImage: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&q=80",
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
                const Icon = collection.icon;
                return (
                  <CarouselItem key={index} className="pl-4 md:basis-1/2 lg:basis-1/3">
                    <Card className="h-full border-0 overflow-hidden group cursor-pointer hover-lift"
                          onClick={() => navigate("/campervans")}>
                      <CardContent className="p-0 relative">
                        {/* Background image with overlay */}
                        <div className="relative h-72 overflow-hidden">
                          <div 
                            className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                            style={{ backgroundImage: `url('${collection.bgImage}')` }}
                          />
                          <div className={`absolute inset-0 bg-gradient-to-t ${collection.gradient} opacity-80`} />
                          
                          {/* Badge */}
                          {collection.badge && (
                            <div className="absolute top-4 right-4 px-3 py-1 bg-background/90 text-foreground text-xs font-semibold rounded-full">
                              {collection.badge}
                            </div>
                          )}

                          {/* Content */}
                          <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                            <div className="mb-auto">
                              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                <Icon className="h-6 w-6" />
                              </div>
                            </div>
                            
                            <div>
                              <h3 className="text-2xl font-bold mb-2">{collection.title}</h3>
                              <p className="text-white/80 text-sm mb-4 line-clamp-2">
                                {collection.description}
                              </p>
                              <div className="flex items-center text-sm font-medium group-hover:translate-x-2 transition-transform">
                                Découvrir
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </div>
                            </div>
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
