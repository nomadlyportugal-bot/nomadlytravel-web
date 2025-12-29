import { useState } from "react";
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PaymentFormProps {
  amount: number;
  bookingId: string;
  onSuccess: () => void;
}

export const PaymentForm = ({ amount, bookingId, onSuccess }: PaymentFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success?booking_id=${bookingId}`,
        },
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(error.message || "Une erreur est survenue lors du paiement.");
        toast({
          variant: "destructive",
          title: "Erreur de paiement",
          description: error.message,
        });
      } else if (paymentIntent && paymentIntent.status === "requires_capture") {
        // Payment authorized, funds are held
        toast({
          title: "Paiement autorisé !",
          description: "Les fonds ont été réservés. Ils seront débités après le check-in.",
        });
        onSuccess();
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        toast({
          title: "Paiement réussi !",
          description: "Votre paiement a été confirmé.",
        });
        onSuccess();
      }
    } catch (err) {
      console.error("Payment error:", err);
      setErrorMessage("Une erreur inattendue est survenue.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-card rounded-lg border p-4">
        <PaymentElement 
          options={{
            layout: "tabs",
          }}
        />
      </div>

      {errorMessage && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 text-destructive text-sm">
          {errorMessage}
        </div>
      )}

      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full h-12 text-lg"
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Traitement en cours...
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-5 w-5" />
            Payer {(amount / 100).toFixed(2)} €
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Les fonds seront réservés sur votre carte et débités uniquement après la confirmation du check-in par le propriétaire.
      </p>
    </form>
  );
};
