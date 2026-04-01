import { useState, useMemo, useEffect } from "react";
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
import { SlidersHorizontal, X, ShoppingBag, CheckCircle2, ArrowDown } from "lucide-react";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import ActiveFilters from "@/components/campervans/ActiveFilters";
import { motion, AnimatePresence } from "framer-motion";
import { SalesFeatured } from "@/components/sales/SalesFeatured";
import { SalesBenefits } from "@/components/sales/SalesBenefits";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Sales = () => {
  const { data: allCampervans, isLoading } = useCampervans();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Filter only campervans for sale
  const saleCampervans = useMemo(() => 
    allCampervans?.filter(cv => cv.is_for_sale) || [], 
    [allCampervans]
  );

  const fleetVehicles = useMemo(() => 
    saleCampervans.filter(cv => cv.is_fleet),
    [saleCampervans]
  );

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
  } = useCampervanFilters(saleCampervans);

  const handleRemoveFilter = (key: string) => {
    if (key === "price") {
      updateFilter("minPrice", 0);
      updateFilter("maxPrice", 100000); 
    } else {
      removeFilter(key as keyof typeof filters);
    }
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "name": "Camping-Cars & Vans à Vendre au Portugal",
    "description": "Achetez votre propre van aménagé ou camping-car au Portugal. Véhicules vérifiés et entretenus.",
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
          "price": campervan.sale_price,
          "priceCurrency": "EUR",
          "availability": "https://schema.org/InStock"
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
    <div className="min-h-screen flex flex-col bg-white overflow-x-hidden">
      <SEOHead
        title="Achat Camping-Car & Van Portugal | Occasions Vérifiées | Nomadly"
        description="Découvrez notre sélection de camping-cars et vans aménagés à vendre au Portugal. Véhicules de notre flotte officielle et de propriétaires certifiés. 0% commission."
        keywords="achat camping-car portugal, van occasion portugal, vendre camping-car, nomadly fleet, achat van aménagé"
        canonicalUrl="/sales"
        structuredData={structuredData}
      />
      <BreadcrumbStructuredData items={[{ name: "Acheter", path: "/sales" }]} />
      <Navbar />
      
      <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))]">
        
        {/* PREMIUM HERO SECTION */}
        <section className="relative h-[90vh] min-h-[600px] flex items-center overflow-hidden">
          {/* Background Image with Parallax & Overlays */}
          <div className="absolute inset-0 z-0">
            <img 
              src="/assets/images/hero-sales.png" 
              alt="Premium Campervan Sales"
              className="w-full h-full object-cover scale-105"
            />
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/20 via-transparent to-white" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="space-y-6"
              >
                <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm font-bold uppercase tracking-widest shadow-2xl">
                  <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
                  Vente Directe & Certifiée
                </div>
                
                <h1 className="text-6xl md:text-[9rem] font-black tracking-tighter text-white leading-[0.8] mb-4">
                  Achetez Votre <br/>
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5, duration: 1, type: "spring" }}
                    className="text-primary italic font-serif bg-clip-text"
                  >
                    Aventure.
                  </motion.span>
                </h1>
                
                <p className="text-xl md:text-2xl text-slate-200 max-w-2xl font-medium leading-relaxed drop-shadow-lg">
                  La liberté n'a plus de prix, mais elle a un véhicule. Découvrez les meilleures occasions du Portugal, sans commission et en toute sécurité.
                </p>

                <div className="flex flex-wrap gap-6 pt-8">
                  <Button 
                    size="lg" 
                    className="h-16 px-10 rounded-2xl text-lg font-bold shadow-2xl shadow-primary/40 transition-all hover:scale-105 active:scale-95 bg-primary hover:bg-primary/90"
                    onClick={() => {
                      document.getElementById('listings')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Voir les annonces
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="h-16 px-10 rounded-2xl text-lg font-bold bg-white/5 backdrop-blur-md border-white/20 text-white hover:bg-white/10 transition-all border-2"
                    onClick={() => {
                      document.getElementById('benefits')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    Pourquoi Nomadly ?
                    <ArrowDown className="ml-2 w-5 h-5 animate-bounce text-primary" />
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>

          {/* SCROLL INDICATOR */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] text-white/50 font-bold">Découvrir</span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-primary to-transparent" />
          </div>

          {/* Floating Stats or Badges */}
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 1 }}
            className="hidden xl:flex absolute right-20 bottom-32 flex-col gap-4"
          >
            {[
              { label: "Annonces", value: saleCampervans.length, suffix: " véhicules" },
              { label: "Commission", value: "0", suffix: "%" },
              { label: "Satisfaction", value: "4.9", suffix: "/5" }
            ].map((stat, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + (i * 0.1) }}
                className="p-8 rounded-[2.5rem] bg-white/5 backdrop-blur-2xl border border-white/10 shadow-3xl min-w-[220px] group hover:bg-white/10 transition-colors"
              >
                <p className="text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                <p className="text-4xl font-black text-white flex items-baseline">
                  {stat.value}
                  <span className="text-sm font-medium text-white/40 ml-1">{stat.suffix}</span>
                </p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* BENEFITS SECTION */}
        <div id="benefits">
          <SalesBenefits />
        </div>

        {/* FEATURED FLEET SECTION */}
        {fleetVehicles.length > 0 && (
          <SalesFeatured vehicles={fleetVehicles} />
        )}

        {/* MAIN LISTINGS SECTION */}
        <section id="listings" className="py-24 bg-slate-50">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-black text-slate-900 mb-2">Toutes nos occasions</h2>
                <p className="text-slate-500 font-medium">{filteredCampervans.length} véhicules disponibles à la vente</p>
              </div>
              
              <div className="flex items-center gap-3">
                {/* Mobile: Filter button */}
                <div className="lg:hidden">
                  <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                    <DrawerTrigger asChild>
                      <Button variant="outline" className="h-12 rounded-xl gap-2 font-bold">
                        <SlidersHorizontal className="h-4 w-4" />
                        Filtres
                        {activeFiltersCount > 0 && (
                          <span className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-white">
                            {activeFiltersCount}
                          </span>
                        )}
                      </Button>
                    </DrawerTrigger>
                    <DrawerContent className="max-h-[85vh]">
                      <DrawerHeader className="flex items-center justify-between">
                        <DrawerTitle>Affiner la recherche</DrawerTitle>
                        <DrawerClose asChild>
                          <Button variant="ghost" size="icon">
                            <X className="h-4 w-4" />
                          </Button>
                        </DrawerClose>
                      </DrawerHeader>
                      <div className="px-4 pb-12 overflow-y-auto">
                        {FiltersComponent}
                        <Button 
                          className="w-full mt-6 h-14 rounded-2xl text-lg font-bold shadow-xl" 
                          onClick={() => setIsDrawerOpen(false)}
                        >
                          Voir les {filteredCampervans.length} résultats
                        </Button>
                      </div>
                    </DrawerContent>
                  </Drawer>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-4 gap-12">
              {/* Desktop: Sidebar Filters */}
              <aside className="hidden lg:block lg:col-span-1">
                <div className="sticky top-24 space-y-6">
                  <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
                    <CardHeader className="bg-primary/5 p-6 pb-4">
                      <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest text-primary">
                        <ShoppingBag className="w-4 h-4" />
                        Garantie Nomadly
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 pt-2 text-sm text-slate-500 space-y-4 font-medium">
                      <div className="flex gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                        <p>Contrôle technique 100% transparent</p>
                      </div>
                      <div className="flex gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                        <p>Historique d'entretien complet</p>
                      </div>
                      <div className="flex gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0" />
                        <p>Sans commissions plateforme</p>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <div className="bg-white p-2 rounded-[2rem] shadow-xl shadow-slate-200/50">
                    {FiltersComponent}
                  </div>
                </div>
              </aside>

              {/* Results Grid */}
              <div className="lg:col-span-3">
                {/* Desktop Active Filters */}
                <div className="hidden lg:flex items-center justify-between mb-8">
                  <ActiveFilters
                    filters={activeFilters}
                    onRemove={handleRemoveFilter}
                    onClearAll={resetFilters}
                    resultCount={filteredCampervans.length}
                  />
                </div>

                {isLoading && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="space-y-4">
                        <Skeleton className="h-72 w-full rounded-[2rem]" />
                        <div className="space-y-2">
                          <Skeleton className="h-6 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <AnimatePresence mode="popLayout">
                  {filteredCampervans.length === 0 && !isLoading ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="text-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 shadow-inner"
                    >
                      <ShoppingBag className="w-20 h-20 mx-auto mb-6 text-slate-200" />
                      <p className="text-slate-500 text-xl font-bold mb-6">
                        Aucun véhicule ne correspond à vos critères.
                      </p>
                      <Button variant="outline" className="h-12 px-8 rounded-xl font-bold" onClick={resetFilters}>
                        Réinitialiser tous les filtres
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div 
                      layout
                      className="grid grid-cols-1 sm:grid-cols-2 gap-8"
                    >
                      {filteredCampervans.map((campervan, index) => (
                        <motion.div
                          key={campervan.id}
                          layout
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <CampervanCard
                            campervan={campervan}
                            index={index}
                            isSaleMode={true}
                          />
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Sales;
