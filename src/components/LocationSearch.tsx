import { useState, useEffect } from "react";
import { MapPin, Loader2, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LocationResult {
  display_name: string;
  lat: string;
  lon: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    municipality?: string;
    county?: string;
    state?: string;
    country?: string;
    country_code?: string;
    postcode?: string;
  };
}

interface LocationSearchProps {
  value: string;
  onChange: (value: string, location?: LocationResult) => void;
  placeholder?: string;
}

const POPULAR_LOCATIONS = [
  { name: "Lisbonne", country: "Portugal", icon: "🏛️" },
  { name: "Porto", country: "Portugal", icon: "🍷" },
  { name: "Faro", country: "Portugal", icon: "🏖️" },
  { name: "Lagos", country: "Portugal", icon: "🌊" },
  { name: "Paris", country: "France", icon: "🗼" },
  { name: "Bordeaux", country: "France", icon: "🍷" },
  { name: "Barcelona", country: "Espagne", icon: "🏛️" },
  { name: "Séville", country: "Espagne", icon: "💃" },
  { name: "Rome", country: "Italie", icon: "🏛️" },
  { name: "Amsterdam", country: "Pays-Bas", icon: "🚲" },
];

const LocationSearch = ({ value, onChange, placeholder = "Tapez une adresse, ville ou code postal..." }: LocationSearchProps) => {
  const [searchTerm, setSearchTerm] = useState(value);
  const [results, setResults] = useState<LocationResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);

  useEffect(() => {
    if (!isFocused && value !== searchTerm) {
      setSearchTerm(value);
    }
  }, [value, isFocused]);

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
          )}&limit=6&accept-language=fr&addressdetails=1`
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

  const extractCity = (result: LocationResult): string => {
    if (!result.address) {
      const parts = result.display_name.split(', ');
      return parts[0] || '';
    }
    return result.address.city || result.address.town || result.address.village || result.address.municipality || result.address.county || '';
  };

  const extractCountry = (result: LocationResult): string => {
    if (!result.address) {
      const parts = result.display_name.split(', ');
      return parts[parts.length - 1] || '';
    }
    return result.address.country || '';
  };

  const formatResultLabel = (result: LocationResult): string => {
    const city = extractCity(result);
    const country = extractCountry(result);
    const state = result.address?.state || '';

    if (city && country) {
      return state ? `${city}, ${state}, ${country}` : `${city}, ${country}`;
    }
    // Fallback to display_name but truncated
    const parts = result.display_name.split(', ');
    return parts.slice(0, 3).join(', ');
  };

  const handleSelect = (result: LocationResult) => {
    const city = extractCity(result);
    onChange(city, result);
    setSearchTerm(city);
    setShowDropdown(false);
  };

  const handlePopularSelect = async (loc: { name: string; country: string }) => {
    setSearchTerm(loc.name);
    setShowDropdown(false);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(loc.name + ', ' + loc.country)}&limit=1&accept-language=fr&addressdetails=1`
      );
      const data = await response.json();
      if (data && data.length > 0) {
        onChange(loc.name, data[0]);
      } else {
        onChange(loc.name);
      }
    } catch (error) {
      console.error("Error fetching popular location:", error);
      onChange(loc.name);
    }
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;

    setIsGeolocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}&accept-language=fr&addressdetails=1`
          );
          const data = await response.json();
          if (data) {
            const city = data.address?.city || data.address?.town || data.address?.village || '';
            setSearchTerm(city);
            onChange(city, data);
          }
        } catch (error) {
          console.error("Erreur géolocalisation:", error);
        } finally {
          setIsGeolocating(false);
        }
      },
      () => setIsGeolocating(false),
      { timeout: 10000 }
    );
  };

  return (
    <div className="relative space-y-3">
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
              onChange(e.target.value);
            }}
            onFocus={() => {
              setIsFocused(true);
              setShowDropdown(true);
            }}
            onBlur={() => {
              setIsFocused(false);
              setTimeout(() => setShowDropdown(false), 200);
            }}
            placeholder={placeholder}
            className="pl-9 h-12 text-base"
            autoComplete="off"
          />
          {isLoading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-12 w-12 shrink-0"
          onClick={handleGeolocate}
          disabled={isGeolocating}
          title="Me géolocaliser"
        >
          {isGeolocating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Navigation className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Popular locations when no search */}
      {showDropdown && !searchTerm && (
        <div className="flex flex-wrap gap-2">
          {POPULAR_LOCATIONS.map((loc) => (
            <button
              key={loc.name}
              type="button"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-accent/50 hover:bg-accent text-sm transition-colors"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handlePopularSelect(loc)}
            >
              <span>{loc.icon}</span>
              <span>{loc.name}</span>
            </button>
          ))}
        </div>
      )}

      {/* Dropdown de résultats */}
      {showDropdown && results.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-lg shadow-lg max-h-60 overflow-auto">
          {results.map((result, index) => (
            <button
              key={index}
              type="button"
              className={cn(
                "w-full px-4 py-3 text-left hover:bg-accent transition-colors flex items-start gap-3",
                index !== results.length - 1 && "border-b border-border"
              )}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(result)}
            >
              <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-medium">{extractCity(result)}</span>
                <span className="text-xs text-muted-foreground">{extractCountry(result)}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
