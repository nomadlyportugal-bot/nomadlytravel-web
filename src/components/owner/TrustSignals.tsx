import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Shield, CreditCard, Lock, Star } from "lucide-react";

const TrustSignals = () => {
  const { data: stats } = usePlatformStats();

  return (
    <section className="py-20 bg-primary/5">
      <div className="container">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 grid gap-8 md:grid-cols-4">
            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Assurance</p>
              <p className="text-lg font-bold">AXA Insurance</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <CreditCard className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Paiement</p>
              <p className="text-lg font-bold">Stripe Verified</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Lock className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Sécurité</p>
              <p className="text-lg font-bold">RGPD Compliant</p>
            </div>

            <div className="text-center">
              <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                <Star className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">Note</p>
              <p className="text-lg font-bold">TrustPilot 4.8/5</p>
            </div>
          </div>

          <div className="grid gap-6 text-center md:grid-cols-4">
            <div>
              <p className="text-3xl font-bold text-primary">
                {stats?.total_campervans || 523}+
              </p>
              <p className="text-sm text-muted-foreground">
                Camping-cars ajoutés en 2024
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-primary">
                {((stats?.total_revenue_paid || 8500000) / 1000000).toFixed(1)}M€
              </p>
              <p className="text-sm text-muted-foreground">
                Revenus versés aux propriétaires
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-primary">15</p>
              <p className="text-sm text-muted-foreground">
                Pays européens couverts
              </p>
            </div>

            <div>
              <p className="text-3xl font-bold text-primary">
                {stats?.average_owner_rating?.toFixed(1) || 4.8}/5 ⭐
              </p>
              <p className="text-sm text-muted-foreground">
                2 300+ avis propriétaires
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustSignals;
