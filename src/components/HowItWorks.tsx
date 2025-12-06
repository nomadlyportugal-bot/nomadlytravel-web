import { Search, CalendarCheck, Car } from "lucide-react";
import { useInView } from "react-intersection-observer";

const HowItWorks = () => {
  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const steps = [
    {
      icon: Search,
      number: "1",
      title: "Explorez",
      description: "Parcourez notre collection de véhicules vérifiés et trouvez celui qui correspond à votre aventure.",
    },
    {
      icon: CalendarCheck,
      number: "2",
      title: "Réservez",
      description: "Confirmez votre réservation en quelques clics avec paiement sécurisé et confirmation instantanée.",
    },
    {
      icon: Car,
      number: "3",
      title: "Partez",
      description: "Récupérez les clés et partez créer vos plus beaux souvenirs sur les routes.",
    },
  ];

  return (
    <section ref={ref} className="py-20 md:py-28 bg-gradient-to-b from-muted/30 to-background relative overflow-hidden">
      <div className="container relative">
        <div className={`text-center mb-16 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Réservez en <span className="text-primary">3 étapes</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Simple, rapide et sécurisé
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={index}
                  className={`relative group ${inView ? "animate-slide-up" : "opacity-0"}`}
                  style={{ animationDelay: `${index * 0.15}s` }}
                >
                  {/* Card */}
                  <div className="relative h-full p-8 rounded-3xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                    {/* Step number */}
                    <div className="absolute -top-4 left-8 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                      {step.number}
                    </div>

                    {/* Icon */}
                    <div className="w-16 h-16 mb-6 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors duration-300">
                      <Icon className="h-8 w-8 text-primary" />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm">
                      {step.description}
                    </p>
                  </div>

                  {/* Connector line - desktop only */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-px bg-border" />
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
