import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CampervanCard from "@/components/CampervanCard";
import CampervanFilters from "@/components/CampervanFilters";
import SEOHead from "@/components/SEOHead";
import { BreadcrumbStructuredData } from "@/components/seo";
import { useCampervans } from "@/hooks/useCampervans";
import { useCampervanFilters } from "@/hooks/useCampervanFilters";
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
import CampervansHero from "@/components/campervans/CampervansHero";
import ActiveFilters from "@/components/campervans/ActiveFilters";
import ViewToggle from "@/components/campervans/ViewToggle";
import CampervansMapView from "@/components/campervans/CampervansMapView";

const Campervans = () => {
  const { data: campervans, isLoading, error } = useCampervans();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [view, setView] = useState<"list" | "map">("list");

  const {
    filters,
    updateFilter,
    resetFilters,
    removeFilter,
    activeFilters,
    activeFiltersCount,
    filteredCampervans,
    availableBrands,
    availableCities,
  } = useCampervanFilters(campervans);

  const handleRemoveFilter = (key: string) => {
    if (key === "price") {
      updateFilter("minPrice", 0);
      updateFilter("maxPrice", 250);
    } else {
      removeFilter(key as keyof typeof filters);
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Location de Camping-Cars au Portugal",
    "description": "Trouvez et louez le camping-car parfait pour votre aventure au Portugal",
    "numberOfItems": filteredCampervans.length,
    "itemListElement": filteredCampervans.slice(0, 10).map((campervan, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Vehicle",
        "@id": `https://nomadlytravel.com/campervans/${campervan.id}`,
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
      filters={filters}
      updateFilter={updateFilter}
      resetFilters={resetFilters}
      availableBrands={availableBrands}
      availableCities={availableCities}
      activeFiltersCount={activeFiltersCount}
    />
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead
        title="Location Van & Camping-Car Portugal - Pas Cher dès 75€ | Algarve, Lisbonne"
        description={`Trouvez votre van aménagé ou camping-car au Portugal au meilleur prix. ${campervans?.length || 500}+ véhicules disponibles. Location économique en Algarve, Lisbonne, Porto. Réservation simple, assurance incluse.`}
        keywords="location camping-car algarve, location camping-car portugal, location camping-car pas cher, loc van pas cher, location van portugal, location van algarve, économique, meilleur prix, van aménagé pas cher, camping-car familial économique"
        canonicalUrl="/campervans"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData items={[{ name: "Nos Camping-Cars", path: "/campervans" }]} />
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        {/* Hero Section */}
        <CampervansHero />

        <section className="py-6 md:py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            {/* Mobile: Filter button + View Toggle */}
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
                      Voir {filteredCampervans.length} résultat{filteredCampervans.length > 1 ? 's' : ''}
                    </Button>
                  </div>
                </DrawerContent>
              </Drawer>
              
              <ViewToggle view={view} onViewChange={setView} />
            </div>

            <div className="grid lg:grid-cols-4 gap-6 md:gap-8">
              {/* Desktop: Sidebar Filters */}
              <aside className="hidden lg:block lg:col-span-1">
                <div className="sticky top-24">
                  {FiltersComponent}
                </div>
              </aside>

              {/* Results */}
              <div className="lg:col-span-3">
                {/* Desktop View Toggle + Active Filters */}
                <div className="hidden lg:flex items-center justify-between mb-4">
                  <ActiveFilters
                    filters={activeFilters}
                    onRemove={handleRemoveFilter}
                    onClearAll={resetFilters}
                    resultCount={filteredCampervans.length}
                  />
                  <ViewToggle view={view} onViewChange={setView} />
                </div>

                {/* Mobile Active Filters */}
                <div className="lg:hidden mb-4">
                  <ActiveFilters
                    filters={activeFilters}
                    onRemove={handleRemoveFilter}
                    onClearAll={resetFilters}
                    resultCount={filteredCampervans.length}
                  />
                </div>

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

                {!isLoading && !error && filteredCampervans.length === 0 && (
                  <div className="text-center py-12">
                    <p className="text-muted-foreground text-lg mb-4">
                      Aucun camping-car ne correspond à vos critères.
                    </p>
                    <Button variant="outline" onClick={resetFilters}>
                      Réinitialiser les filtres
                    </Button>
                  </div>
                )}

                {!isLoading && !error && filteredCampervans.length > 0 && (
                  <>
                    {view === "list" ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                        {filteredCampervans.map((campervan, index) => (
                          <CampervanCard
                            key={campervan.id}
                            campervan={campervan}
                            index={index}
                          />
                        ))}
                      </div>
                    ) : (
                      <CampervansMapView campervans={filteredCampervans} />
                    )}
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
