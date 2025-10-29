import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import CampervanFilters from "@/components/CampervanFilters";
import { useCampervans } from "@/hooks/useCampervans";
import { Skeleton } from "@/components/ui/skeleton";

const Campervans = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(200);
  const [capacity, setCapacity] = useState("all");
  const [sortBy, setSortBy] = useState("recent");

  const handlePriceChange = (value: number[]) => {
    setMinPrice(value[0]);
    setMaxPrice(value[1]);
  };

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

      return matchesSearch && matchesPrice && matchesCapacity;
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
  }, [campervans, searchTerm, minPrice, maxPrice, capacity, sortBy]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12 animate-fade-in">
              <h1 className="mb-4">Notre Flotte de Camping-Cars</h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
                Découvrez tous nos véhicules disponibles pour votre prochaine aventure au Portugal.
              </p>
            </div>

            <div className="grid lg:grid-cols-4 gap-8">
              {/* Filtres */}
              <aside className="lg:col-span-1">
                <div className="sticky top-24">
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
                  />
                </div>
              </aside>

              {/* Résultats */}
              <div className="lg:col-span-3">
                {isLoading && (
                  <div className="grid md:grid-cols-2 gap-8">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="space-y-4">
                        <Skeleton className="h-64 w-full" />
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
                    <div className="mb-4 text-sm text-muted-foreground">
                      {filteredAndSortedCampervans.length} camping-car(s) trouvé(s)
                    </div>
                    <div className="grid md:grid-cols-2 gap-8">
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
