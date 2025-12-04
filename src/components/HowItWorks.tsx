import { Search, CalendarCheck, Car, ArrowRight } from "lucide-react";
import { useInView } from "react-intersection-observer";

const HowItWorks = () => {
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const steps = [
    {
      icon: Search,
      number: "01",
      title: "Trouvez",
      description: "Parcourez notre sélection de véhicules vérifiés et choisissez celui qui correspond à votre aventure.",
      color: "from-primary/20 to-primary/5",
    },
    {
      icon: CalendarCheck,
      number: "02",
      title: "Réservez",
      description: "Confirmez votre réservation en quelques clics. Paiement sécurisé et confirmation instantanée.",
      color: "from-accent/20 to-accent/5",
    },
    {
      icon: Car,
      number: "03",
      title: "Partez",
      description: "Récupérez les clés auprès du propriétaire et partez créer vos plus beaux souvenirs.",
      color: "from-secondary/40 to-secondary/10",
    },
  ];

  return (
    <section ref={ref} className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />

      <div className="container relative">
        <div className={`text-center mb-16 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-primary/10 text-primary rounded-full">
            Simple & Rapide
          </span>
          <h2 className="mb-4">Comment ça marche ?</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Réservez votre camping-car en 3 étapes simples
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 md:gap-4 relative">
            {/* Connection line - desktop only */}
            <div className="hidden md:block absolute top-24 left-[20%] right-[20%] h-0.5 bg-gradient-to-r from-primary/30 via-accent/30 to-secondary/50" />

            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className={`relative ${inView ? "animate-slide-up" : "opacity-0"}`}
                  style={{ animationDelay: `${index * 0.2}s` }}
                >
                  <div className="text-center group">
                    {/* Icon container */}
                    <div className="relative mx-auto mb-6 w-24 h-24">
                      <div className={`absolute inset-0 bg-gradient-to-br ${step.color} rounded-2xl rotate-6 group-hover:rotate-12 transition-transform duration-300`} />
                      <div className="relative z-10 w-full h-full bg-card border border-border/50 rounded-2xl flex items-center justify-center shadow-lg group-hover:-translate-y-1 transition-transform duration-300">
                        <Icon className="h-10 w-10 text-primary" />
                      </div>
                      {/* Number badge */}
                      <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                        {step.number}
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold mb-3">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed max-w-xs mx-auto">
                      {step.description}
                    </p>
                  </div>

                  {/* Arrow between steps - desktop only */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-24 -right-4 z-10">
                      <ArrowRight className="h-6 w-6 text-muted-foreground/30" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
