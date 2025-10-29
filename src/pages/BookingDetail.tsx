import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  Calendar,
  MapPin,
  Euro,
  ArrowLeft,
  User,
  Phone,
  Mail,
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

const BookingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: async () => {
      if (!id) throw new Error("ID manquant");

      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          campervan:campervans(*)
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-12 w-64 mb-8" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Skeleton className="h-96 w-full" />
              </div>
              <div>
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-20">
          <div className="container mx-auto px-4 py-12 text-center">
            <h1 className="mb-4">Réservation non trouvée</h1>
            <Button onClick={() => navigate("/bookings")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à mes réservations
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const startDate = new Date(booking.start_date);
  const endDate = new Date(booking.end_date);
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <Button
              variant="ghost"
              size="sm"
              className="mb-6"
              onClick={() => navigate("/bookings")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à mes réservations
            </Button>

            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="mb-2">Détails de la réservation</h1>
                <p className="text-muted-foreground">
                  Référence: {booking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              {getStatusBadge(booking.status)}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Campervan Info */}
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Camping-car</h2>
                  <div className="flex gap-6">
                    <img
                      src={booking.campervan?.main_photo_url || "/placeholder.svg"}
                      alt={booking.campervan?.name}
                      className="w-48 h-32 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1">
                        {booking.campervan?.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {booking.campervan?.brand} {booking.campervan?.model} • {booking.campervan?.year}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>
                          {booking.campervan?.location_city},{" "}
                          {booking.campervan?.location_country}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => navigate(`/campervans/${booking.campervan_id}`)}
                      >
                        Voir le véhicule
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Booking Details */}
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Détails de la location</h2>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Dates de location</p>
                        <p className="text-sm text-muted-foreground">
                          Du {format(startDate, "dd MMMM yyyy", { locale: fr })} au{" "}
                          {format(endDate, "dd MMMM yyyy", { locale: fr })} ({days} jours)
                        </p>
                      </div>
                    </div>

                    {booking.notes && (
                      <>
                        <Separator />
                        <div>
                          <p className="font-medium mb-2">Notes</p>
                          <p className="text-sm text-muted-foreground">{booking.notes}</p>
                        </div>
                      </>
                    )}
                  </div>
                </Card>

                {/* Actions */}
                {booking.status === "confirmed" && (
                  <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4">Actions disponibles</h2>
                    <div className="flex gap-4">
                      <Button variant="outline" className="flex-1">
                        Check-in
                      </Button>
                      <Button variant="outline" className="flex-1">
                        Contacter le propriétaire
                      </Button>
                    </div>
                  </Card>
                )}

                {booking.status === "completed" && (
                  <Card className="p-6 bg-primary/5 border-primary/20">
                    <h2 className="text-xl font-bold mb-2">Laisser un avis</h2>
                    <p className="text-sm text-muted-foreground mb-4">
                      Partagez votre expérience avec la communauté
                    </p>
                    <Button>Rédiger un avis</Button>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <Card className="p-6 sticky top-24">
                  <h3 className="text-lg font-bold mb-4">Récapitulatif</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {days} jours × {booking.campervan?.price_per_day}€
                      </span>
                      <span className="font-medium">
                        {days * (booking.campervan?.price_per_day || 0)}€
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{booking.total_price}€</span>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Créée le</p>
                      <p className="font-medium">
                        {format(new Date(booking.created_at), "dd MMMM yyyy à HH:mm", {
                          locale: fr,
                        })}
                      </p>
                    </div>
                    {booking.updated_at !== booking.created_at && (
                      <div>
                        <p className="text-muted-foreground mb-1">Mise à jour le</p>
                        <p className="font-medium">
                          {format(new Date(booking.updated_at), "dd MMMM yyyy à HH:mm", {
                            locale: fr,
                          })}
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BookingDetail;
