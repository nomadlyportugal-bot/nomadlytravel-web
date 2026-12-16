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
        return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-none px-3 py-1 font-bold">En attente</Badge>;
      case "confirmed":
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-none px-3 py-1 font-bold">Confirmée</Badge>;
      case "active":
        return <Badge className="bg-primary/10 text-primary hover:bg-primary/10 border-none px-3 py-1 font-bold animate-pulse">En cours</Badge>;
      case "completed":
        return <Badge variant="outline" className="border-slate-200 text-slate-500 font-bold px-3 py-1">Terminée</Badge>;
      case "cancelled":
        return <Badge variant="destructive" className="font-bold px-3 py-1">Annulée</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all rounded-2xl bg-white group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl font-bold tracking-tight">{booking.campervan.name}</CardTitle>
            <p className="text-sm text-muted-foreground font-medium flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3" /> {booking.campervan.location_city}
            </p>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg shadow-sm group-hover:bg-primary/5 transition-colors">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-700">
                {booking.renter?.first_name || "Locataire"} {booking.renter?.last_name || "inconnu"}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400 leading-none">Locataire</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white rounded-lg shadow-sm group-hover:bg-primary/5 transition-colors">
              <Calendar className="h-4 w-4 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-700">
                {format(startDate, "d MMM", { locale: fr })} - {format(endDate, "d MMM yyyy", { locale: fr })}
              </span>
              <span className="text-[10px] uppercase font-bold text-slate-400 leading-none">{durationDays} jours</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Montant total régie</span>
          <span className="text-2xl font-black text-emerald-600">{booking.total_price}€</span>
        </div>

        <div className="space-y-3 mt-4 pt-4 border-t border-slate-100">
          {/* Contract Status */}
          {booking.status === "confirmed" && !hasContract && (
            <div className="px-3 py-2 bg-amber-50 rounded-xl border border-amber-100 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-amber-700 uppercase">Contrat optionnel non généré</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {booking.status === "confirmed" && !hasContract && onGenerateContract && (
              <Button
                size="sm"
                variant="outline"
                onClick={onGenerateContract}
                className="col-span-2 h-11 rounded-xl border-primary/20 bg-primary/5 text-primary hover:bg-primary/10 transition-all font-bold"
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
                className="flex-1 h-11 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold"
              >
                <FileText className="h-4 w-4 mr-2" />
                Contrat
              </Button>
            )}

            {/* Check-in disponible dès que contrat signé par les deux parties ou si pas de contrat */}
            {booking.status === "confirmed" && !hasCheckIn && onCheckIn && (
              <Button
                size="sm"
                onClick={onCheckIn}
                className="flex-1 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200 font-bold"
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
                className="flex-1 h-11 rounded-xl bg-orange-600 hover:bg-orange-700 shadow-lg shadow-orange-200 font-bold"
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
                className="flex-1 h-11 rounded-xl font-bold"
              >
                Détails
              </Button>
            )}

            {onCancelBooking && booking.status === "confirmed" && (
              <Button
                size="sm"
                variant="outline"
                onClick={onCancelBooking}
                className="flex-1 h-11 rounded-xl text-destructive border-transparent hover:bg-destructive/5 font-bold"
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
