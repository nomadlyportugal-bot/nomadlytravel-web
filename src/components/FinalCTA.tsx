import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useInView } from "react-intersection-observer";
import finalCtaHero from "@/assets/final-cta-hero.png";

const FinalCTA = () => {
  const navigate = useNavigate();
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });

  const { data: stats } = useQuery({
    queryKey: ["cta-stats"],
    queryFn: async () => {
      const { count } = await supabase
        .from("campervans")
        .select("*", { count: "exact", head: true })
        .eq("is_active", true);

      return { availableCampervans: count || 0 };
    },
  });

  return (
    <section ref={ref} className="py-24 relative overflow-hidden">
      {/* Background Image - Optimized with lazy loading */}
      <div className="absolute inset-0">
        <img 
          src={finalCtaHero} 
          alt="Couple admirant le coucher de soleil devant leur camping-car sur une falaise portugaise - Aventure en van aménagé Nomadly"
          className="w-full h-full object-cover"
          width={1920}
          height={1080}
          loading="lazy"
          decoding="async"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/30" />
      </div>

      <div className="container relative z-10">
        <div className={`max-w-4xl mx-auto text-center text-primary-foreground ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <Sparkles className="h-12 w-12 mx-auto mb-6 opacity-80" />
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
            Prêt à Créer
            <br />
            Votre Légende ?
          </h2>
          
          <p className="text-xl md:text-2xl opacity-90 mb-8 max-w-2xl mx-auto leading-relaxed">
            Rejoignez les aventuriers qui ont choisi la liberté. 
            Votre prochaine histoire commence aujourd'hui.
          </p>

          {/* Stats */}
          {stats && stats.availableCampervans > 0 && (
            <div className={`mb-10 ${inView ? "animate-fade-in stagger-2" : "opacity-0"}`}>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="font-medium">
                  {stats.availableCampervans} véhicules disponibles maintenant
                </span>
              </div>
            </div>
          )}

          {/* CTAs */}
          <div className={`flex flex-col sm:flex-row gap-4 justify-center ${inView ? "animate-fade-in stagger-3" : "opacity-0"}`}>
            <Button 
              size="lg"
              onClick={() => navigate("/campervans")}
              className="bg-white text-primary hover:bg-white/90 px-8 h-14 text-lg font-semibold group"
            >
              Trouver mon camping-car
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button 
              size="lg"
              variant="outline"
              onClick={() => navigate("/become-owner")}
              className="border-2 border-white/50 bg-transparent text-white hover:bg-white/10 px-8 h-14 text-lg font-semibold"
            >
              Devenir propriétaire
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
