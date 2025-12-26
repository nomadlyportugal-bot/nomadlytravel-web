import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, RotateCcw } from "lucide-react";
import { FilterState } from "@/hooks/useCampervanFilters";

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
      <CardHeader className="pb-4 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Filtres</CardTitle>
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs gap-1">
            <RotateCcw className="h-3 w-3" />
            Réinitialiser
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-5 sm:space-y-6">
        {/* Recherche */}
        <div className="space-y-2">
          <Label htmlFor="search" className="text-sm font-medium">Rechercher</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              id="search"
              type="text"
              placeholder="Nom, ville, marque..."
              value={filters.searchTerm}
              onChange={(e) => updateFilter("searchTerm", e.target.value)}
              className="pl-10 h-11 text-base"
            />
          </div>
        </div>

        {/* Marque */}
        <div className="space-y-2">
          <Label htmlFor="brand" className="text-sm font-medium">Marque</Label>
          <Select value={filters.brand} onValueChange={(value) => updateFilter("brand", value)}>
            <SelectTrigger id="brand" className="h-11 text-base">
              <SelectValue placeholder="Toutes les marques" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="py-3">Toutes les marques</SelectItem>
              {availableBrands.map((brand) => (
                <SelectItem key={brand} value={brand} className="py-3">{brand}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Ville */}
        <div className="space-y-2">
          <Label htmlFor="city" className="text-sm font-medium">Ville</Label>
          <Select value={filters.city} onValueChange={(value) => updateFilter("city", value)}>
            <SelectTrigger id="city" className="h-11 text-base">
              <SelectValue placeholder="Toutes les villes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="py-3">Toutes les villes</SelectItem>
              {availableCities.map((city) => (
                <SelectItem key={city} value={city} className="py-3">{city}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Prix */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Prix par jour</Label>
          <div className="pt-2 px-1">
            <Slider
              min={0}
              max={250}
              step={5}
              value={[filters.minPrice, filters.maxPrice]}
              onValueChange={handlePriceChange}
              className="w-full touch-none"
            />
            <div className="flex justify-between mt-3 text-sm text-muted-foreground">
              <span className="font-medium">{filters.minPrice}€</span>
              <span className="font-medium">{filters.maxPrice}€</span>
            </div>
          </div>
        </div>

        {/* Capacité */}
        <div className="space-y-2">
          <Label htmlFor="capacity" className="text-sm font-medium">Capacité</Label>
          <Select value={filters.capacity} onValueChange={(value) => updateFilter("capacity", value)}>
            <SelectTrigger id="capacity" className="h-11 text-base">
              <SelectValue placeholder="Toutes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="py-3">Toutes</SelectItem>
              <SelectItem value="2" className="py-3">2 personnes</SelectItem>
              <SelectItem value="4" className="py-3">4 personnes</SelectItem>
              <SelectItem value="6" className="py-3">6+ personnes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Type de véhicule */}
        <div className="space-y-2">
          <Label htmlFor="electric-filter" className="text-sm font-medium">Type de véhicule</Label>
          <Select value={filters.electricFilter} onValueChange={(value) => updateFilter("electricFilter", value)}>
            <SelectTrigger id="electric-filter" className="h-11 text-base">
              <SelectValue placeholder="Tous les véhicules" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="py-3">Tous les véhicules</SelectItem>
              <SelectItem value="electric" className="py-3">⚡ Électriques uniquement</SelectItem>
              <SelectItem value="non-electric" className="py-3">Thermiques uniquement</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tri */}
        <div className="space-y-2">
          <Label htmlFor="sort" className="text-sm font-medium">Trier par</Label>
          <Select value={filters.sortBy} onValueChange={(value) => updateFilter("sortBy", value)}>
            <SelectTrigger id="sort" className="h-11 text-base">
              <SelectValue placeholder="Plus récent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent" className="py-3">Plus récent</SelectItem>
              <SelectItem value="popular" className="py-3">🔥 Populaire</SelectItem>
              <SelectItem value="price-asc" className="py-3">Prix croissant</SelectItem>
              <SelectItem value="price-desc" className="py-3">Prix décroissant</SelectItem>
              <SelectItem value="capacity-asc" className="py-3">Capacité croissante</SelectItem>
              <SelectItem value="capacity-desc" className="py-3">Capacité décroissante</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanFilters;
