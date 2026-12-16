import { useState } from "react";
import { useOwnerSubscription, useCreateOwnerSubscription } from "@/hooks/useOwnerSubscription";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  ExternalLink,
  Crown,
  Gift,
  Clock,
  Sparkles
} from "lucide-react";
import { toast } from "sonner";
import { useCapacitor } from "@/hooks/useCapacitor";

interface OwnerSubscriptionCardProps {
  campervanId?: string;
}

export function OwnerSubscriptionCard({ campervanId }: OwnerSubscriptionCardProps) {
  const { isIOS } = useCapacitor();
  const { data: status, isLoading, error } = useOwnerSubscription();
  const createSubscription = useCreateOwnerSubscription();

  if (isIOS) {
    return null;
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  if (error || !status) {
    return null;
  }

  // Not an owner yet
  if (!status.isOwner) {
    return null;
  }

  const handleSubscribe = () => {
    if (!campervanId) {
      toast.error("Veuillez sélectionner un véhicule pour vous abonner.");
      return;
    }
    createSubscription.mutate(campervanId);
  };

  // In trial - free until first booking
  if (status.status === "trial") {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-primary" />
              Période d'essai gratuite
            </CardTitle>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <Sparkles className="mr-1 h-3 w-3" />
              Gratuit
            </Badge>
          </div>
          <CardDescription>
            Profitez de toutes les fonctionnalités gratuitement jusqu'à votre première réservation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-700 dark:text-green-300">
                Annonces visibles
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-700 dark:text-green-300">
                Réservations activées
              </span>
            </div>
          </div>

          <Alert className="border-primary/20 bg-primary/5">
            <Gift className="h-4 w-4 text-primary" />
            <AlertDescription>
              {isIOS 
                ? "Après votre première réservation confirmée, un abonnement de 39€/mois via l'App Store sera nécessaire pour continuer à recevoir des réservations."
                : "Après votre première réservation confirmée, un abonnement de 39€/mois sera nécessaire pour continuer à recevoir des réservations."}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Trial ended - needs subscription
  if (status.status === "trial_ended" || status.needsSubscription) {
    return (
      <Card className="border-orange-500/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              Abonnement requis
            </CardTitle>
            <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
              Essai terminé
            </Badge>
          </div>
          <CardDescription>
            Félicitations pour votre première réservation ! Abonnez-vous pour continuer.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive" className="border-orange-200 bg-orange-50 text-orange-800">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Vos annonces ne reçoivent plus de nouvelles réservations. Abonnez-vous pour réactiver.
            </AlertDescription>
          </Alert>

          <div className="p-4 rounded-lg border bg-muted/50">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">
                {isIOS ? "Abonnement App Store" : "Abonnement Propriétaire"}
              </span>
              <span className="text-2xl font-bold">39€<span className="text-sm font-normal text-muted-foreground">/mois</span></span>
            </div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                Annonces visibles sans limite
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                Réservations illimitées
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                100% des revenus de location (0% commission)
              </li>
            </ul>
          </div>

            <Button 
              onClick={handleSubscribe}
              disabled={createSubscription.isPending}
              className="w-full animate-pulse hover:animate-none"
              size="lg"
            >
              {createSubscription.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirection...
                </>
              ) : (
                <>
                  <Crown className="mr-2 h-4 w-4" />
                  S'abonner maintenant
                  <ExternalLink className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
        </CardContent>
      </Card>
    );
  }

  // Active subscription
  if (status.status === "active") {
    const isAppleIap = status.subscriptionEndsAt?.startsWith("apple_iap_") || !status.subscriptionEndsAt;
    return (
      <Card className="border-green-500/20 font-sans">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-primary" />
              Abonnement Actif
            </CardTitle>
            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
              <CheckCircle className="mr-1 h-3 w-3" />
              Actif
            </Badge>
          </div>
          <CardDescription>
            {isAppleIap 
              ? "Vous bénéficiez de toutes les fonctionnalités propriétaires via l'App Store" 
              : "Vous bénéficiez de toutes les fonctionnalités propriétaires"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-700 dark:text-green-300">
                Annonces visibles
              </span>
            </div>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm text-green-700 dark:text-green-300">
                Réservations activées
              </span>
            </div>
          </div>

          {!isIOS && status.subscriptionEndsAt && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Prochain renouvellement : {new Date(status.subscriptionEndsAt).toLocaleDateString("fr-FR")}
            </div>
          )}
          
          {isIOS && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground bg-slate-50 p-3 rounded-xl border border-slate-100">
              <Clock className="h-4 w-4 text-primary" />
              <span>Géré via les abonnements de votre compte Apple</span>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Expired or canceled
  if (status.status === "expired" || status.status === "canceled") {
    return (
      <Card className="border-destructive/20 font-sans relative">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              Abonnement expiré
            </CardTitle>
            <Badge variant="destructive">Inactif</Badge>
          </div>
          <CardDescription>
            Réactivez votre abonnement pour recevoir des réservations
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Vos annonces sont masquées et ne peuvent plus recevoir de réservations.
            </AlertDescription>
          </Alert>

            <Button 
              onClick={handleSubscribe}
              disabled={createSubscription.isPending}
              className="w-full"
              size="lg"
            >
              {createSubscription.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Redirection...
                </>
              ) : (
                <>
                  <Crown className="mr-2 h-4 w-4" />
                  Réactiver l'abonnement
                  <ExternalLink className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
        </CardContent>
      </Card>
    );
  }

  return null;
}
