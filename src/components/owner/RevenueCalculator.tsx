import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { calculateRevenue, calculateAmortization, PRESET_SCENARIOS } from "@/lib/revenue-calculator";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Capacitor } from "@capacitor/core";

const RevenueCalculator = () => {
  const [daysPerYear, setDaysPerYear] = useState(120);
  const [pricePerDay, setPricePerDay] = useState(100);
  const [purchasePrice, setPurchasePrice] = useState(60000);

  const revenue = calculateRevenue({ daysPerYear, pricePerDay });
  const amortization = calculateAmortization(purchasePrice, revenue.netRevenue);

  // Generate 5-year projection data
  const projectionData = Array.from({ length: 6 }, (_, year) => ({
    year: `An ${year}`,
    withRental: revenue.netRevenue * year,
    withoutRental: 0,
  }));

  const applyScenario = (scenario: typeof PRESET_SCENARIOS[0]) => {
    setDaysPerYear(scenario.daysPerYear);
    setPricePerDay(scenario.pricePerDay);
  };

  return (
    <section id="calculator" className="py-20 bg-muted/30">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Calculez vos revenus potentiels</h2>
            <p className="text-lg text-muted-foreground">
              Estimez combien vous pouvez gagner en louant votre camping-car
            </p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Vos paramètres</CardTitle>
              <CardDescription>Ajustez les valeurs selon votre situation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <label className="mb-4 block text-sm font-medium">
                  Prix d'achat du camping-car: {purchasePrice.toLocaleString()}€
                </label>
                <Slider
                  value={[purchasePrice]}
                  onValueChange={([value]) => setPurchasePrice(value)}
                  min={20000}
                  max={150000}
                  step={5000}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-4 block text-sm font-medium">
                  Jours disponibles à la location: {daysPerYear} jours/an
                </label>
                <Slider
                  value={[daysPerYear]}
                  onValueChange={([value]) => setDaysPerYear(value)}
                  min={0}
                  max={365}
                  step={5}
                  className="w-full"
                />
              </div>

              <div>
                <label className="mb-4 block text-sm font-medium">
                  Prix de location par jour: {pricePerDay}€
                </label>
                <Slider
                  value={[pricePerDay]}
                  onValueChange={([value]) => setPricePerDay(value)}
                  min={40}
                  max={200}
                  step={5}
                  className="w-full"
                />
              </div>
            </CardContent>
          </Card>

          <div className="mb-8 grid gap-4 md:grid-cols-3">
            {PRESET_SCENARIOS.map((scenario) => {
              const scenarioRevenue = calculateRevenue({
                daysPerYear: scenario.daysPerYear,
                pricePerDay: scenario.pricePerDay,
              });
              return (
                <Card
                  key={scenario.id}
                  className="cursor-pointer transition-all hover:shadow-lg"
                  onClick={() => applyScenario(scenario)}
                >
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <span className="text-2xl">{scenario.icon}</span>
                      {scenario.name}
                    </CardTitle>
                    <CardDescription>{scenario.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm text-muted-foreground">
                        {scenario.daysPerYear} jours/an à {scenario.pricePerDay}€/jour
                      </p>
                      <p className="text-2xl font-bold text-primary">
                        {scenarioRevenue.netRevenue.toLocaleString()}€/an
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Vos revenus estimés</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Revenus bruts annuels</span>
                    <span className="font-semibold">{revenue.grossRevenue.toLocaleString()}€</span>
                  </div>
                  <div className="flex justify-between text-destructive">
                    <span>{Capacitor.getPlatform() === 'ios' ? "- Abonnement Nomadly (via App Store)" : "- Abonnement Nomadly (39€/mois)"}</span>
                    <span>-{revenue.subscriptionCost.toLocaleString()}€</span>
                  </div>
                  <div className="flex justify-between text-destructive">
                    <span>- Assurance (estimée)</span>
                    <span>-{revenue.insurance.toLocaleString()}€</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-lg font-bold">
                    <span>Revenus nets annuels</span>
                    <span className="text-primary">{revenue.netRevenue.toLocaleString()}€</span>
                  </div>
                </div>

                <div className="space-y-4 rounded-lg bg-primary/5 p-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Amortissement du véhicule</p>
                    <p className="text-2xl font-bold text-primary">
                      {amortization.yearsToBreakEven.toFixed(1)} ans
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">ROI annuel</p>
                    <p className="text-2xl font-bold text-primary">
                      {((revenue.netRevenue / purchasePrice) * 100).toFixed(1)}%
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Projection sur 5 ans</CardTitle>
              <CardDescription>Comparaison avec et sans location</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value: number) => `${value.toLocaleString()}€`}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="withRental"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    name="Avec location"
                  />
                  <Line
                    type="monotone"
                    dataKey="withoutRental"
                    stroke="hsl(var(--muted-foreground))"
                    strokeWidth={2}
                    name="Sans location"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default RevenueCalculator;
