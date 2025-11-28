import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const CollectionsCarousel = () => {
  const navigate = useNavigate();

  const collections = [
    {
      title: "L'Aventure Extrême",
      emoji: "🏔️",
      description: "Vans tout-terrain et 4x4 aménagés pour les routes les plus sauvages",
      gradient: "from-emerald-500/20 to-teal-500/20",
    },
    {
      title: "L'Évasion Romantique",
      emoji: "💕",
      description: "Vans compacts et élégants, parfaits pour deux",
      gradient: "from-rose-500/20 to-pink-500/20",
    },
    {
      title: "Le Confort Familial",
      emoji: "👨‍👩‍👧‍👦",
      description: "Grands intégraux haut de gamme pour toute la famille",
      gradient: "from-blue-500/20 to-indigo-500/20",
    },
    {
      title: "Les Icônes du Road Trip",
      emoji: "🚐",
      description: "Modèles classiques et emblématiques revisités",
      gradient: "from-amber-500/20 to-orange-500/20",
    },
  ];

  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4">Collections Exclusives</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Découvrez nos sélections thématiques
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {collections.map((collection, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                  <Card className="h-full border-border/50 overflow-hidden group hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-0">
                      <div className={`h-48 bg-gradient-to-br ${collection.gradient} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}>
                        <span className="text-8xl">{collection.emoji}</span>
                      </div>
                      <div className="p-6">
                        <h3 className="text-xl font-bold mb-3">{collection.title}</h3>
                        <p className="text-muted-foreground mb-4 min-h-[3rem]">
                          {collection.description}
                        </p>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => navigate("/campervans")}
                        >
                          Découvrir
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  );
};

export default CollectionsCarousel;
