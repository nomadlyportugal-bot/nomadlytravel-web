import { useStripeConnectStatus, useStripeConnectOnboarding } from "@/hooks/useStripeConnect";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CreditCard, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  ExternalLink,
  Shield,
  Banknote,
  Clock
} from "lucide-react";

export function StripeConnectSetup() {
  const { data: status, isLoading, error } = useStripeConnectStatus();
  const onboarding = useStripeConnectOnboarding();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Erreur lors de la vérification du statut Stripe
        </AlertDescription>
      </Alert>
    );
  }

  const handleStartOnboarding = () => {
    onboarding.mutate();
  };

  // No account yet
  if (!status?.hasAccount) {
    return (
      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Configuration des paiements
          </CardTitle>
          <CardDescription>
            Configurez votre compte pour recevoir les paiements des locations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Shield className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-medium text-sm">Paiements sécurisés</h4>
                <p className="text-xs text-muted-foreground">
                  Transactions protégées par Stripe
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Banknote className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-medium text-sm">Commission 12%</h4>
                <p className="text-xs text-muted-foreground">
                  Plateforme + frais bancaires
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
              <Clock className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h4 className="font-medium text-sm">Transfert après check-in</h4>
                <p className="text-xs text-muted-foreground">
                  Paiement confirmé à la remise
                </p>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleStartOnboarding}
            disabled={onboarding.isPending}
            className="w-full"
            size="lg"
          >
            {onboarding.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Redirection...
              </>
            ) : (
              <>
                Configurer mon compte de paiement
                <ExternalLink className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Vous serez redirigé vers Stripe pour compléter la configuration sécurisée
          </p>
        </CardContent>
      </Card>
    );
  }

  // Account exists but not fully set up
  if (!status.chargesEnabled || !status.payoutsEnabled) {
    return (
      <Card className="border-warning/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-warning" />
            Configuration incomplète
          </CardTitle>
          <CardDescription>
            Veuillez compléter la configuration de votre compte
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {status.chargesEnabled ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-warning" />
              )}
              <span className={status.chargesEnabled ? "text-green-600" : ""}>
                Réception de paiements
              </span>
            </div>
            <div className="flex items-center gap-2">
              {status.payoutsEnabled ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 text-warning" />
              )}
              <span className={status.payoutsEnabled ? "text-green-600" : ""}>
                Virements vers votre compte
              </span>
            </div>
          </div>

          {status.requirements?.currently_due && status.requirements.currently_due.length > 0 && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {status.requirements.currently_due.length} information(s) requise(s) pour activer votre compte
              </AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleStartOnboarding}
            disabled={onboarding.isPending}
            className="w-full"
          >
            {onboarding.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Redirection...
              </>
            ) : (
              <>
                Compléter la configuration
                <ExternalLink className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Account fully set up
  return (
    <Card className="border-green-500/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Paiements activés
          </CardTitle>
          <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
            Actif
          </Badge>
        </div>
        <CardDescription>
          Votre compte est configuré pour recevoir les paiements
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-sm text-green-700 dark:text-green-300">
              Réception de paiements activée
            </span>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-sm text-green-700 dark:text-green-300">
              Virements activés
            </span>
          </div>
        </div>

        <Button 
          variant="outline" 
          onClick={handleStartOnboarding}
          disabled={onboarding.isPending}
          className="w-full"
        >
          {onboarding.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <ExternalLink className="mr-2 h-4 w-4" />
          )}
          Gérer mon compte Stripe
        </Button>
      </CardContent>
    </Card>
  );
}
