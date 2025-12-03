import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LocationSearch from "@/components/LocationSearch";
import { Search, Check, Shield, Star } from "lucide-react";

const HeroSearch = () => {
  const [location, setLocation] = useState("");
  const [travelers, setTravelers] = useState(2);
  const navigate = useNavigate();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location) params.append("location", location);
    if (travelers) params.append("capacity", travelers.toString());
    navigate(`/campervans?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/src/assets/hero-campervan.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />

      {/* Content */}
      <div className="container relative z-10 text-center px-4 animate-fade-in">
        <h1 className="mb-3 md:mb-4 text-3xl sm:text-4xl md:text-6xl font-bold leading-tight">
          Découvrez l'Ultime Liberté.
          <br className="hidden sm:block" />
          <span className="sm:hidden"> </span>
          Créez Votre Légende.
        </h1>
        <p className="mb-6 md:mb-8 text-lg md:text-xl text-muted-foreground">
          Des véhicules d'exception pour des aventures sans limites
        </p>

        {/* Barre de recherche */}
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-background/95 backdrop-blur-sm p-3 md:p-4 rounded-xl md:rounded-2xl shadow-xl border border-border/50">
            <div className="flex flex-col gap-3">
              {/* Location - Full width on mobile */}
              <div className="w-full">
                <LocationSearch
                  value={location}
                  onChange={(value) => setLocation(value)}
                  placeholder="Où voulez-vous partir ?"
                />
              </div>
              
              {/* Travelers + Button - Row on mobile */}
              <div className="flex gap-3">
                <div className="w-24 sm:w-32 flex-shrink-0">
                  <Input
                    type="number"
                    min="1"
                    max="10"
                    value={travelers}
                    onChange={(e) => setTravelers(parseInt(e.target.value) || 2)}
                    placeholder="Voyageurs"
                    className="w-full h-11 md:h-10 text-base"
                  />
                </div>
                <Button 
                  size="lg"
                  onClick={handleSearch}
                  className="flex-1 h-11 md:h-10 text-base"
                >
                  <Search className="h-5 w-5 mr-2" />
                  <span className="hidden sm:inline">Rechercher</span>
                  <span className="sm:hidden">Trouver</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Trust indicators - Responsive */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Check className="h-4 w-4 text-primary" />
            Annulation gratuite
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="flex items-center gap-1">
            <Shield className="h-4 w-4 text-primary" />
            Assurance incluse
          </span>
          <span className="hidden sm:inline">•</span>
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 text-primary" />
            Note moyenne 4.8/5
          </span>
        </div>
      </div>
    </section>
  );
};

export default HeroSearch;
