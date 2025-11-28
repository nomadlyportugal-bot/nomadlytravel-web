import { Building2, Headphones, RefreshCw, Sparkles, ShieldCheck } from "lucide-react";

const TrustPillars = () => {
  const pillars = [
    {
      icon: Building2,
      title: "Parc Premium",
      description: "Flotte méticuleusement vérifiée",
    },
    {
      icon: Headphones,
      title: "Support 24/7",
      description: "Équipe disponible à toute heure",
    },
    {
      icon: RefreshCw,
      title: "Flexibilité Totale",
      description: "Annulation facile, modification flexible",
    },
    {
      icon: Sparkles,
      title: "Personnalisé",
      description: "Recommandations sur mesure",
    },
    {
      icon: ShieldCheck,
      title: "Transparence",
      description: "Aucun frais caché",
    },
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <div
                key={index}
                className="text-center p-6 rounded-xl border border-border/50 bg-card hover:bg-accent/5 transition-all duration-300 hover:scale-105 hover:shadow-lg group"
              >
                <div className="flex justify-center mb-4">
                  <div className="p-3 rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
                <h3 className="font-bold mb-2">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground">{pillar.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TrustPillars;
