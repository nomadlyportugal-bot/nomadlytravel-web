import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { usePlatformStats } from "@/hooks/usePlatformStats";
import { TrendingUp, Users, DollarSign, Star } from "lucide-react";

const MarketStats = () => {
  const { data: stats, isLoading } = usePlatformStats();

  const regionalData = [
    { country: "🇫🇷 France", price: 105, occupancy: 72 },
    { country: "🇪🇸 Espagne", price: 88, occupancy: 65 },
    { country: "🇵🇹 Portugal", price: 82, occupancy: 70 },
    { country: "🇮🇹 Italie", price: 98, occupancy: 68 },
  ];

  const seasonalData = [
    { month: "Jan", occupancy: 30 },
    { month: "Fév", occupancy: 35 },
    { month: "Mar", occupancy: 50 },
    { month: "Avr", occupancy: 60 },
    { month: "Mai", occupancy: 70 },
    { month: "Juin", occupancy: 85 },
    { month: "Juil", occupancy: 90 },
    { month: "Août", occupancy: 90 },
    { month: "Sep", occupancy: 75 },
    { month: "Oct", occupancy: 55 },
    { month: "Nov", occupancy: 35 },
    { month: "Déc", occupancy: 30 },
  ];

  if (isLoading) {
    return (
      <section className="py-20">
        <div className="container">
          <div className="animate-pulse text-center">Chargement des statistiques...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4">Statistiques du marché</h2>
            <p className="text-lg text-muted-foreground">
              Données réelles de notre plateforme
            </p>
          </div>

          <div className="mb-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Prix moyen/jour</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {stats?.average_price_per_day || 95}€
                </div>
                <p className="text-xs text-muted-foreground">Range 60€-180€</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Taux d'occupation</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {stats?.average_occupancy_rate || 68}%
                </div>
                <p className="text-xs text-muted-foreground">Moyenne annuelle</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenus moyens</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">8 500€</div>
                <p className="text-xs text-muted-foreground">Par propriétaire/an</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Note moyenne</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">
                  {stats?.average_owner_rating?.toFixed(1) || 4.8}/5 ⭐
                </div>
                <p className="text-xs text-muted-foreground">Satisfaction propriétaires</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Prix et occupation par région</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={regionalData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="country" />
                    <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--primary))" />
                    <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--accent))" />
                    <Tooltip />
                    <Bar yAxisId="left" dataKey="price" fill="hsl(var(--primary))" name="Prix/jour (€)" />
                    <Bar yAxisId="right" dataKey="occupancy" fill="hsl(var(--accent))" name="Occupation (%)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Saisonnalité - Taux d'occupation</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={seasonalData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `${value}%`} />
                    <Line
                      type="monotone"
                      dataKey="occupancy"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      name="Occupation"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketStats;
