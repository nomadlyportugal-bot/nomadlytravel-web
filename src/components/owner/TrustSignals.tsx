import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Shield, Users, MapPin, Truck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const TrustSignals = () => {
  const { data: stats } = usePlatformStats();
  
  // Fetch real counts from database
  const { data: realStats } = useQuery({
    queryKey: ['real-platform-stats'],
    queryFn: async () => {
      const [campervansResult, bookingsResult, usersResult] = await Promise.all([
        supabase.from('campervans_public').select('id', { count: 'exact', head: true }),
        supabase.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).is('deleted_at', null),
      ]);

      return {
        campervans: campervansResult.count || 0,
        completedBookings: bookingsResult.count || 0,
        users: usersResult.count || 0,
      };
    },
  });

  return (
    <section className="py-20 bg-primary/5">
      <div className="container">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Pourquoi choisir Nomadly ?</h2>
            <p className="text-lg text-muted-foreground">
              Une plateforme conçue pour les propriétaires et les voyageurs
            </p>
          </div>

          <div className="mb-12 grid gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Protection</p>
              <p className="text-lg font-bold">Contrats sécurisés</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Communauté</p>
              <p className="text-lg font-bold">Vérification des profils</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Localisation</p>
              <p className="text-lg font-bold">France & Portugal</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Truck className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">États des lieux</p>
              <p className="text-lg font-bold">100% digitaux</p>
            </div>
          </div>

          <div className="grid gap-6 text-center md:grid-cols-3">
            <div>
              <p className="text-3xl font-bold text-primary">
                {realStats?.campervans || stats?.total_campervans || 0}
              </p>
              <p className="text-sm text-muted-foreground">
                Camping-cars disponibles
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-primary">
                {realStats?.completedBookings || stats?.total_bookings || 0}
              </p>
              <p className="text-sm text-muted-foreground">
                Locations réalisées
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-primary">
                {realStats?.users || 0}
              </p>
              <p className="text-sm text-muted-foreground">
                Membres inscrits
              </p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-muted-foreground">
              Statistiques mises à jour en temps réel
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSignals;
