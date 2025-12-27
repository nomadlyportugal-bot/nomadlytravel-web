import { Truck, Star, MapPin } from "lucide-react";
import { usePlatformStats } from "@/hooks/usePlatformStats";

const CampervansHero = () => {
  const { data: stats } = usePlatformStats();

  return (
    <section className="py-8 md:py-12 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h1 className="text-2xl md:text-3xl font-bold">
            Nos camping-cars
          </h1>
          
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-primary" />
              <span className="font-medium text-foreground">{stats?.total_campervans || '50'}+</span>
              <span>véhicules</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-warning fill-warning" />
              <span className="font-medium text-foreground">{stats?.average_owner_rating?.toFixed(1) || '4.8'}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium text-foreground">15+</span>
              <span>villes</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CampervansHero;
