import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, RotateCcw } from "lucide-react";
import { FilterState } from "@/hooks/useCampervanFilters";
import { DateAvailabilityFilter } from "@/components/campervans/DateAvailabilityFilter";
import { DateRange } from "react-day-picker";

interface CampervanFiltersProps {
  filters: FilterState;
  updateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  resetFilters: () => void;
  availableBrands: string[];
  availableCities: string[];
  activeFiltersCount: number;
}

const CampervanFilters = ({
  filters,
  updateFilter,
  resetFilters,
  availableBrands,
  availableCities,
  activeFiltersCount,
}: CampervanFiltersProps) => {
  const handlePriceChange = (value: number[]) => {
    updateFilter("minPrice", value[0]);
    updateFilter("maxPrice", value[1]);
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="py-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base">Filtres</CardTitle>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs gap-1 h-7">
            <RotateCcw className="h-3 w-3" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Recherche */}
        <div className="space-y-1.5">
          <Label htmlFor="search" className="text-xs">Recherche</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={14} />
            <Input
              id="search"
              type="text"
              placeholder="Nom, marque..."
              value={filters.searchTerm}
              onChange={(e) => updateFilter("searchTerm", e.target.value)}
              className="pl-8 h-9 text-sm"
            />
          </div>
        </div>

        {/* Disponibilité */}
        <DateAvailabilityFilter
          dateRange={filters.dateRange}
          onDateRangeChange={(range) => updateFilter("dateRange", range)}
        />

        {/* Marque */}
        <div className="space-y-1.5">
          <Label htmlFor="brand" className="text-xs">Marque</Label>
          <Select value={filters.brand} onValueChange={(value) => updateFilter("brand", value)}>
            <SelectTrigger id="brand" className="h-9 text-sm">
              <SelectValue placeholder="Toutes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {availableBrands.map((brand) => (
                <SelectItem key={brand} value={brand}>{brand}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Ville */}
        <div className="space-y-1.5">
          <Label htmlFor="city" className="text-xs">Ville</Label>
          <Select value={filters.city} onValueChange={(value) => updateFilter("city", value)}>
            <SelectTrigger id="city" className="h-9 text-sm">
              <SelectValue placeholder="Toutes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {availableCities.map((city) => (
                <SelectItem key={city} value={city}>{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Prix */}
        <div className="space-y-2">
          <Label className="text-xs">Prix/jour</Label>
          <div className="px-1">
            <Slider
              min={0}
              max={250}
              step={5}
              value={[filters.minPrice, filters.maxPrice]}
              onValueChange={handlePriceChange}
              className="w-full"
            />
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{filters.minPrice}€</span>
              <span>{filters.maxPrice}€</span>
            </div>
          </div>
        </div>

        {/* Capacité */}
        <div className="space-y-1.5">
          <Label htmlFor="capacity" className="text-xs">Capacité</Label>
          <Select value={filters.capacity} onValueChange={(value) => updateFilter("capacity", value)}>
            <SelectTrigger id="capacity" className="h-9 text-sm">
              <SelectValue placeholder="Toutes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="2">2 pers.</SelectItem>
              <SelectItem value="4">4 pers.</SelectItem>
              <SelectItem value="6">6+ pers.</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Type */}
        <div className="space-y-1.5">
          <Label htmlFor="electric-filter" className="text-xs">Type</Label>
          <Select value={filters.electricFilter} onValueChange={(value) => updateFilter("electricFilter", value)}>
            <SelectTrigger id="electric-filter" className="h-9 text-sm">
              <SelectValue placeholder="Tous" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="electric">⚡ Électrique</SelectItem>
              <SelectItem value="non-electric">Thermique</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tri */}
        <div className="space-y-1.5">
          <Label htmlFor="sort" className="text-xs">Trier</Label>
          <Select value={filters.sortBy} onValueChange={(value) => updateFilter("sortBy", value)}>
            <SelectTrigger id="sort" className="h-9 text-sm">
              <SelectValue placeholder="Récent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Récent</SelectItem>
              <SelectItem value="popular">Populaire</SelectItem>
              <SelectItem value="price-asc">Prix ↑</SelectItem>
              <SelectItem value="price-desc">Prix ↓</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanFilters;
