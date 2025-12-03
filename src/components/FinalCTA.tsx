import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Search, Smartphone } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const FinalCTA = () => {
  const navigate = useNavigate();

  // Fetch real counts
  const { data: stats } = useQuery({
    queryKey: ['cta-stats'],
    queryFn: async () => {
      const { count } = await supabase
        .from('campervans')
        .select('id', { count: 'exact', head: true })
        .eq('is_active', true);

      return { campervans: count || 0 };
    },
  });

  return (
    <section className="py-20 bg-gradient-to-br from-primary via-primary-hover to-accent">
      <div className="container">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="mb-4 text-4xl md:text-5xl font-bold text-primary-foreground">
            Prêt à Créer Votre Légende ?
          </h2>
          <p className="mb-4 text-xl text-primary-foreground/90">
            Rejoignez notre communauté de voyageurs passionnés
          </p>
          {stats && stats.campervans > 0 && (
            <p className="mb-8 text-lg text-primary-foreground/80">
              {stats.campervans} camping-car{stats.campervans > 1 ? 's' : ''} disponible{stats.campervans > 1 ? 's' : ''} en France et au Portugal
            </p>
          )}

          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg gap-2"
              onClick={() => navigate("/campervans")}
            >
              <Search className="h-5 w-5" />
              Trouver mon camping-car
            </Button>
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg gap-2"
              onClick={() => navigate("/contact")}
            >
              <Smartphone className="h-5 w-5" />
              Nous contacter
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FinalCTA;
