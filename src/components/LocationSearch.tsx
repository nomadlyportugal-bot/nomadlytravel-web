import { useState, useEffect } from "react";
import { MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface LocationSearchProps {
  value: string;
  onChange: (value: string, location?: NominatimResult) => void;
  placeholder?: string;
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

const POPULAR_LOCATIONS = [
  // France
  { name: "Paris, France", icon: "🗼" },
  { name: "Lyon, France", icon: "🍽️" },
  { name: "Côte d'Azur, France", icon: "🏖️" },
  { name: "Bordeaux, France", icon: "🍷" },
  // Espagne
  { name: "Barcelona, Espagne", icon: "🏛️" },
  { name: "Madrid, Espagne", icon: "👑" },
  { name: "Séville, Espagne", icon: "💃" },
  // Italie
  { name: "Rome, Italie", icon: "🏛️" },
  { name: "Toscane, Italie", icon: "🍷" },
  { name: "Venise, Italie", icon: "🚤" },
  // Portugal
  { name: "Lisbonne, Portugal", icon: "🏛️" },
  { name: "Porto, Portugal", icon: "🍷" },
  // Autres
  { name: "Amsterdam, Pays-Bas", icon: "🚲" },
  { name: "Munich, Allemagne", icon: "🍺" },
  { name: "Prague, République Tchèque", icon: "🏰" },
  { name: "Vienne, Autriche", icon: "🎻" },
];

const LocationSearch = ({ value, onChange, placeholder = "Rechercher un lieu" }: LocationSearchProps) => {
  const [searchTerm, setSearchTerm] = useState(value);
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setSearchTerm(value);
  }, [value]);

  useEffect(() => {
    if (!searchTerm || searchTerm.length < 2) {
      setResults([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            searchTerm
          )}&countrycodes=eu&limit=8&accept-language=fr`
        );
        const data = await response.json();
        setResults(data);
        setShowDropdown(true);
      } catch (error) {
        console.error("Erreur lors de la recherche:", error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleSelect = (result: NominatimResult) => {
    onChange(result.display_name, result);
    setSearchTerm(result.display_name);
    setShowDropdown(false);
  };

  const handlePopularSelect = async (name: string) => {
    onChange(name);
    setSearchTerm(name);
    setShowDropdown(false);
    
    // Fetch coordinates for popular location
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(name)}&limit=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        onChange(name, data[0]);
      }
    } catch (error) {
      console.error("Error fetching popular location:", error);
    }
  };

  return (
    <div className="relative">
      <div className="relative">
        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          placeholder={placeholder}
          className="pl-9 pr-9"
        />
        {isLoading && (
          <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Suggestions populaires quand pas de recherche */}
      {!searchTerm && (
        <div className="mt-2 flex flex-wrap gap-2">
          {POPULAR_LOCATIONS.map((location) => (
            <Badge
              key={location.name}
              variant="outline"
              className="cursor-pointer hover:bg-primary/10 transition-colors"
              onClick={() => handlePopularSelect(location.name)}
            >
              <span className="mr-1">{location.icon}</span>
              {location.name}
            </Badge>
          ))}
        </div>
      )}

      {/* Dropdown de résultats */}
      {showDropdown && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
          {results.map((result, index) => (
            <button
              key={index}
              className={cn(
                "w-full px-4 py-3 text-left hover:bg-accent transition-colors flex items-start gap-2",
                index !== results.length - 1 && "border-b border-border"
              )}
              onClick={() => handleSelect(result)}
            >
              <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <span className="text-sm">{result.display_name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
