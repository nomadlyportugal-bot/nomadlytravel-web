import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import heroImage from "@/assets/hero-campervan.jpg";

const Hero = () => {
  // Fetch real stats from the database
  const { data: stats } = useQuery({
    queryKey: ["hero-stats"],
    queryFn: async () => {
      const [campervansResult, itinerariesResult, usersResult] = await Promise.all([
        supabase
          .from("campervans_public")
          .select("*", { count: "exact", head: true }),
        supabase
          .from("itineraries")
          .select("*", { count: "exact", head: true })
          .eq("is_public", true),
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .is("deleted_at", null),
      ]);

      return {
        campervans: campervansResult.count || 0,
        itineraries: itinerariesResult.count || 0,
        users: usersResult.count || 0,
      };
    },
  });

  const formatStat = (count: number): string => {
    if (count >= 1000) {
      return `${(count / 1000).toFixed(0)}k+`;
    }
    if (count >= 100) {
      return `${count}+`;
    }
    return count.toString();
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay - Optimized for LCP */}
      <div className="absolute inset-0 z-0">
        <img
          src={heroImage}
          alt="Camping-car moderne au coucher de soleil sur la côte portugaise - Location van aménagé Nomadly"
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
          decoding="sync"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/70 to-transparent" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 z-10 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        <div className="max-w-2xl animate-slide-up">
          <h1 className="text-balance mb-6 text-foreground">
            Vivez l'Aventure en Camping-Car
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 text-balance">
            Louez le camping-car parfait, planifiez des itinéraires inoubliables et rejoignez une communauté passionnée d'écotourisme.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Button size="lg" className="text-lg px-8 hover:shadow-lg transition-all">
              <Search className="mr-2" size={20} />
              Trouver un Camping-Car
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 bg-background/50 backdrop-blur-sm hover:bg-background/80">
              Découvrir les Itinéraires
            </Button>
          </div>

          <div className="flex flex-wrap gap-8 text-sm text-muted-foreground">
            <div>
              <p className="text-3xl font-bold text-primary">
                {stats ? formatStat(stats.campervans) : "..."}
              </p>
              <p>Camping-Cars disponibles</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">
                {stats ? formatStat(stats.itineraries) : "..."}
              </p>
              <p>Itinéraires thématiques</p>
            </div>
            <div>
              <p className="text-3xl font-bold text-primary">
                {stats ? formatStat(stats.users) : "..."}
              </p>
              <p>Voyageurs actifs</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
