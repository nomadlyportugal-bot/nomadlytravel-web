import { useOwnerTransfers } from "@/hooks/useStripeConnect";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Banknote, TrendingUp, Clock, CheckCircle } from "lucide-react";

interface PaymentSummaryProps {
  ownerId: string;
}

export function PaymentSummary({ ownerId }: PaymentSummaryProps) {
  const { data: transfers, isLoading } = useOwnerTransfers(ownerId);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  const completedTransfers = transfers?.filter(t => t.status === "completed") || [];
  const pendingTransfers = transfers?.filter(t => t.status === "pending") || [];
  
  const totalEarned = completedTransfers.reduce((sum, t) => sum + t.amount, 0) / 100;
  const pendingAmount = pendingTransfers.reduce((sum, t) => sum + t.amount, 0) / 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Banknote className="h-5 w-5 text-primary" />
          Mes revenus
        </CardTitle>
        <CardDescription>
          Aperçu de vos paiements et transferts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats summary */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">Total reçu</span>
            </div>
            <p className="text-2xl font-bold text-green-700 dark:text-green-300">
              {totalEarned.toFixed(2)}€
            </p>
          </div>
          
          <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 mb-1">
              <Clock className="h-4 w-4" />
              <span className="text-sm font-medium">En attente</span>
            </div>
            <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
              {pendingAmount.toFixed(2)}€
            </p>
          </div>
        </div>

        {/* Recent transfers */}
        {transfers && transfers.length > 0 ? (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              Derniers transferts
            </h4>
            <div className="space-y-2">
              {transfers.slice(0, 5).map((transfer) => (
                <div 
                  key={transfer.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card"
                >
                  <div className="flex items-center gap-3">
                    {transfer.status === "completed" ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-amber-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium">
                        {(transfer as any).booking_payment?.booking?.campervan?.name || "Réservation"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {transfer.transferred_at 
                          ? format(new Date(transfer.transferred_at), "d MMMM yyyy", { locale: fr })
                          : "En attente"
                        }
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      +{(transfer.amount / 100).toFixed(2)}€
                    </p>
                    <Badge 
                      variant={transfer.status === "completed" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {transfer.status === "completed" ? "Reçu" : "En attente"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <Banknote className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>Aucun transfert pour le moment</p>
            <p className="text-sm">
              Les paiements apparaîtront ici après confirmation des check-ins
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
