import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check } from "lucide-react";
import { useInView } from "react-intersection-observer";

const AdventureConfigurator = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [companions, setCompanions] = useState("");
  const [style, setStyle] = useState("");

  const { ref, inView } = useInView({
    threshold: 0.2,
    triggerOnce: true,
  });

  const destinations = [
    { value: "portugal", label: "Portugal", flag: "🇵🇹", filter: "Portugal" },
    { value: "espagne", label: "Espagne", flag: "🇪🇸", filter: "Espagne" },
    { value: "france", label: "France", flag: "🇫🇷", filter: "France" },
    { value: "italie", label: "Italie", flag: "🇮🇹", filter: "Italie" },
  ];

  const companionOptions = [
    { value: "solo", label: "Solo", icon: "👤", capacity: 1 },
    { value: "couple", label: "Couple", icon: "💑", capacity: 2 },
    { value: "famille", label: "Famille", icon: "👨‍👩‍👧", capacity: 4 },
    { value: "amis", label: "Amis", icon: "👥", capacity: 4 },
  ];

  const styles = [
    { value: "aventure", label: "Aventure", icon: "🏔️", desc: "Nature sauvage" },
    { value: "nature", label: "Détente", icon: "🌿", desc: "Calme & sérénité" },
    { value: "culture", label: "Culture", icon: "🍷", desc: "Découvertes" },
  ];

  const handleViewSelection = () => {
    const params = new URLSearchParams();

    const selectedDestination = destinations.find(d => d.value === destination);
    if (selectedDestination) {
      params.append("location", selectedDestination.filter);
    }

    const selectedCompanion = companionOptions.find(c => c.value === companions);
    if (selectedCompanion) {
      params.append("capacity", selectedCompanion.capacity.toString());
    }

    navigate(`/campervans?${params.toString()}`);
  };

  const completedSteps = [destination, companions, style].filter(Boolean).length;

  return (
    <section ref={ref} className="py-24 bg-gradient-to-b from-background to-muted/30">
      <div className="container">
        <div className={`text-center mb-12 ${inView ? "animate-slide-up" : "opacity-0"}`}>
          <span className="inline-block px-3 py-1 mb-4 text-sm font-medium bg-accent/10 text-accent rounded-full">
            Configurateur
          </span>
          <h2 className="mb-4">Créez Votre Aventure</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Personnalisez votre voyage en quelques clics
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Progress indicator */}
          <div className={`flex justify-center gap-2 mb-10 ${inView ? "animate-fade-in stagger-1" : "opacity-0"}`}>
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${completedSteps >= step
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
                  }`}
              >
                {completedSteps >= step ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <span className="w-4 h-4 flex items-center justify-center text-sm">{step}</span>
                )}
                <span className="text-sm font-medium hidden sm:inline">
                  {step === 1 ? "Destination" : step === 2 ? "Voyageurs" : "Style"}
                </span>
              </div>
            ))}
          </div>

          <div className={`glass-card rounded-[2rem] p-4 sm:p-6 md:p-10 ${inView ? "animate-scale-in stagger-2" : "opacity-0"}`}>
            {/* All 3 steps in one card */}
            <div className="space-y-8">
              {/* Destinations */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">1</span>
                  Où rêvez-vous d'aller ?
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                  {destinations.map((dest) => (
                    <button
                      key={dest.value}
                      onClick={() => setDestination(dest.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] ${destination === dest.value
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border/50 bg-card hover:border-primary/50"
                        }`}
                    >
                      <span className="text-2xl mb-1 block">{dest.flag}</span>
                      <span className="font-medium">{dest.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Companions */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">2</span>
                  Avec qui ?
                </h3>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                  {companionOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setCompanions(option.value)}
                      className={`p-4 rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] ${companions === option.value
                        ? "border-primary bg-primary/10 shadow-md"
                        : "border-border/50 bg-card hover:border-primary/50"
                        }`}
                    >
                      <span className="text-2xl mb-1 block">{option.icon}</span>
                      <span className="font-medium">{option.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div>
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                  <span className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs">3</span>
                  Quel style ?
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {styles.map((styleOption) => (
                    <button
                      key={styleOption.value}
                      onClick={() => setStyle(styleOption.value)}
                      className={`p-6 rounded-2xl border-2 transition-all duration-200 hover:scale-[1.02] flex flex-col items-center sm:items-start text-center sm:text-left ${style === styleOption.value
                        ? "border-primary bg-primary/10 shadow-lg scale-[1.03]"
                        : "border-border/50 bg-card hover:border-primary/50"
                        }`}
                    >
                      <span className="text-4xl mb-3 block">{styleOption.icon}</span>
                      <span className="font-bold text-lg block mb-1">{styleOption.label}</span>
                      <span className="text-sm text-muted-foreground leading-snug">{styleOption.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-10 text-center px-2">
              <Button
                size="lg"
                onClick={handleViewSelection}
                disabled={completedSteps < 3}
                className="w-full sm:w-auto sm:px-10 h-14 text-base sm:text-lg font-semibold hover-glow group whitespace-nowrap"
              >
                <span>Voir Ma Sélection</span>
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform shrink-0" />
              </Button>
              {completedSteps < 3 && (
                <p className="mt-3 text-xs sm:text-sm text-muted-foreground px-4">
                  Complétez les 3 étapes pour voir votre sélection
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdventureConfigurator;
