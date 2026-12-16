import { useState, useEffect, useRef, useCallback } from "react";
import { MapPin, Loader2, Navigation, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// 🌍 Zero Google Policy - Using OpenStreetMap (Nominatim)
const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";
const REVERSE_GEOCODE_URL = "https://nominatim.openstreetmap.org/reverse";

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
  isHero?: boolean;
}

const LocationSearch = ({ value, onChange, placeholder = "Tapez une adresse...", isHero = false }: LocationSearchProps) => {
  const [searchTerm, setSearchTerm] = useState(value);
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isGeolocating, setIsGeolocating] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!isFocused && value !== searchTerm) {
      setSearchTerm(value);
    }
  }, [value, isFocused]);

  const searchAddresses = useCallback(async (query: string) => {
    if (!query || query.length < 3) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        q: query,
        format: "json",
        addressdetails: "1",
        limit: "5",
        "accept-language": "fr,pt,en",
        countrycodes: "pt,fr,es,it,de"
      });

      const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`);
      if (!response.ok) throw new Error("Search failed");
      const data = await response.json();
      setResults(data);
      setShowDropdown(true);
    } catch (error) {
      console.error("Nominatim Search Error:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    if (searchTerm && searchTerm.length >= 3 && isFocused) {
      searchTimeout.current = setTimeout(() => {
        searchAddresses(searchTerm);
      }, 400);
    } else {
      setResults([]);
    }

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [searchTerm, isFocused, searchAddresses]);

  const handleSelect = (result: any) => {
    const city = result.address.city || result.address.town || result.address.village || result.address.municipality || result.display_name.split(',')[0];
    const country = result.address.country || "";
    
    const locationResult: LocationResult = {
      display_name: result.display_name,
      lat: result.lat,
      lon: result.lon,
      address: {
        city,
        country,
        postcode: result.address.postcode
      }
    };

    setSearchTerm(city);
    onChange(city, locationResult);
    setShowDropdown(false);
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) return;
    setIsGeolocating(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude: lat, longitude: lon } = position.coords;
          const params = new URLSearchParams({ lat: lat.toString(), lon: lon.toString(), format: "json", addressdetails: "1" });
          const response = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`);
          const data = await response.json();

          if (data?.address) {
            const city = data.address.city || data.address.town || data.address.village || data.display_name.split(',')[0];
            const locationResult: LocationResult = {
              display_name: data.display_name,
              lat: lat.toString(),
              lon: lon.toString(),
              address: { city, country: data.address.country }
            };
            setSearchTerm(city);
            onChange(city, locationResult);
          }
        } catch (error) {
          console.error("Geocoding Error:", error);
        } finally {
          setIsGeolocating(false);
        }
      },
      () => setIsGeolocating(false),
      { timeout: 10000 }
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (results.length > 0 && showDropdown) {
        handleSelect(results[0]);
      }
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center gap-2">
        <div className="relative flex-1">
          <Input
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); onChange(e.target.value); setShowDropdown(true); }}
            onFocus={() => { setIsFocused(true); setShowDropdown(true); }}
            onBlur={() => { setIsFocused(false); setTimeout(() => setShowDropdown(false), 200); }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={cn(
                "h-full w-full bg-transparent border-none text-slate-900 font-bold focus-visible:ring-0 p-0 placeholder:text-slate-300",
                isHero ? "text-lg" : "text-sm"
            )}
            autoComplete="off"
          />
          
          {(searchTerm || isLoading) && (
            <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
                {isLoading && <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
                {searchTerm && (
                    <button type="button" onClick={() => { setSearchTerm(""); onChange(""); setResults([]); }} className="p-1 hover:bg-slate-100 rounded-full text-slate-300 hover:text-slate-900 transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                )}
            </div>
          )}
        </div>

        <button 
          type="button" 
          onClick={handleGeolocate} 
          disabled={isGeolocating}
          className="text-slate-400 hover:text-slate-900 transition-colors shrink-0"
        >
          {isGeolocating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />}
        </button>
      </div>

      {/* Nominatim Results Dropdown */}
      {showDropdown && results.length > 0 && (
        <div className="absolute z-[100] left-0 right-0 top-full mt-4 bg-white border border-slate-100 rounded-[1.5rem] shadow-[0_20px_40px_rgba(0,0,0,0.15)] overflow-hidden animate-in zoom-in-95 fade-in duration-200">
          <div className="max-h-72 overflow-auto p-2">
            {results.map((result, i) => (
              <button 
                key={i} 
                type="button" 
                className={cn("w-full px-5 py-4 text-left hover:bg-slate-50 transition-colors flex items-start gap-4 rounded-xl group", i !== results.length - 1 && "mb-1")}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelect(result)}
              >
                <div className="p-2.5 bg-slate-100 group-hover:bg-slate-900 transition-colors rounded-xl shrink-0">
                    <MapPin className="h-4 w-4 text-slate-500 group-hover:text-white" />
                </div>
                <div className="flex flex-col min-w-0 pr-4">
                  <span className="text-sm font-bold text-slate-900 leading-tight truncate">{result.display_name.split(',')[0]}</span>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 truncate">
                    {result.display_name.split(',').slice(1).join(',').trim()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LocationSearch;
