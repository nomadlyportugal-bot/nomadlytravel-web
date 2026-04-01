import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ArrowLeft, Calendar, MapPin, Truck, AlertCircle, Shield, CreditCard, DollarSign, CheckCircle, ShieldAlert } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useCreatePaymentIntent, useCreatePayPalOrder } from "@/hooks/useStripeConnect";
import { StripePaymentDialog } from "@/components/checkout/StripePaymentDialog";
import { toast } from "sonner";

interface BookingDetails {
  id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  campervan: {
    id: string;
    owner_id: string;
    name: string;
    brand: string;
    model: string;
    main_photo_url: string | null;
    location_city: string;
  };
}

interface OwnerPaymentSettings {
  paypal_email: string | null;
  stripe_account_id: string | null;
  charges_enabled: boolean;
  deposit_amount: number;
}



const Checkout = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [ownerSettings, setOwnerSettings] = useState<OwnerPaymentSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfirming, setIsConfirming] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "paypal" | "direct">("direct");
  const [error, setError] = useState<string | null>(null);
  const [stripeDialogOpen, setStripeDialogOpen] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);

  const createPaymentIntent = useCreatePaymentIntent();
  const createPayPalOrder = useCreatePayPalOrder();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth?redirect=/checkout/" + bookingId);
      return;
    }

    if (user && bookingId) {
      fetchBooking();
    }
  }, [user, authLoading, bookingId]);

  const fetchBooking = async () => {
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
            owner_id,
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

      // Fetch owner payment settings
      const { data: settingsData } = await (supabase
        .from("owner_payment_settings" as any)
        .select("paypal_email, stripe_account_id, charges_enabled, deposit_amount")
        .eq("owner_id", bookingData.campervan.owner_id as any)
        .maybeSingle() as any);

      if (settingsData) {
        setOwnerSettings(settingsData as OwnerPaymentSettings);
        if (settingsData.charges_enabled) setPaymentMethod("stripe");
        else if (settingsData.paypal_email) setPaymentMethod("paypal");
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmBooking = async () => {
    if (paymentMethod === "stripe") {
      handleStripePayment();
      return;
    }

    if (paymentMethod === "paypal") {
      handlePayPalPayment();
      return;
    }

    try {
      setIsConfirming(true);
      
      const { error: updateError } = await supabase
        .from("bookings")
        .update({ status: "confirmed" })
        .eq("id", bookingId);

      if (updateError) throw updateError;

      navigate(`/payment-success?booking_id=${bookingId}&mode=direct`);
    } catch (err) {
      console.error("Confirmation error:", err);
      setError("Erreur lors de la confirmation de la réservation");
    } finally {
      setIsConfirming(false);
    }
  };

  const handleStripePayment = async () => {
    if (!bookingId) return;
    
    setIsConfirming(true);
    try {
      const result = await createPaymentIntent.mutateAsync(bookingId);
      setClientSecret(result.clientSecret);
      setStripeDialogOpen(true);
    } catch (err: any) {
      console.error("Stripe initialization error:", err);
      toast.error("Erreur lors de l'initialisation du paiement Stripe");
    } finally {
      setIsConfirming(false);
    }
  };

  const handlePayPalPayment = async () => {
    if (!bookingId) return;

    setIsConfirming(true);
    try {
      const result = await createPayPalOrder.mutateAsync(bookingId);
      // For now, we'll redirect to a simplified PayPal payment page or show instructions
      // Ideally, we'd use the PayPal SDK here
      const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(result.paypalEmail)}&item_name=${encodeURIComponent("Nomadly: " + result.merchantName)}&amount=${result.amount}&currency_code=${result.currency}&return=${encodeURIComponent(window.location.origin + "/payment-success?booking_id=" + bookingId)}&no_shipping=1`;
      
      window.location.href = paypalUrl;
    } catch (err: any) {
      console.error("PayPal initialization error:", err);
      toast.error("Erreur lors de l'initialisation du paiement PayPal");
    } finally {
      setIsConfirming(false);
    }
  };

  const onStripeSuccess = async () => {
    setStripeDialogOpen(false);
    navigate(`/payment-success?booking_id=${bookingId}&mode=stripe`);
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

  if (!booking) {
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

          {/* Confirmation Form */}
          <Card className="border-t-4 border-t-primary">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Paiement Sécurisé Direct
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* ZERO COMMISSION BADGE */}
              <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 border border-green-200 dark:border-green-900/50">
                <CheckCircle className="h-4 w-4" />
                0% Commission Nomadly : Vous payez le prix juste
              </div>

              {/* PAYMENT OPTION SELECTION */}
              <div className="space-y-4">
                <Label className="text-sm font-bold">Méthode de paiement souhaitée :</Label>
                <div className="grid gap-3">
                  {ownerSettings?.charges_enabled && (
                    <button
                      onClick={() => setPaymentMethod("stripe")}
                      className={`p-4 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                        paymentMethod === "stripe" ? "border-primary bg-primary/5" : "border-muted hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-5 w-5 text-primary" />
                        <div>
                          <p className="font-bold">Carte Bancaire (Stripe)</p>
                          <p className="text-xs text-muted-foreground">Paiement sécurisé instantané</p>
                        </div>
                      </div>
                      {paymentMethod === "stripe" && <CheckCircle className="h-5 w-5 text-primary fill-primary text-white" />}
                    </button>
                  )}

                  {ownerSettings?.paypal_email && (
                    <button
                      onClick={() => setPaymentMethod("paypal")}
                      className={`p-4 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                        paymentMethod === "paypal" ? "border-primary bg-primary/5" : "border-muted hover:border-primary/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <DollarSign className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-bold">PayPal Direct</p>
                          <p className="text-xs text-muted-foreground">Vers : {ownerSettings.paypal_email}</p>
                        </div>
                      </div>
                      {paymentMethod === "paypal" && <CheckCircle className="h-5 w-5 text-primary fill-primary text-white" />}
                    </button>
                  )}

                  <button
                    onClick={() => setPaymentMethod("direct")}
                    className={`p-4 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                      paymentMethod === "direct" ? "border-primary bg-primary/5" : "border-muted hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Truck className="h-5 w-5 text-amber-500" />
                      <div>
                        <p className="font-bold">Remise en main propre</p>
                        <p className="text-xs text-muted-foreground">Paiement lors du check-in</p>
                      </div>
                    </div>
                    {paymentMethod === "direct" && <CheckCircle className="h-5 w-5 text-primary fill-primary text-white" />}
                  </button>
                </div>
              </div>

              {/* ZERO LIABILITY DISCLAIMER (CRITICAL) */}
              <div className="bg-muted/50 p-4 rounded-xl space-y-2 border border-dashed">
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1">
                  <ShieldAlert className="h-3 w-3" />
                  Clause de Non-Responsabilité
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Le paiement est effectué directement au propriétaire. Nomadly n'est qu'un outil de gestion et n'assume aucune responsabilité en cas de litige, sinistre ou problème lié au transfert de fonds.
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <Button 
                  className="w-full h-14 text-lg font-bold shadow-xl hover-glow transition-all"
                  onClick={handleConfirmBooking}
                  disabled={isConfirming}
                >
                  {isConfirming ? "Traitement..." : paymentMethod === "direct" ? "Confirmer sans paiement en ligne" : `Payer ${booking.total_price.toFixed(2)} €`}
                </Button>
                <p className="text-[10px] text-center text-muted-foreground">
                  En cliquant, vous acceptez les conditions de location du propriétaire et les mentions légales de Nomadly.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {clientSecret && (
          <StripePaymentDialog
            open={stripeDialogOpen}
            onOpenChange={setStripeDialogOpen}
            clientSecret={clientSecret}
            amount={booking.total_price * 100}
            onSuccess={onStripeSuccess}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

export default Checkout;
