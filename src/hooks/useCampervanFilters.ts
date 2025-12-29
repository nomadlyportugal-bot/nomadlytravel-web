import { useState, useMemo, useCallback } from "react";
import { Campervan } from "@/hooks/useCampervans";
import { DateRange } from "react-day-picker";
import { useAllCampervansBookings, filterByAvailability } from "@/hooks/useCampervanAvailability";

export interface FilterState {
  searchTerm: string;
  minPrice: number;
  maxPrice: number;
  capacity: string;
  sortBy: string;
  electricFilter: string;
  brand: string;
  city: string;
  dateRange: DateRange | undefined;
}

const initialFilters: FilterState = {
  searchTerm: "",
  minPrice: 0,
  maxPrice: 250,
  capacity: "all",
  sortBy: "recent",
  electricFilter: "all",
  brand: "all",
  city: "all",
  dateRange: undefined,
};

export const useCampervanFilters = (campervans: Campervan[] | undefined) => {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  // Get all campervan IDs for availability checking
  const campervanIds = useMemo(() => {
    return campervans?.map((c) => c.id) || [];
  }, [campervans]);

  // Fetch all bookings for availability filtering
  const { data: bookingsByVan = {} } = useAllCampervansBookings(campervanIds);

  // Extract unique brands and cities
  const availableBrands = useMemo(() => {
    if (!campervans) return [];
    const brands = [...new Set(campervans.map((c) => c.brand))].sort();
    return brands;
  }, [campervans]);

  const availableCities = useMemo(() => {
    if (!campervans) return [];
    const cities = [...new Set(campervans.map((c) => c.location_city))].sort();
    return cities;
  }, [campervans]);

  const updateFilter = useCallback(<K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const removeFilter = useCallback((key: keyof FilterState) => {
    setFilters((prev) => ({
      ...prev,
      [key]: initialFilters[key],
    }));
  }, []);

  // Active filters for display
  const activeFilters = useMemo(() => {
    const active: { key: string; label: string; value: string }[] = [];

    if (filters.searchTerm) {
      active.push({ key: "searchTerm", label: "Recherche", value: filters.searchTerm });
    }
    if (filters.minPrice > 0 || filters.maxPrice < 250) {
      active.push({ key: "price", label: "Prix", value: `${filters.minPrice}€ - ${filters.maxPrice}€` });
    }
    if (filters.capacity !== "all") {
      const capacityLabels: Record<string, string> = {
        "2": "2 pers.",
        "4": "4 pers.",
        "6": "6+ pers.",
      };
      active.push({ key: "capacity", label: "Capacité", value: capacityLabels[filters.capacity] || filters.capacity });
    }
    if (filters.electricFilter !== "all") {
      active.push({
        key: "electricFilter",
        label: "Type",
        value: filters.electricFilter === "electric" ? "Électrique" : "Thermique",
      });
    }
    if (filters.brand !== "all") {
      active.push({ key: "brand", label: "Marque", value: filters.brand });
    }
    if (filters.city !== "all") {
      active.push({ key: "city", label: "Ville", value: filters.city });
    }
    if (filters.dateRange?.from && filters.dateRange?.to) {
      active.push({ key: "dateRange", label: "Dates", value: "Sélectionnées" });
    }

    return active;
  }, [filters]);

  // Count active filters
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.searchTerm) count++;
    if (filters.minPrice > 0 || filters.maxPrice < 250) count++;
    if (filters.capacity !== "all") count++;
    if (filters.electricFilter !== "all") count++;
    if (filters.brand !== "all") count++;
    if (filters.city !== "all") count++;
    if (filters.sortBy !== "recent") count++;
    if (filters.dateRange?.from && filters.dateRange?.to) count++;
    return count;
  }, [filters]);

  // Get available campervan IDs based on date filter
  const availableCampervanIds = useMemo(() => {
    return filterByAvailability(
      campervanIds,
      bookingsByVan,
      filters.dateRange?.from,
      filters.dateRange?.to
    );
  }, [campervanIds, bookingsByVan, filters.dateRange]);

  // Filtered and sorted campervans
  const filteredCampervans = useMemo(() => {
    if (!campervans) return [];

    let filtered = campervans.filter((campervan) => {
      // Availability filter (based on bookings)
      if (filters.dateRange?.from && filters.dateRange?.to) {
        if (!availableCampervanIds.has(campervan.id)) {
          return false;
        }
      }

      // Search filter
      const matchesSearch =
        filters.searchTerm === "" ||
        campervan.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        campervan.brand.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        campervan.model.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
        campervan.location_city.toLowerCase().includes(filters.searchTerm.toLowerCase());

      // Price filter
      const matchesPrice =
        campervan.price_per_day >= filters.minPrice && campervan.price_per_day <= filters.maxPrice;

      // Capacity filter
      const matchesCapacity =
        filters.capacity === "all" ||
        (filters.capacity === "2" && campervan.capacity <= 2) ||
        (filters.capacity === "4" && campervan.capacity <= 4) ||
        (filters.capacity === "6" && campervan.capacity >= 6);

      // Electric filter
      const matchesElectric =
        filters.electricFilter === "all" ||
        (filters.electricFilter === "electric" && campervan.is_electric) ||
        (filters.electricFilter === "non-electric" && !campervan.is_electric);

      // Brand filter
      const matchesBrand = filters.brand === "all" || campervan.brand === filters.brand;

      // City filter
      const matchesCity = filters.city === "all" || campervan.location_city === filters.city;

      return matchesSearch && matchesPrice && matchesCapacity && matchesElectric && matchesBrand && matchesCity;
    });

    // Sort
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case "price-asc":
          return a.price_per_day - b.price_per_day;
        case "price-desc":
          return b.price_per_day - a.price_per_day;
        case "capacity-asc":
          return a.capacity - b.capacity;
        case "capacity-desc":
          return b.capacity - a.capacity;
        case "popular":
          return (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0);
        case "recent":
        default:
          return 0;
      }
    });

    return filtered;
  }, [campervans, filters, availableCampervanIds]);

  return {
    filters,
    setFilters,
    updateFilter,
    resetFilters,
    removeFilter,
    activeFilters,
    activeFiltersCount,
    filteredCampervans,
    availableBrands,
    availableCities,
  };
};
