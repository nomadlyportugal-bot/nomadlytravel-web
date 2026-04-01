import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, User, FileText, LogIn, LogOut } from "lucide-react";
import { format, differenceInDays, isAfter, isBefore, addHours } from "date-fns";
import { fr } from "date-fns/locale";
import { useRentalContracts } from "@/hooks/useRentalContracts";
import { useCheckIns } from "@/hooks/useCheckIns";
import { useCheckOuts } from "@/hooks/useCheckOuts";

interface BookingActionCardProps {
  booking: {
    id: string;
    start_date: string;
    end_date: string;
    status: string;
    total_price: string | number;
    campervan: {
      name: string;
      location_city: string;
    };
    renter: {
      first_name: string;
      last_name: string;
    };
  };
  onGenerateContract?: () => void;
  onCheckIn?: () => void;
  onCheckOut?: () => void;
  onViewDetails?: () => void;
  onViewContract?: () => void;
  onCancelBooking?: () => void;
}

export const BookingActionCard = ({
  booking,
  onGenerateContract,
  onCheckIn,
  onCheckOut,
  onViewDetails,
  onViewContract,
  onCancelBooking,
}: BookingActionCardProps) => {
  // Fetch data for this specific booking
  const { data: contracts } = useRentalContracts(booking.id);
  const { data: checkIns } = useCheckIns(booking.id);
  const { data: checkOuts } = useCheckOuts(booking.id);
  
  const hasContract = contracts && contracts.length > 0;
  const hasCheckIn = checkIns && checkIns.length > 0;
  const hasCheckOut = checkOuts && checkOuts.length > 0;
  
  const startDate = new Date(booking.start_date);
  const endDate = new Date(booking.end_date);
  const now = new Date();
  const durationDays = differenceInDays(endDate, startDate);

  // Check-in disponible dès que le contrat est signé (plus de restriction de date)
  const canCheckIn = true;
  const canCheckOut = isAfter(now, startDate) && isBefore(now, addHours(endDate, 24));

  const getStatusBadge = () => {
    switch (booking.status) {
      case "pending":
        return <Badge variant="secondary">En attente</Badge>;
      case "confirmed":
        return <Badge variant="default">Confirmée</Badge>;
      case "active":
        return <Badge className="bg-green-600">En cours</Badge>;
      case "completed":
        return <Badge variant="outline">Terminée</Badge>;
      case "cancelled":
        return <Badge variant="destructive">Annulée</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{booking.campervan.name}</CardTitle>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-muted-foreground" />
            <span>
              {booking.renter?.first_name || "Locataire"} {booking.renter?.last_name || "inconnu"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>
              {format(startDate, "d MMM", { locale: fr })} -{" "}
              {format(endDate, "d MMM yyyy", { locale: fr })} ({durationDays}{" "}
              jours)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span>{booking.campervan.location_city}</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <span className="font-semibold">{booking.total_price} €</span>
        </div>

        {/* Actions */}
        <div className="space-y-2">
          {/* Contract Status */}
          {booking.status === "confirmed" && !hasContract && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline" className="bg-yellow-50">
                Contrat optionnel non généré
              </Badge>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {booking.status === "confirmed" && !hasContract && onGenerateContract && (
              <Button
                size="sm"
                variant="outline"
                onClick={onGenerateContract}
                className="flex-1"
              >
                <FileText className="h-4 w-4 mr-2" />
                Générer contrat (optionnel)
              </Button>
            )}

            {hasContract && onViewContract && (
              <Button
                size="sm"
                variant="outline"
                onClick={onViewContract}
                className="flex-1"
              >
                <FileText className="h-4 w-4 mr-2" />
                Voir le contrat
              </Button>
            )}

            {/* Check-in disponible dès que contrat signé par les deux parties ou si pas de contrat */}
            {booking.status === "confirmed" && !hasCheckIn && onCheckIn && (
              <Button
                size="sm"
                onClick={onCheckIn}
                className="flex-1"
              >
                <LogIn className="h-4 w-4 mr-2" />
                Check-in
              </Button>
            )}

            {(booking.status === "confirmed" || booking.status === "in_progress") && 
             canCheckOut && !hasCheckOut && hasCheckIn && onCheckOut && (
              <Button
                size="sm"
                onClick={onCheckOut}
                className="flex-1"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Check-out
              </Button>
            )}

            {onViewDetails && (
              <Button
                size="sm"
                variant="secondary"
                onClick={onViewDetails}
                className="flex-1"
              >
                Voir détails
              </Button>
            )}

            {onCancelBooking && booking.status === "confirmed" && (
              <Button
                size="sm"
                variant="destructive"
                onClick={onCancelBooking}
                className="flex-1"
              >
                Annuler
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
