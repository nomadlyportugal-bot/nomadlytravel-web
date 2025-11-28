import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MapPin, Users, Compass } from "lucide-react";

const AdventureConfigurator = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [companions, setCompanions] = useState("");
  const [style, setStyle] = useState("");

  const destinations = [
    { value: "portugal", label: "🇵🇹 Portugal", filter: "Portugal" },
    { value: "espagne", label: "🇪🇸 Espagne", filter: "Espagne" },
    { value: "france", label: "🇫🇷 France", filter: "France" },
    { value: "italie", label: "🇮🇹 Italie", filter: "Italie" },
  ];

  const companionOptions = [
    { value: "solo", label: "👤 Solo", capacity: 1 },
    { value: "couple", label: "💑 Couple", capacity: 2 },
    { value: "famille", label: "👨‍👩‍👧 Famille", capacity: 4 },
    { value: "amis", label: "👥 Amis", capacity: 4 },
  ];

  const styles = [
    { value: "aventure", label: "🏔️ Aventure" },
    { value: "nature", label: "🌿 Nature & Détente" },
    { value: "culture", label: "🍷 Culture & Gastronomie" },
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

  const isComplete = destination && companions && style;

  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5">
      <div className="container">
        <div className="text-center mb-12 animate-fade-in">
          <h2 className="mb-4">Mon Aventure Idéale</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Configurez votre voyage en 3 étapes
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-8">
          {/* Étape 1: Destination */}
          <div className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary text-primary-foreground">
                <MapPin className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold">Où rêvez-vous d'aller ?</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {destinations.map((dest) => (
                <button
                  key={dest.value}
                  onClick={() => setDestination(dest.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                    destination === dest.value
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border/50 bg-background hover:border-primary/50"
                  }`}
                >
                  <span className="text-lg font-medium">{dest.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Étape 2: Compagnons */}
          <div className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary text-primary-foreground">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold">Avec qui ?</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {companionOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setCompanions(option.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                    companions === option.value
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border/50 bg-background hover:border-primary/50"
                  }`}
                >
                  <span className="text-lg font-medium">{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Étape 3: Style */}
          <div className="bg-card rounded-2xl p-8 border border-border/50 shadow-sm animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-full bg-primary text-primary-foreground">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-bold">Quel style ?</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {styles.map((styleOption) => (
                <button
                  key={styleOption.value}
                  onClick={() => setStyle(styleOption.value)}
                  className={`p-4 rounded-xl border-2 transition-all duration-300 hover:scale-105 ${
                    style === styleOption.value
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border/50 bg-background hover:border-primary/50"
                  }`}
                >
                  <span className="text-lg font-medium">{styleOption.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="text-center">
            <Button
              size="lg"
              onClick={handleViewSelection}
              disabled={!isComplete}
              className="px-12 text-lg"
            >
              Voir Ma Sélection Personnalisée
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdventureConfigurator;
