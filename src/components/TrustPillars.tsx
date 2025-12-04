import { Building2, Headphones, RefreshCw, Sparkles, ShieldCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useInView } from "react-intersection-observer";

const TrustPillars = () => {
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  // Fetch real stats
  const { data: stats } = useQuery({
    queryKey: ["trust-stats"],
    queryFn: async () => {
      const { count: campervanCount } = await supabase
        .from("campervans")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true)
        .eq("owner_verified", true);

      return {
        verifiedVehicles: campervanCount || 0,
      };
    },
  });

  const pillars = [
    {
      icon: Building2,
      title: "Flotte Premium",
      description: stats?.verifiedVehicles 
        ? `${stats.verifiedVehicles} véhicules vérifiés`
        : "Véhicules vérifiés",
      highlight: true,
    },
    {
      icon: Headphones,
      title: "Support 24/7",
      description: "Réponse en moins de 2h",
    },
    {
      icon: RefreshCw,
      title: "Flexibilité Totale",
      description: "Annulation gratuite 48h",
    },
    {
      icon: Sparkles,
      title: "Sur Mesure",
      description: "Recommandations personnalisées",
    },
    {
      icon: ShieldCheck,
      title: "0 Frais Cachés",
      description: "Prix transparent garanti",
    },
  ];

  return (
    <section ref={ref} className="py-12 bg-muted/30 border-y border-border/50">
      <div className="container">
        <div className="flex flex-wrap justify-center gap-4 md:gap-6 lg:gap-8">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={index}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 hover:bg-background/80 group ${
                  inView ? "animate-fade-in" : "opacity-0"
                }`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`p-2 rounded-lg ${
                  pillar.highlight 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground"
                } transition-colors duration-300`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <div className="font-semibold text-sm">{pillar.title}</div>
                  <div className="text-xs text-muted-foreground">{pillar.description}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrustPillars;
