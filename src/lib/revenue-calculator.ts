interface RevenueParams {
  daysPerYear: number;
  pricePerDay: number;
  subscriptionCost?: number;
  insuranceCost?: number;
}

interface RevenueResult {
  grossRevenue: number;
  subscriptionCost: number;
  insurance: number;
  netRevenue: number;
}

interface AmortizationResult {
  yearsToBreakEven: number;
  totalRevenueNeeded: number;
}

const MONTHLY_SUBSCRIPTION = 29; // €29/mois

export function calculateRevenue({
  daysPerYear,
  pricePerDay,
  subscriptionCost = MONTHLY_SUBSCRIPTION * 12, // Coût annuel de l'abonnement
  insuranceCost = 800,
}: RevenueParams): RevenueResult {
  const grossRevenue = daysPerYear * pricePerDay;
  // Plus de commission ! Les propriétaires gardent 100%
  const netRevenue = grossRevenue - subscriptionCost - insuranceCost;

  return {
    grossRevenue,
    subscriptionCost,
    insurance: insuranceCost,
    netRevenue: Math.max(0, netRevenue),
  };
}

export function calculateAmortization(
  purchasePrice: number,
  annualRevenue: number
): AmortizationResult {
  const yearsToBreakEven = annualRevenue > 0 ? purchasePrice / annualRevenue : 0;
  
  return {
    yearsToBreakEven: Math.round(yearsToBreakEven * 10) / 10,
    totalRevenueNeeded: purchasePrice,
  };
}

export function getMarketAverage(country: string): { averagePrice: number; occupancyRate: number } {
  const marketData: Record<string, { averagePrice: number; occupancyRate: number }> = {
    france: { averagePrice: 105, occupancyRate: 72 },
    spain: { averagePrice: 88, occupancyRate: 65 },
    portugal: { averagePrice: 82, occupancyRate: 70 },
    italy: { averagePrice: 98, occupancyRate: 68 },
    default: { averagePrice: 95, occupancyRate: 68 },
  };

  return marketData[country.toLowerCase()] || marketData.default;
}

export const PRESET_SCENARIOS = [
  {
    id: 'weekend',
    name: 'Le Week-end',
    description: 'Idéal si vous utilisez votre camping-car régulièrement',
    icon: '📦',
    daysPerYear: 50,
    pricePerDay: 80,
  },
  {
    id: 'traveler',
    name: 'Le Voyageur',
    description: 'Parfait si vous voyagez 3-4 mois par an',
    icon: '🌍',
    daysPerYear: 120,
    pricePerDay: 100,
  },
  {
    id: 'investor',
    name: "L'Investisseur",
    description: 'Amortissement complet en 2-3 ans',
    icon: '💼',
    daysPerYear: 250,
    pricePerDay: 120,
  },
];

export const SUBSCRIPTION_MONTHLY_COST = MONTHLY_SUBSCRIPTION;
