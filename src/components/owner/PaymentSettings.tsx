import { useState, useEffect } from "react";
import { useStripeConnectStatus, useStripeConnectOnboarding } from "@/hooks/useStripeConnect";
import { useCreatePayPalOrder } from "@/hooks/useStripeConnect"; // We'll add a save hook later
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  CreditCard, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  ExternalLink,
  Shield,
  Banknote,
  Clock,
  ShieldAlert,
  Info,
  DollarSign
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export function PaymentSettings() {
  const { user } = useAuth();
  const { data: stripeStatus, isLoading: stripeLoading } = useStripeConnectStatus();
  const onboarding = useStripeConnectOnboarding();
  
  const [paypalEmail, setPaypalEmail] = useState("");
  const [depositAmount, setDepositAmount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [acceptedDisclaimer, setAcceptedDisclaimer] = useState(false);

  // Fetch current settings (PayPal, etc.)
  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) return;
      const { data, error } = await supabase
        .from("owner_payment_settings")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();
      
      if (data) {
        setPaypalEmail(data.paypal_email || "");
        setDepositAmount(Number(data.deposit_amount) || 0);
      }
    };
    fetchSettings();
  }, [user]);

  const handleSaveSettings = async () => {
    if (!acceptedDisclaimer) {
      toast.error("Vous devez accepter la clause de non-responsabilité.");
      return;
    }

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("owner_payment_settings")
        .upsert({
          owner_id: user?.id,
          paypal_email: paypalEmail,
          deposit_amount: depositAmount,
        });

      if (error) throw error;
      toast.success("Paramètres de paiement mis à jour");
    } catch (error: any) {
      toast.error("Erreur : " + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (stripeLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* SECTION 1: ZERO LIABILITY DISCLAIMER (CRITICAL) */}
      <Alert variant="destructive" className="border-2 border-destructive bg-destructive/5">
        <ShieldAlert className="h-5 w-5" />
        <AlertTitle className="font-bold text-lg mb-2">Clause de Non-Responsabilité Nomadly</AlertTitle>
        <AlertDescription className="space-y-3">
          <p className="text-sm font-medium leading-relaxed">
            Nomadly est une plateforme de **gestion de location** uniquement. Nous n'intervenons jamais dans le flux financier.
          </p>
          <ul className="list-disc list-inside text-xs space-y-1 opacity-90">
            <li>L'argent circule exclusivement entre vous et le locataire.</li>
            <li>**0% de commission** : Nomadly ne prélève aucun frais sur vos locations.</li>
            <li>Aucun service client ne sera fourni pour les litiges de paiement, sinistres ou cautions.</li>
            <li>En configurant ces comptes, vous assumez l'entière responsabilité des transactions.</li>
          </ul>
          <div className="flex items-center space-x-2 pt-2">
            <Checkbox 
              id="disclaimer" 
              checked={acceptedDisclaimer}
              onCheckedChange={(checked) => setAcceptedDisclaimer(checked as boolean)}
              className="border-destructive"
            />
            <label htmlFor="disclaimer" className="text-xs font-bold cursor-pointer">
              Je comprends et j'accepte que Nomadly n'est pas responsable des transactions.
            </label>
          </div>
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        {/* SECTION 2: STRIPE CONNECT */}
        <Card className={stripeStatus?.chargesEnabled ? "border-green-500/30" : "border-primary/20"}>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Compte Stripe
              </CardTitle>
              {stripeStatus?.chargesEnabled && (
                <Badge className="bg-green-500">Actif (0% commission)</Badge>
              )}
            </div>
            <CardDescription>
              Pour recevoir les paiements par carte bancaire.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 text-xs flex items-start gap-2">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <p>Nomadly utilise Stripe Connect pour lier votre compte. Les fonds arrivent sur votre solde Stripe instantanément après paiement.</p>
            </div>
            
            <Button 
              className="w-full" 
              variant={stripeStatus?.chargesEnabled ? "outline" : "default"}
              onClick={() => onboarding.mutate()}
              disabled={onboarding.isPending}
            >
              {onboarding.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ExternalLink className="mr-2 h-4 w-4" />}
              {stripeStatus?.chargesEnabled ? "Gérer mon compte Stripe" : "Configurer Stripe Connect"}
            </Button>
          </CardContent>
        </Card>

        {/* SECTION 3: PAYPAL DIRECT */}
        <Card className={paypalEmail ? "border-blue-500/30" : "border-muted"}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-blue-500" />
              Compte PayPal
            </CardTitle>
            <CardDescription>
              Recevez les paiements directement sur votre compte PayPal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="paypal-email">Email PayPal de réception</Label>
              <Input 
                id="paypal-email"
                placeholder="votre-email@paypal.com"
                value={paypalEmail}
                onChange={(e) => setPaypalEmail(e.target.value)}
                className="bg-muted/30"
              />
            </div>
            <p className="text-[10px] text-muted-foreground italic">
              Note : Assurez-vous d'utiliser l'email associé à votre compte PayPal Business ou Particulier pour ne manquer aucun paiement.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* SECTION 4: DEPOSIT (CAUTION) SETTINGS */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-amber-500" />
            Gestion de la Caution
          </CardTitle>
          <CardDescription>
            Définissez comment vous souhaitez gérer le dépôt de garantie.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deposit-amount">Montant de la caution (€)</Label>
              <Input 
                id="deposit-amount"
                type="number"
                value={depositAmount}
                onChange={(e) => setDepositAmount(Number(e.target.value))}
                className="h-12 text-lg font-bold"
              />
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900">
              <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400 mb-1 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Mode de fonctionnement
              </h4>
              <p className="text-xs text-amber-600 dark:text-amber-300 leading-relaxed">
                Le montant sera affiché au locataire. Pour Stripe, une "empreinte" pourra être faite. Pour PayPal, ce montant doit être géré directement entre vous.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SAVE BUTTON */}
      <div className="flex justify-end p-4 bg-muted/20 rounded-2xl border border-dashed border-muted-foreground/20">
        <Button 
          size="lg" 
          onClick={handleSaveSettings}
          disabled={isSaving || !acceptedDisclaimer}
          className="px-12 h-14 text-lg font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all"
        >
          {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <CheckCircle className="mr-2 h-5 w-5" />}
          Enregistrer mes paramètres de paiement
        </Button>
      </div>
    </div>
  );
}
