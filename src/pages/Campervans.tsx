import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import CampervanFilters from "@/components/CampervanFilters";
import SEOHead from "@/components/SEOHead";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

const Campervans = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(200);
  const [capacity, setCapacity] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [electricFilter, setElectricFilter] = useState("all");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handlePriceChange = (value: number[]) => {
    setMinPrice(value[0]);
    setMaxPrice(value[1]);
  };

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchTerm) count++;
    if (minPrice > 0 || maxPrice < 200) count++;
    if (capacity !== "all") count++;
    if (electricFilter !== "all") count++;
    if (sortBy !== "recent") count++;
    return count;
  }, [searchTerm, minPrice, maxPrice, capacity, electricFilter, sortBy]);

  const filteredAndSortedCampervans = useMemo(() => {
    if (!campervans) return [];

    let filtered = campervans.filter((campervan) => {
      // Filtre de recherche
      const matchesSearch = 
        searchTerm === "" ||
        campervan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campervan.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campervan.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        campervan.location_city.toLowerCase().includes(searchTerm.toLowerCase());

      // Filtre de prix
      const matchesPrice = 
        campervan.price_per_day >= minPrice && campervan.price_per_day <= maxPrice;

      // Filtre de capacité
      const matchesCapacity = 
        capacity === "all" ||
        (capacity === "2" && campervan.capacity <= 2) ||
        (capacity === "4" && campervan.capacity <= 4) ||
        (capacity === "6" && campervan.capacity >= 6);

      // Filtre électrique
      const matchesElectric =
        electricFilter === "all" ||
        (electricFilter === "electric" && campervan.is_electric) ||
        (electricFilter === "non-electric" && !campervan.is_electric);

      return matchesSearch && matchesPrice && matchesCapacity && matchesElectric;
    });

    // Tri
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price-asc":
          return a.price_per_day - b.price_per_day;
        case "price-desc":
          return b.price_per_day - a.price_per_day;
        case "capacity-asc":
          return a.capacity - b.capacity;
        case "capacity-desc":
          return b.capacity - a.capacity;
        case "recent":
        default:
          return 0;
      }
    });

    return filtered;
  }, [campervans, searchTerm, minPrice, maxPrice, capacity, sortBy, electricFilter]);

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Location de Camping-Cars au Portugal",
    "description": "Trouvez et louez le camping-car parfait pour votre aventure au Portugal",
    "numberOfItems": filteredAndSortedCampervans.length,
    "itemListElement": filteredAndSortedCampervans.slice(0, 10).map((campervan, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Vehicle",
        "@id": `https://nomadly.lovable.app/campervans/${campervan.id}`,
        "name": campervan.name,
        "brand": { "@type": "Brand", "name": campervan.brand },
        "model": campervan.model,
        "vehicleSeatingCapacity": campervan.capacity,
        "offers": {
          "@type": "Offer",
          "price": campervan.price_per_day,
          "priceCurrency": "EUR",
          "availability": "https://schema.org/InStock",
          "priceSpecification": {
            "@type": "UnitPriceSpecification",
            "price": campervan.price_per_day,
            "priceCurrency": "EUR",
            "unitText": "DAY"
          }
        }
      }
    }))
  };

  const FiltersComponent = (
    <CampervanFilters
      searchTerm={searchTerm}
      setSearchTerm={setSearchTerm}
      minPrice={minPrice}
      maxPrice={maxPrice}
      onPriceChange={handlePriceChange}
      capacity={capacity}
      setCapacity={setCapacity}
      sortBy={sortBy}
      setSortBy={setSortBy}
      electricFilter={electricFilter}
      setElectricFilter={setElectricFilter}
    />
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Camping-Car Portugal - Notre Flotte Complète"
        description={`Découvrez notre sélection de ${campervans?.length || 0} camping-cars à louer au Portugal. Vans aménagés, camping-cars familiaux, prix de 75€ à 145€/jour. Réservation en ligne simple et sécurisée.`}
        keywords="location camping-car Portugal, louer van aménagé, camping-car Lisbonne, camping-car Porto, location camping-car pas cher, prix location camping-car, camping-car 2 personnes, camping-car familial"
        canonicalUrl="/campervans"
        structuredData={structuredData}
      />
      <Navbar />
      <main className="flex-1 pt-20">
        <section className="py-6 md:py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-6 md:mb-12 animate-fade-in">
              <h1 className="text-2xl md:text-4xl mb-2 md:mb-4">Location Camping-Car Portugal</h1>
              <p className="text-base md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
                Découvrez nos camping-cars disponibles pour votre aventure
              </p>
            </div>

            {/* Mobile: Filter button + Results count */}
            <div className="lg:hidden mb-4 flex items-center justify-between gap-3">
              <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <SlidersHorizontal className="h-4 w-4" />
                    Filtres
                    {activeFiltersCount > 0 && (
                      <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                        {activeFiltersCount}
                      </span>
                    )}
                  </Button>
                </DrawerTrigger>
                <DrawerContent className="max-h-[85vh]">
                  <DrawerHeader className="flex items-center justify-between">
                    <DrawerTitle>Filtres</DrawerTitle>
                    <DrawerClose asChild>
                      <Button variant="ghost" size="icon">
                        <X className="h-4 w-4" />
                      </Button>
                    </DrawerClose>
                  </DrawerHeader>
                  <div className="px-4 pb-6 overflow-y-auto">
                    {FiltersComponent}
                    <Button 
                      className="w-full mt-4" 
                      onClick={() => setIsDrawerOpen(false)}
                    >
                      Voir {filteredAndSortedCampervans.length} résultat{filteredAndSortedCampervans.length > 1 ? 's' : ''}
                    </Button>
                  </div>
                </DrawerContent>
              </Drawer>
              
              <span className="text-sm text-muted-foreground">
                {filteredAndSortedCampervans.length} résultat{filteredAndSortedCampervans.length > 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid lg:grid-cols-4 gap-6 md:gap-8">
              {/* Desktop: Sidebar Filters */}
              <aside className="hidden lg:block lg:col-span-1">
                <div className="sticky top-24">
                  {FiltersComponent}
                </div>
              </aside>

              {/* Résultats */}
              <div className="lg:col-span-3">
                {isLoading && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="space-y-4">
                        <Skeleton className="h-48 md:h-64 w-full rounded-xl" />
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </div>
                    ))}
                  </div>
                )}

                {error && (
                  <div className="text-center py-12">
                    <p className="text-destructive">
                      Erreur lors du chargement des camping-cars. Veuillez réessayer.
                    </p>
                  </div>
                )}

                {!isLoading && !error && filteredAndSortedCampervans.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground text-lg">
                      Aucun camping-car ne correspond à vos critères. Essayez de modifier vos filtres.
                    </p>
                  </div>
                )}

                {!isLoading && !error && filteredAndSortedCampervans.length > 0 && (
                  <>
                    <div className="hidden lg:block mb-4 text-sm text-muted-foreground">
                      {filteredAndSortedCampervans.length} camping-car(s) trouvé(s)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                      {filteredAndSortedCampervans.map((campervan, index) => (
                        <CampervanCard
                          key={campervan.id}
                          campervan={campervan}
                          index={index}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Campervans;
