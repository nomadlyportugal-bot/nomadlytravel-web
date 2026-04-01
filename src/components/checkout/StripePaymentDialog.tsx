import { useState, useEffect } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";

// Initialize Stripe with the public key from env
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

interface CheckoutFormProps {
  clientSecret: string;
  onSuccess: () => void;
  onCancel: () => void;
  amount: number;
}

function CheckoutForm({ clientSecret, onSuccess, onCancel, amount }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-success`,
      },
      redirect: "if_required",
    });

    if (error) {
      setErrorMessage(error.message || "Une erreur est survenue lors du paiement.");
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === "succeeded") {
      toast.success("Paiement réussi !");
      onSuccess();
    } else if (paymentIntent && paymentIntent.status === "requires_capture") {
      // In our case, we use manual capture, so requires_capture is a success state for the intent creation
      toast.success("Paiement autorisé !");
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      
      {errorMessage && (
        <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          {errorMessage}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
          disabled={isProcessing}
        >
          Annuler
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={!stripe || isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Traitement...
            </>
          ) : (
            `Payer ${(amount / 100).toFixed(2)}€`
          )}
        </Button>
      </div>
      
      <p className="text-[10px] text-center text-muted-foreground flex items-center justify-center gap-1">
        <ShieldCheck className="h-3 w-3" />
        Paiement 100% sécurisé via Stripe Connect
      </p>
    </form>
  );
}

interface StripePaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientSecret: string;
  amount: number;
  onSuccess: () => void;
}

export function StripePaymentDialog({
  open,
  onOpenChange,
  clientSecret,
  amount,
  onSuccess,
}: StripePaymentDialogProps) {
  if (!clientSecret) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle>Paiement par Carte Bancaire</DialogTitle>
          <DialogDescription>
            Votre paiement est envoyé directement au propriétaire. Nomadly ne prélève aucune commission.
          </DialogDescription>
        </DialogHeader>

        <Elements
          stripe={stripePromise}
          options={{
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#0D9488", // Use Tailwind teal-600 logic
              },
            },
          }}
        >
          <CheckoutForm
            clientSecret={clientSecret}
            onSuccess={onSuccess}
            onCancel={() => onOpenChange(false)}
            amount={amount}
          />
        </Elements>
      </DialogContent>
    </Dialog>
  );
}
