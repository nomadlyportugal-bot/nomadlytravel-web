import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search } from "lucide-react";

interface CampervanFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  minPrice: number;
  maxPrice: number;
  onPriceChange: (value: number[]) => void;
  capacity: string;
  setCapacity: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;
  electricFilter: string;
  setElectricFilter: (value: string) => void;
}

const CampervanFilters = ({
  searchTerm,
  setSearchTerm,
  minPrice,
  maxPrice,
  onPriceChange,
  capacity,
  setCapacity,
  sortBy,
  setSortBy,
  electricFilter,
  setElectricFilter,
}: CampervanFiltersProps) => {
  return (
    <Card className="border-border/50">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg">Filtres</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5 sm:space-y-6">
        {/* Recherche - Larger touch target */}
        <div className="space-y-2">
          <Label htmlFor="search" className="text-sm font-medium">Rechercher</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              id="search"
              type="text"
              placeholder="Nom, ville, marque..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 text-base"
            />
          </div>
        </div>

        {/* Prix - Better touch slider */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Prix par jour</Label>
          <div className="pt-2 px-1">
            <Slider
              min={0}
              max={200}
              step={5}
              value={[minPrice, maxPrice]}
              onValueChange={onPriceChange}
              className="w-full touch-none"
            />
            <div className="flex justify-between mt-3 text-sm text-muted-foreground">
              <span className="font-medium">{minPrice}€</span>
              <span className="font-medium">{maxPrice}€</span>
            </div>
          </div>
        </div>

        {/* Capacité - Larger select */}
        <div className="space-y-2">
          <Label htmlFor="capacity" className="text-sm font-medium">Capacité</Label>
          <Select value={capacity} onValueChange={setCapacity}>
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
          <Select value={electricFilter} onValueChange={setElectricFilter}>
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
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger id="sort" className="h-11 text-base">
              <SelectValue placeholder="Plus récent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent" className="py-3">Plus récent</SelectItem>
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
