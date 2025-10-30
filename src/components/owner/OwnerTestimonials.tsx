import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const testimonials = [
  {
    name: "Pierre",
    location: "Paris 🇫🇷",
    rating: 5,
    comment: "J'ai amorti mon camping-car en 2 ans grâce à Nomadly. Le système d'états des lieux digitaux me rassure totalement.",
    bookings: 120,
    revenue: 18500,
    initials: "PD",
  },
  {
    name: "Maria",
    location: "Lisbonne 🇵🇹",
    rating: 5,
    comment: "Très simple d'utilisation. Les contrats automatiques conformes aux lois portugaises m'ont fait gagner un temps fou.",
    bookings: 85,
    revenue: 12300,
    initials: "MS",
  },
  {
    name: "Hans",
    location: "Berlin 🇩🇪",
    rating: 5,
    comment: "L'assurance tous risques et le support 7j/7 me permettent de louer en toute sérénité.",
    bookings: 200,
    revenue: 24800,
    initials: "HM",
  },
  {
    name: "Sophie",
    location: "Lyon 🇫🇷",
    rating: 5,
    comment: "Excellente plateforme ! Les paiements sont toujours à l'heure et le dashboard me permet de tout suivre facilement.",
    bookings: 95,
    revenue: 14200,
    initials: "SL",
  },
  {
    name: "Carlos",
    location: "Porto 🇵🇹",
    rating: 5,
    comment: "Commission la plus basse du marché et service client très réactif. Je recommande vivement !",
    bookings: 110,
    revenue: 16800,
    initials: "CR",
  },
];

const OwnerTestimonials = () => {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Ils nous font confiance</h2>
            <p className="text-lg text-muted-foreground">
              Découvrez les témoignages de nos propriétaires
            </p>
          </div>

          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full"
          >
            <CarouselContent>
              {testimonials.map((testimonial, index) => (
                <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                  <Card className="h-full">
                    <CardContent className="flex flex-col gap-4 p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-12 w-12">
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {testimonial.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{testimonial.name}</p>
                            <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                          </div>
                        </div>
                        <Badge variant="secondary">{testimonial.bookings} locations</Badge>
                      </div>

                      <div className="flex">
                        {Array.from({ length: testimonial.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                        ))}
                      </div>

                      <p className="flex-1 text-sm text-muted-foreground">
                        "{testimonial.comment}"
                      </p>

                      <div className="pt-4 border-t">
                        <p className="text-sm text-muted-foreground">Revenus en 2024</p>
                        <p className="text-xl font-bold text-primary">
                          {testimonial.revenue.toLocaleString()}€
                        </p>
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

export default OwnerTestimonials;
