import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, User, Calendar, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookingWithDetails, useUpdateBookingStatus } from "@/hooks/useOwnerBookings";
import { BookingActionCard } from "@/components/owner/BookingActionCard";
import { ContractGenerationDialog } from "@/components/owner/ContractGenerationDialog";
import { CheckInDialog } from "@/components/owner/CheckInDialog";
import { CheckOutDialog } from "@/components/owner/CheckOutDialog";
import { useCheckIns } from "@/hooks/useCheckIns";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Wrapper component to handle hooks properly
const CheckOutDialogWrapper = ({ 
  open, 
  onOpenChange, 
  booking 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void; 
  booking: BookingWithDetails | null;
}) => {
  const { data: checkIns } = useCheckIns(booking?.id || "");
  
  if (!booking) return null;
  
  return (
    <CheckOutDialog
      open={open}
      onOpenChange={onOpenChange}
      booking={booking}
      checkIn={checkIns?.[0]}
    />
  );
};

interface BookingRequestsProps {
  pendingBookings: BookingWithDetails[];
  activeBookings: BookingWithDetails[];
}

const BookingRequests = ({ pendingBookings, activeBookings }: BookingRequestsProps) => {
  const navigate = useNavigate();
  const updateStatus = useUpdateBookingStatus();
  
  // Dialog states
  const [selectedBookingForContract, setSelectedBookingForContract] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForCheckIn, setSelectedBookingForCheckIn] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForCheckOut, setSelectedBookingForCheckOut] = useState<BookingWithDetails | null>(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [checkInDialogOpen, setCheckInDialogOpen] = useState(false);
  const [checkOutDialogOpen, setCheckOutDialogOpen] = useState(false);
  
  // Hooks are now called inside BookingActionCard to avoid conditional hook calls

  const handleAccept = (bookingId: string) => {
    updateStatus.mutate({ bookingId, status: "confirmed" });
  };

  const handleReject = (bookingId: string) => {
    updateStatus.mutate({ bookingId, status: "cancelled" });
  };

  return (
    <div className="space-y-6">
      {/* Demandes en attente */}
      <div>
        <h3 className="text-xl font-bold mb-4">
          Demandes en attente ({pendingBookings.length})
        </h3>
        {pendingBookings.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune demande en attente
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingBookings.map((booking) => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {booking.campervan.name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {booking.campervan.brand} {booking.campervan.model}
                      </p>
                    </div>
                    <Badge>En attente</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          {booking.renter.first_name} {booking.renter.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground">Locataire</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">
                          {format(new Date(booking.start_date), "dd MMM", { locale: fr })} -{" "}
                          {format(new Date(booking.end_date), "dd MMM yyyy", { locale: fr })}
                        </p>
                        <p className="text-xs text-muted-foreground">Dates</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{booking.total_price}€</p>
                        <p className="text-xs text-muted-foreground">Prix total</p>
                      </div>
                    </div>
                  </div>
                  
                  {booking.notes && (
                    <>
                      <Separator />
                      <div>
                        <p className="text-sm font-medium mb-1">Notes du locataire :</p>
                        <p className="text-sm text-muted-foreground">{booking.notes}</p>
                      </div>
                    </>
                  )}
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={() => handleAccept(booking.id)}
                      disabled={updateStatus.isPending}
                      className="flex-1"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Accepter
                    </Button>
                    <Button
                      onClick={() => handleReject(booking.id)}
                      disabled={updateStatus.isPending}
                      variant="outline"
                      className="flex-1"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Refuser
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Réservations confirmées et actives */}
      <div>
        <h3 className="text-xl font-bold mb-4">
          Réservations confirmées et actives ({activeBookings.length})
        </h3>
        {activeBookings.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune réservation confirmée ou active
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {activeBookings.map((booking) => (
              <BookingActionCard
                key={booking.id}
                booking={booking}
                onGenerateContract={() => {
                  setSelectedBookingForContract(booking);
                  setContractDialogOpen(true);
                }}
                onCheckIn={() => {
                  setSelectedBookingForCheckIn(booking);
                  setCheckInDialogOpen(true);
                }}
                onCheckOut={() => {
                  setSelectedBookingForCheckOut(booking);
                  setCheckOutDialogOpen(true);
                }}
                onViewDetails={() => navigate(`/bookings/${booking.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Dialogs */}
      {selectedBookingForContract && (
        <ContractGenerationDialog
          open={contractDialogOpen}
          onOpenChange={(open) => {
            setContractDialogOpen(open);
            if (!open) setSelectedBookingForContract(null);
          }}
          booking={selectedBookingForContract}
        />
      )}
      
      {selectedBookingForCheckIn && (
        <CheckInDialog
          open={checkInDialogOpen}
          onOpenChange={(open) => {
            setCheckInDialogOpen(open);
            if (!open) setSelectedBookingForCheckIn(null);
          }}
          booking={selectedBookingForCheckIn}
        />
      )}
      
      <CheckOutDialogWrapper
        open={checkOutDialogOpen}
        onOpenChange={(open) => {
          setCheckOutDialogOpen(open);
          if (!open) setSelectedBookingForCheckOut(null);
        }}
        booking={selectedBookingForCheckOut}
      />
    </div>
  );
};

export default BookingRequests;