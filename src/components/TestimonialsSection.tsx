import { Card, CardContent } from "@/components/ui/card";
import { Star, MapPin } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "Marie & Pierre",
      location: "Lyon",
      trip: "Road trip Algarve",
      date: "Mai 2024",
      rating: 5,
      comment:
        "Expérience incroyable ! Le camping-car était impeccable et parfaitement équipé. Le propriétaire était très réactif et nous a donné de super conseils. On recommande à 100% !",
    },
    {
      name: "Sophie",
      location: "Paris",
      trip: "Côte d'Azur",
      date: "Juillet 2024",
      rating: 5,
      comment:
        "Notre premier road trip en famille et c'était magique ! Le van était spacieux, très propre et tout était parfaitement organisé. Les enfants ont adoré l'aventure !",
    },
    {
      name: "Thomas & Julie",
      location: "Bordeaux",
      trip: "Portugal du Nord",
      date: "Juin 2024",
      rating: 5,
      comment:
        "Un voyage inoubliable ! La liberté de voyager à notre rythme avec tout le confort nécessaire. Le service client est au top, toujours à l'écoute. Nous repartons cet été !",
    },
    {
      name: "Lucas",
      location: "Marseille",
      trip: "Andalousie",
      date: "Avril 2024",
      rating: 5,
      comment:
        "Parfait pour découvrir l'Espagne autrement ! Le camping-car était en excellent état, facile à conduire. Une expérience que je recommande vivement à tous les aventuriers !",
    },
  ];

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-6 py-3 rounded-full mb-6 text-lg font-bold">
            <Star className="h-6 w-6 fill-primary" />
            <span>4.8/5 basé sur 50,000+ avis certifiés</span>
            <Star className="h-6 w-6 fill-primary" />
          </div>
          <h2 className="mb-4">Ce que disent nos voyageurs</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Des milliers d'aventures partagées
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {testimonials.map((testimonial, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/2">
                  <Card className="h-full border-border/50">
                    <CardContent className="p-6">
                      {/* Rating */}
                      <div className="flex gap-1 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="h-5 w-5 fill-primary text-primary"
                          />
                        ))}
                      </div>

                      {/* Comment */}
                      <p className="text-muted-foreground mb-6 leading-relaxed">
                        "{testimonial.comment}"
                      </p>

                      {/* Author info */}
                      <div className="border-t border-border/50 pt-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-semibold">{testimonial.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {testimonial.location}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-1 text-sm text-muted-foreground mb-1">
                              <MapPin className="h-3 w-3" />
                              <span>{testimonial.trip}</span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {testimonial.date}
                            </p>
                          </div>
                        </div>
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

        {/* Logos de confiance */}
        <div className="mt-12 text-center">
          <p className="text-sm text-muted-foreground mb-4">Nos avis sont vérifiés par</p>
          <div className="flex items-center justify-center gap-8 flex-wrap">
            <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <Star className="h-5 w-5 fill-current" />
              <span className="font-semibold">TrustPilot</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <Star className="h-5 w-5 fill-current" />
              <span className="font-semibold">Google Reviews</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
