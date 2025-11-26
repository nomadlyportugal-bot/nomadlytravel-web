import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const PopularDestinations = () => {
  const navigate = useNavigate();

  const { data: destinations } = useQuery({
    queryKey: ["popular-destinations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("campervans")
        .select("location_city")
        .eq("is_active", true)
        .eq("owner_verified", true);

      if (error) throw error;

      // Compter les camping-cars par ville
      const cityCounts = data.reduce((acc, van) => {
        const city = van.location_city;
        acc[city] = (acc[city] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Trier par popularité et prendre le top 4
      return Object.entries(cityCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
        .map(([city, count]) => ({ city, count }));
    },
  });

  const destinationImages = {
    Lisboa: "/src/assets/hero-campervan.jpg",
    Porto: "/src/assets/road-trip.jpg",
    Algarve: "/src/assets/community.jpg",
    Sintra: "/src/assets/campervan-interior.jpg",
  };

  const handleDestinationClick = (city: string) => {
    navigate(`/campervans?location=${encodeURIComponent(city)}`);
  };

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4">Destinations populaires</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Découvrez où partent nos voyageurs
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations?.map((destination, index) => (
            <Card
              key={index}
              className="group cursor-pointer overflow-hidden border-border/50 hover:border-primary transition-all duration-300 hover:shadow-lg hover-scale"
              onClick={() => handleDestinationClick(destination.city)}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={
                    destinationImages[destination.city as keyof typeof destinationImages] ||
                    "/src/assets/hero-campervan.jpg"
                  }
                  alt={destination.city}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-primary-foreground mb-1">
                    {destination.city}
                  </h3>
                  <div className="flex items-center justify-between text-primary-foreground/90">
                    <span className="text-sm">{destination.count} camping-cars</span>
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PopularDestinations;
