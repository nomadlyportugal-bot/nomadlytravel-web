import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useBookings } from "@/hooks/useBookings";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { EliteBadge } from "@/components/campervans/EliteBadge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  User,
  Calendar,
  MapPin,
  TrendingUp,
  Car,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile(user?.id);
  const { activeBookings, pastBookings, stats, isLoading: bookingsLoading } = useBookings(user?.id);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pending: { label: "En attente", variant: "secondary" },
      confirmed: { label: "Confirmée", variant: "default" },
      completed: { label: "Terminée", variant: "outline" },
      cancelled: { label: "Annulée", variant: "destructive" },
    };

    const config = variants[status] || { label: status, variant: "outline" };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <div className="space-y-6">
            <Skeleton className="h-48 w-full" />
            <div className="grid gap-6 md:grid-cols-3">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto px-4 py-12 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-start gap-6 mb-6">
            <div className="flex-shrink-0">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={`${profile.first_name} ${profile.last_name}`}
                  className="w-24 h-24 rounded-full object-cover border-4 border-primary/20"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/20">
                  <User className="w-12 h-12 text-primary" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
                Bonjour, {profile?.first_name || "Voyageur"} 👋
                {(profile as any)?.is_elite_host && <EliteBadge showText={false} />}
              </h1>
              <p className="text-muted-foreground mb-4">
                {profile?.bio || "Bienvenue sur votre tableau de bord Nomadly"}
              </p>
              <div className="flex gap-3">
                <Button onClick={() => navigate("/campervans")}>
                  <Car className="mr-2 h-4 w-4" />
                  Explorer les camping-cars
                </Button>
                <Button variant="outline" onClick={() => navigate("/add-campervan")}>
                  <Car className="mr-2 h-4 w-4" />
                  Devenir propriétaire
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Voyages Réalisés</CardTitle>
              <CheckCircle className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalTrips}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Aventures complétées
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Réservations Actives</CardTitle>
              <Clock className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.activeBookings}</div>
              <p className="text-xs text-muted-foreground mt-1">
                En cours ou à venir
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dépenses Totales</CardTitle>
              <TrendingUp className="h-4 w-4 text-secondary-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalSpent.toFixed(2)}€</div>
              <p className="text-xs text-muted-foreground mt-1">
                Investis dans l'aventure
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active Bookings */}
        {activeBookings.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Réservations en cours
              </CardTitle>
              <CardDescription>
                Vos prochaines aventures vous attendent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => navigate(`/bookings/${booking.id}`)}
                  >
                    {booking.campervan.main_photo_url && (
                      <img
                        src={booking.campervan.main_photo_url}
                        alt={booking.campervan.name}
                        className="w-24 h-24 rounded-lg object-cover"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{booking.campervan.name}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {booking.campervan.location_city}, {booking.campervan.location_country}
                          </p>
                        </div>
                        {getStatusBadge(booking.status || "pending")}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(booking.start_date), "d MMM yyyy", { locale: fr })}
                        </span>
                        <span>→</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(booking.end_date), "d MMM yyyy", { locale: fr })}
                        </span>
                        <span className="ml-auto font-semibold text-foreground">
                          {Number(booking.total_price).toFixed(2)}€
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Past Bookings */}
        {pastBookings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Historique des réservations
              </CardTitle>
              <CardDescription>
                Vos précédentes aventures
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pastBookings.slice(0, 5).map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-4 p-4 rounded-lg border bg-card/50 hover:bg-card transition-colors cursor-pointer"
                    onClick={() => navigate(`/bookings/${booking.id}`)}
                  >
                    {booking.campervan.main_photo_url && (
                      <img
                        src={booking.campervan.main_photo_url}
                        alt={booking.campervan.name}
                        className="w-20 h-20 rounded-lg object-cover opacity-75"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="font-medium">{booking.campervan.name}</h3>
                        {getStatusBadge(booking.status || "completed")}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(booking.start_date), "d MMM yyyy", { locale: fr })} - {format(new Date(booking.end_date), "d MMM yyyy", { locale: fr })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{Number(booking.total_price).toFixed(2)}€</p>
                    </div>
                  </div>
                ))}
              </div>
              {pastBookings.length > 5 && (
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => navigate("/my-bookings")}
                >
                  Voir tout l'historique
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!bookingsLoading && activeBookings.length === 0 && pastBookings.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Car className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">Aucune réservation pour le moment</h3>
              <p className="text-muted-foreground text-center mb-6 max-w-md">
                Commencez votre aventure en explorant notre catalogue de camping-cars disponibles à la location.
              </p>
              <div className="flex gap-3">
                <Button onClick={() => navigate("/campervans")} size="lg">
                  <Car className="mr-2 h-5 w-5" />
                  Explorer les camping-cars
                </Button>
                <Button onClick={() => navigate("/add-campervan")} variant="outline" size="lg">
                  <Car className="mr-2 h-5 w-5" />
                  Devenir propriétaire
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
