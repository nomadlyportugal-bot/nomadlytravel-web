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
    <Card>
      <CardHeader>
        <CardTitle>Filtres</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Recherche */}
        <div className="space-y-2">
          <Label htmlFor="search">Rechercher</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <Input
              id="search"
              type="text"
              placeholder="Nom, ville, marque..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Prix */}
        <div className="space-y-2">
          <Label>Prix par jour</Label>
          <div className="pt-2">
            <Slider
              min={0}
              max={200}
              step={5}
              value={[minPrice, maxPrice]}
              onValueChange={onPriceChange}
              className="w-full"
            />
            <div className="flex justify-between mt-2 text-sm text-muted-foreground">
              <span>{minPrice}€</span>
              <span>{maxPrice}€</span>
            </div>
          </div>
        </div>

        {/* Capacité */}
        <div className="space-y-2">
          <Label htmlFor="capacity">Capacité</Label>
          <Select value={capacity} onValueChange={setCapacity}>
            <SelectTrigger id="capacity">
              <SelectValue placeholder="Toutes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="2">2 personnes</SelectItem>
              <SelectItem value="4">4 personnes</SelectItem>
              <SelectItem value="6">6+ personnes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Type de véhicule */}
        <div className="space-y-2">
          <Label htmlFor="electric-filter">Type de véhicule</Label>
          <Select value={electricFilter} onValueChange={setElectricFilter}>
            <SelectTrigger id="electric-filter">
              <SelectValue placeholder="Tous les véhicules" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les véhicules</SelectItem>
              <SelectItem value="electric">⚡ Électriques uniquement</SelectItem>
              <SelectItem value="non-electric">Thermiques uniquement</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tri */}
        <div className="space-y-2">
          <Label htmlFor="sort">Trier par</Label>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger id="sort">
              <SelectValue placeholder="Plus récent" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Plus récent</SelectItem>
              <SelectItem value="price-asc">Prix croissant</SelectItem>
              <SelectItem value="price-desc">Prix décroissant</SelectItem>
              <SelectItem value="capacity-asc">Capacité croissante</SelectItem>
              <SelectItem value="capacity-desc">Capacité décroissante</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default CampervanFilters;
