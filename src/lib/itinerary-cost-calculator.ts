// Itinerary cost estimation utilities

interface Stop {
  country?: string;
  camping_spots?: Array<{
    name: string;
    type: string;
    services: string;
  }>;
}

interface CostEstimate {
  fuel: number;
  tolls: number;
  campingSpots: number;
  total: number;
  breakdown: {
    fuelDetails: string;
    tollsByCountry: Record<string, number>;
    campingDetails: string;
  };
}

// Average fuel consumption for campervans (L/100km)
const FUEL_CONSUMPTION = 11;

// Average fuel prices by country (€/L) - 2024 estimates
const FUEL_PRICES: Record<string, number> = {
  'France': 1.85,
  'Espagne': 1.65,
  'Spain': 1.65,
  'Italie': 1.90,
  'Italy': 1.90,
  'Portugal': 1.70,
  'Allemagne': 1.80,
  'Germany': 1.80,
  'Autriche': 1.65,
  'Austria': 1.65,
  'Suisse': 1.95,
  'Switzerland': 1.95,
  'default': 1.75,
};

// Toll costs per 100km by country (€)
const TOLL_COSTS_PER_100KM: Record<string, number> = {
  'France': 8.5,
  'Espagne': 9.0,
  'Spain': 9.0,
  'Italie': 7.5,
  'Italy': 7.5,
  'Portugal': 0, // Mostly free
  'Allemagne': 0, // Free highways
  'Germany': 0,
  'Autriche': 0, // Vignette system (flat fee)
  'Austria': 0,
  'Suisse': 0, // Vignette system (flat fee)
  'Switzerland': 0,
};

// Vignette costs for countries with flat-rate highway fees
const VIGNETTE_COSTS: Record<string, number> = {
  'Autriche': 96.40, // Annual vignette for campervan
  'Austria': 96.40,
  'Suisse': 40, // Annual vignette
  'Switzerland': 40,
};

// Average cost per night for camping spots by type
const CAMPING_SPOT_COSTS: Record<string, number> = {
  'Gratuit': 0,
  'Free': 0,
  'Payant': 15,
  'Paid': 15,
  'Camping': 25,
  'Aire de services': 8,
  'Service area': 8,
};

export function calculateItineraryCosts(
  totalDistanceKm: number,
  stops: Stop[],
  durationDays: number
): CostEstimate {
  // Extract unique countries from stops (filter out undefined)
  const countriesVisited = new Set(
    stops.map(stop => stop.country).filter((c): c is string => !!c)
  );
  
  // If no countries specified, use default estimates
  if (countriesVisited.size === 0) {
    countriesVisited.add('default');
  }
  
  // Calculate fuel costs
  const fuelLiters = (totalDistanceKm / 100) * FUEL_CONSUMPTION;
  const averageFuelPrice = Array.from(countriesVisited).reduce((sum, country) => {
    return sum + (FUEL_PRICES[country] || FUEL_PRICES['default']);
  }, 0) / countriesVisited.size;
  
  const fuelCost = fuelLiters * averageFuelPrice;

  // Calculate toll costs
  const tollsByCountry: Record<string, number> = {};
  let totalTolls = 0;

  countriesVisited.forEach(country => {
    const tollPerKm = TOLL_COSTS_PER_100KM[country];
    if (tollPerKm !== undefined && tollPerKm > 0) {
      // Estimate distance in this country (simplified: equal distribution)
      const distanceInCountry = totalDistanceKm / countriesVisited.size;
      const countryToll = (distanceInCountry / 100) * tollPerKm;
      tollsByCountry[country] = Math.round(countryToll);
      totalTolls += countryToll;
    }
    
    // Add vignette costs
    const vignetteCost = VIGNETTE_COSTS[country];
    if (vignetteCost) {
      tollsByCountry[country] = vignetteCost;
      totalTolls += vignetteCost;
    }
  });

  // Calculate camping spot costs
  let campingCost = 0;
  let paidNights = 0;
  let freeNights = 0;

  stops.forEach(stop => {
    if (stop.camping_spots && stop.camping_spots.length > 0) {
      // Take the first camping spot as the likely choice
      const spot = stop.camping_spots[0];
      const spotType = spot.type || 'Payant';
      const nightCost = CAMPING_SPOT_COSTS[spotType] || CAMPING_SPOT_COSTS['Payant'];
      
      if (nightCost > 0) {
        paidNights++;
      } else {
        freeNights++;
      }
      
      campingCost += nightCost;
    }
  });

  return {
    fuel: Math.round(fuelCost),
    tolls: Math.round(totalTolls),
    campingSpots: Math.round(campingCost),
    total: Math.round(fuelCost + totalTolls + campingCost),
    breakdown: {
      fuelDetails: `${Math.round(fuelLiters)}L × ${averageFuelPrice.toFixed(2)}€/L`,
      tollsByCountry,
      campingDetails: `${paidNights} nuits payantes, ${freeNights} nuits gratuites`,
    },
  };
}
