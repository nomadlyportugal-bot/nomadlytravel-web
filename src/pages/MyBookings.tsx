import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useBookings } from "@/hooks/useBookings";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, MapPin, Euro, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

const MyBookings = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeBookings, pastBookings, isLoading } = useBookings(user?.id);

  if (!user) {
    navigate("/auth");
    return null;
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
      pending: { variant: "outline", label: "En attente" },
      confirmed: { variant: "default", label: "Confirmée" },
      completed: { variant: "secondary", label: "Terminée" },
      cancelled: { variant: "destructive", label: "Annulée" },
    };
    
    const config = variants[status] || variants.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const BookingCard = ({ booking }: { booking: any }) => (
    <Card 
      className="p-6 hover:shadow-lg transition-all cursor-pointer"
      onClick={() => navigate(`/bookings/${booking.id}`)}
    >
      <div className="flex gap-6">
        <img
          src={booking.campervan?.main_photo_url || "/placeholder.svg"}
          alt={booking.campervan?.name}
          className="w-32 h-32 object-cover rounded-lg"
        />
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="text-xl font-bold mb-1">{booking.campervan?.name}</h3>
              <p className="text-sm text-muted-foreground">
                {booking.campervan?.brand} {booking.campervan?.model}
              </p>
            </div>
            {getStatusBadge(booking.status)}
          </div>

          <div className="space-y-2 mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>
                Du {format(new Date(booking.start_date), "dd MMM yyyy", { locale: fr })} au{" "}
                {format(new Date(booking.end_date), "dd MMM yyyy", { locale: fr })}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>
                {booking.campervan?.location_city}, {booking.campervan?.location_country}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-primary">
              <Euro className="h-4 w-4" />
              <span>{booking.total_price}€</span>
            </div>
          </div>
        </div>
        <Button variant="ghost" size="icon">
          <ArrowRight className="h-5 w-5" />
        </Button>
      </div>
    </Card>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="mb-8">
              <h1 className="mb-2">Mes Réservations</h1>
              <p className="text-muted-foreground">
                Gérez toutes vos réservations de camping-cars
              </p>
            </div>

            <Tabs defaultValue="active" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="active">
                  Actives ({activeBookings.length})
                </TabsTrigger>
                <TabsTrigger value="past">
                  Passées ({pastBookings.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-48 w-full" />
                    ))}
                  </div>
                ) : activeBookings.length === 0 ? (
                  <Card className="p-12 text-center">
                    <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-bold mb-2">Aucune réservation active</h3>
                    <p className="text-muted-foreground mb-6">
                      Découvrez nos camping-cars et réservez votre prochaine aventure !
                    </p>
                    <Button onClick={() => navigate("/campervans")}>
                      Voir les camping-cars
                    </Button>
                  </Card>
                ) : (
                  activeBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))
                )}
              </TabsContent>

              <TabsContent value="past" className="space-y-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-48 w-full" />
                    ))}
                  </div>
                ) : pastBookings.length === 0 ? (
                  <Card className="p-12 text-center">
                    <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-bold mb-2">Aucune réservation passée</h3>
                    <p className="text-muted-foreground">
                      Vos voyages terminés apparaîtront ici.
                    </p>
                  </Card>
                ) : (
                  pastBookings.map((booking) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default MyBookings;
