import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, Calendar, ArrowRight, Home, Shield } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface BookingDetails {
  id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  campervan: {
    name: string;
    brand: string;
    model: string;
    main_photo_url: string | null;
  };
}

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("booking_id");
  
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    } else {
      setIsLoading(false);
    }
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const { data } = await supabase
        .from("bookings")
        .select(`
          id,
          start_date,
          end_date,
          total_price,
          campervan:campervans(
            name,
            brand,
            model,
            main_photo_url
          )
        `)
        .eq("id", bookingId)
        .single();

      if (data) {
        setBooking(data as unknown as BookingDetails);
      }
    } catch (err) {
      console.error("Error fetching booking:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-2xl">
        <Card className="border-primary/20">
          <CardContent className="pt-8 pb-8">
            <div className="flex flex-col items-center text-center space-y-6">
              {/* Success Icon */}
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <CheckCircle className="h-12 w-12 text-primary" />
              </div>

              {/* Success Message */}
              <div className="space-y-3">
                <h1 className="text-2xl font-bold text-primary">Demande de réservation envoyée !</h1>
                <p className="text-muted-foreground">
                  Votre demande a bien été transmise au propriétaire. 
                  Conformément au concept Nomadly, le paiement se fera directement auprès de lui.
                </p>
              </div>

              {/* Booking Details */}
              {isLoading ? (
                <div className="w-full space-y-4">
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : booking ? (
                <div className="w-full bg-muted/50 rounded-lg p-6 space-y-4">
                  <div className="flex items-center gap-4">
                    {booking.campervan.main_photo_url && (
                      <img
                        src={booking.campervan.main_photo_url}
                        alt={booking.campervan.name}
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    )}
                    <div className="text-left">
                      <p className="font-semibold">{booking.campervan.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {booking.campervan.brand} {booking.campervan.model}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>
                      {format(new Date(booking.start_date), "d MMMM yyyy", { locale: fr })} 
                      {" - "}
                      {format(new Date(booking.end_date), "d MMMM yyyy", { locale: fr })}
                    </span>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex justify-between font-semibold">
                      <span>Total à payer directement</span>
                      <span className="text-primary">{booking.total_price.toFixed(2)} €</span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Next Steps */}
              <div className="w-full bg-accent/50 rounded-lg p-5 text-left border border-accent">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-primary" />
                  Prochaines étapes
                </h3>
                <ul className="text-sm text-muted-foreground space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 text-primary text-[10px] font-bold mt-0.5 shrink-0">1</span>
                    <span><strong>Le propriétaire vous contactera</strong> sous peu pour confirmer les dates et les modalités.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 text-primary text-[10px] font-bold mt-0.5 shrink-0">2</span>
                    <span><strong>Organisez le paiement direct</strong> (virement, espèces ou autre) directement avec lui, hors plateforme.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 text-primary text-[10px] font-bold mt-0.5 shrink-0">3</span>
                    <span><strong>Validez les détails logistiques</strong> pour la remise du véhicule en Algarve.</span>
                  </li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Button asChild className="flex-1">
                  <Link to="/my-bookings">
                    <Calendar className="mr-2 h-4 w-4" />
                    Voir mes réservations
                  </Link>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/">
                    <Home className="mr-2 h-4 w-4" />
                    Retour à l'accueil
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default PaymentSuccess;
