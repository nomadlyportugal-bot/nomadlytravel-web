import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { Search, Users, MapPin, Shield, RotateCcw, Star } from "lucide-react";
import LocationSearch from "./LocationSearch";
import { usePlatformStats } from "@/hooks/usePlatformStats";

const HeroSearch = () => {
  const navigate = useNavigate();
  const [location, setLocation] = useState("");
  const [travelers, setTravelers] = useState(2);
  const { data: stats } = usePlatformStats();

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (location) params.append("location", location);
    if (travelers) params.append("capacity", travelers.toString());
    navigate(`/campervans?${params.toString()}`);
  };

  return (
    <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background avec overlay */}
      <div className="absolute inset-0">
        <img
          src="/src/assets/hero-campervan.jpg"
          alt="Camping-car en voyage"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/95 via-background/85 to-background/75" />
      </div>

      {/* Contenu */}
      <div className="container relative z-10 px-4 py-20">
        <div className="max-w-4xl mx-auto text-center animate-fade-in">
          {/* Titre principal */}
          <h1 className="mb-4 text-5xl md:text-6xl font-bold">
            Louez le camping-car parfait
          </h1>
          <p className="mb-8 text-xl text-muted-foreground">
            L'aventure commence ici
          </p>

          {/* Barre de recherche */}
          <div className="bg-card rounded-2xl shadow-elegant p-6 mb-6 border border-border/50">
            <div className="grid md:grid-cols-[1fr_auto_auto] gap-4 items-end">
              {/* Destination */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Où voulez-vous partir ?
                </label>
                <LocationSearch
                  value={location}
                  onChange={setLocation}
                  placeholder="Lisbonne, Porto, Algarve..."
                />
              </div>

              {/* Voyageurs */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Voyageurs
                </label>
                <div className="relative">
                  <Input
                    type="number"
                    min="1"
                    max="8"
                    value={travelers}
                    onChange={(e) => setTravelers(parseInt(e.target.value) || 2)}
                    className="pl-10"
                  />
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                </div>
              </div>

              {/* Bouton recherche */}
              <Button
                size="lg"
                onClick={handleSearch}
                className="h-[42px] gap-2"
              >
                <Search className="h-4 w-4" />
                Rechercher
              </Button>
            </div>
          </div>

          {/* Badges de confiance */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-primary" />
              <span>Annulation gratuite</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary" />
              <span>Assurance incluse</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-primary fill-primary" />
              <span>
                {stats?.average_owner_rating?.toFixed(1) || "4.8"}/5
                {stats?.total_campervans && ` (${stats.total_campervans} véhicules)`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSearch;
