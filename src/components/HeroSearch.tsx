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
    <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/src/assets/hero-campervan.jpg')",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />

      {/* Content */}
      <div className="container relative z-10 text-center animate-fade-in">
        <h1 className="mb-4 text-4xl md:text-6xl font-bold">
          Découvrez l'Ultime Liberté. Créez Votre Légende.
        </h1>
        <p className="mb-8 text-xl text-muted-foreground">
          Des véhicules d'exception pour des aventures sans limites
        </p>

        {/* Barre de recherche simple sur une ligne */}
        <div className="max-w-4xl mx-auto mb-6">
          <div className="bg-background/95 backdrop-blur-sm p-4 rounded-2xl shadow-xl border border-border/50">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <LocationSearch
                  value={location}
                  onChange={(value) => setLocation(value)}
                  placeholder="Où voulez-vous partir ?"
                />
              </div>
              <div className="w-full md:w-32">
                <Input
                  type="number"
                  min="1"
                  max="10"
                  value={travelers}
                  onChange={(e) => setTravelers(parseInt(e.target.value) || 2)}
                  placeholder="Voyageurs"
                  className="w-full"
                />
              </div>
              <Button 
                size="lg"
                onClick={handleSearch}
                className="w-full md:w-auto px-8"
              >
                <Search className="h-5 w-5 mr-2" />
                Rechercher
              </Button>
            </div>
          </div>
        </div>

        {/* Trust indicators minimalistes */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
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
