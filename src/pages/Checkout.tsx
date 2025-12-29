import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { StripeProvider } from "@/components/payments/StripeProvider";
import { PaymentForm } from "@/components/payments/PaymentForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Calendar, MapPin, Truck, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface BookingDetails {
  id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  campervan: {
    id: string;
    name: string;
    brand: string;
    model: string;
    main_photo_url: string | null;
    location_city: string;
  };
}

interface PaymentIntent {
  clientSecret: string;
  amount: number;
  platformFee: number;
  ownerAmount: number;
}

const Checkout = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [paymentIntent, setPaymentIntent] = useState<PaymentIntent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth?redirect=/checkout/" + bookingId);
      return;
    }

    if (user && bookingId) {
      fetchBookingAndCreatePayment();
    }
  }, [user, authLoading, bookingId]);

  const fetchBookingAndCreatePayment = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch booking details
      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select(`
          id,
          start_date,
          end_date,
          total_price,
          status,
          campervan:campervans(
            id,
            name,
            brand,
            model,
            main_photo_url,
            location_city
          )
        `)
        .eq("id", bookingId)
        .single();

      if (bookingError || !bookingData) {
        throw new Error("Réservation non trouvée");
      }

      // Check if booking belongs to user
      const { data: userBooking } = await supabase
        .from("bookings")
        .select("user_id")
        .eq("id", bookingId)
        .single();

      if (userBooking?.user_id !== user?.id) {
        throw new Error("Vous n'êtes pas autorisé à payer cette réservation");
      }

      // Check if booking is still pending
      if (bookingData.status !== "pending") {
        throw new Error("Cette réservation a déjà été payée ou n'est plus disponible");
      }

      setBooking(bookingData as unknown as BookingDetails);

      // Create payment intent
      const { data: paymentData, error: paymentError } = await supabase.functions.invoke(
        "create-payment-intent",
        {
          body: { bookingId },
        }
      );

      if (paymentError || paymentData?.error) {
        throw new Error(paymentData?.error || "Erreur lors de la création du paiement");
      }

      setPaymentIntent(paymentData);
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    navigate(`/payment-success?booking_id=${bookingId}`);
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid md:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-48" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-40 w-full rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-6 w-1/2" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <Skeleton className="h-8 w-32" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-12 w-full" />
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 max-w-2xl">
          <Card className="border-destructive">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <AlertCircle className="h-12 w-12 text-destructive" />
                <h2 className="text-xl font-semibold">Erreur</h2>
                <p className="text-muted-foreground">{error}</p>
                <Button onClick={() => navigate("/my-bookings")}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Retour à mes réservations
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  if (!booking || !paymentIntent) {
    return null;
  }

  const startDate = new Date(booking.start_date);
  const endDate = new Date(booking.end_date);
  const nights = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>

        <h1 className="text-3xl font-bold mb-8">Finaliser votre réservation</h1>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Booking Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Campervan Photo */}
              {booking.campervan.main_photo_url && (
                <div className="aspect-video rounded-lg overflow-hidden">
                  <img
                    src={booking.campervan.main_photo_url}
                    alt={booking.campervan.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Campervan Info */}
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-semibold">{booking.campervan.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {booking.campervan.brand} {booking.campervan.model}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5" />
                  <p className="text-muted-foreground">{booking.campervan.location_city}</p>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">
                      {format(startDate, "d MMMM yyyy", { locale: fr })} - {format(endDate, "d MMMM yyyy", { locale: fr })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {nights} nuit{nights > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total à payer</span>
                  <span className="text-primary">{booking.total_price.toFixed(2)} €</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle>Paiement</CardTitle>
            </CardHeader>
            <CardContent>
              <StripeProvider clientSecret={paymentIntent.clientSecret}>
                <PaymentForm
                  amount={paymentIntent.amount}
                  bookingId={booking.id}
                  onSuccess={handlePaymentSuccess}
                />
              </StripeProvider>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
