import { Link, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";

const PaymentCancelled = () => {
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get("booking_id");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-12 max-w-2xl">
        <Card className="border-destructive/20">
          <CardContent className="pt-8 pb-8">
            <div className="flex flex-col items-center text-center space-y-6">
              {/* Error Icon */}
              <div className="w-20 h-20 rounded-full bg-destructive/10 flex items-center justify-center">
                <XCircle className="h-12 w-12 text-destructive" />
              </div>

              {/* Error Message */}
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-destructive">Paiement annulé</h1>
                <p className="text-muted-foreground">
                  Votre paiement n'a pas été finalisé. Votre réservation est toujours en attente 
                  et vous pouvez réessayer de payer à tout moment.
                </p>
              </div>

              {/* Info Box */}
              <div className="w-full bg-muted/50 rounded-lg p-4 text-left">
                <h3 className="font-semibold mb-2">Que s'est-il passé ?</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Le paiement a été annulé ou a échoué</li>
                  <li>• Aucun montant n'a été débité de votre carte</li>
                  <li>• Votre réservation reste en attente de paiement</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                {bookingId && (
                  <Button asChild className="flex-1">
                    <Link to={`/checkout/${bookingId}`}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Réessayer le paiement
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/my-bookings">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour à mes réservations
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

export default PaymentCancelled;
