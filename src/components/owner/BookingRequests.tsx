import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, X, User, Calendar, DollarSign, Mail, Phone, IdCard, Cake, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { BookingWithDetails, useUpdateBookingStatus } from "@/hooks/useOwnerBookings";
import { BookingActionCard } from "@/components/owner/BookingActionCard";
import { ContractGenerationDialog } from "@/components/owner/ContractGenerationDialog";
import { CheckInDialog } from "@/components/owner/CheckInDialog";
import { CheckOutDialog } from "@/components/owner/CheckOutDialog";
import { ContractViewerDialog } from "@/components/owner/ContractViewerDialog";
import { useCancelBooking } from "@/hooks/useCancelBooking";
import { useCheckIns } from "@/hooks/useCheckIns";
import { format, differenceInYears } from "date-fns";
import { fr } from "date-fns/locale";

const calculateAge = (birthDate: string | null) => {
  if (!birthDate) return null;
  return differenceInYears(new Date(), new Date(birthDate));
};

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
  const cancelBooking = useCancelBooking();
  
  // Dialog states
  const [selectedBookingForContract, setSelectedBookingForContract] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForCheckIn, setSelectedBookingForCheckIn] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForCheckOut, setSelectedBookingForCheckOut] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForView, setSelectedBookingForView] = useState<BookingWithDetails | null>(null);
  const [selectedBookingForCancel, setSelectedBookingForCancel] = useState<BookingWithDetails | null>(null);
  const [contractDialogOpen, setContractDialogOpen] = useState(false);
  const [checkInDialogOpen, setCheckInDialogOpen] = useState(false);
  const [checkOutDialogOpen, setCheckOutDialogOpen] = useState(false);
  const [viewContractDialogOpen, setViewContractDialogOpen] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  
  // Hooks are now called inside BookingActionCard to avoid conditional hook calls

  const handleAccept = (bookingId: string) => {
    updateStatus.mutate({ bookingId, status: "confirmed" });
  };

  const handleReject = (bookingId: string) => {
    updateStatus.mutate({ bookingId, status: "cancelled" });
  };

  const handleCancelBooking = () => {
    if (selectedBookingForCancel) {
      cancelBooking.mutate(selectedBookingForCancel.id);
      setCancelDialogOpen(false);
      setSelectedBookingForCancel(null);
    }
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
                  {/* Info voyageur enrichie */}
                  <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                    <h4 className="font-semibold text-sm mb-3">Informations du locataire</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">
                          {booking.renter?.first_name || "Locataire"} {booking.renter?.last_name || "inconnu"}
                        </span>
                      </div>
                      
                      {booking.renter?.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{booking.renter.email}</span>
                        </div>
                      )}
                      
                      {booking.renter?.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{booking.renter.phone}</span>
                        </div>
                      )}
                      
                      {booking.renter?.date_of_birth && (
                        <div className="flex items-center gap-2">
                          <Cake className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{calculateAge(booking.renter.date_of_birth)} ans</span>
                        </div>
                      )}
                      
                      {booking.renter?.driving_license_number && (
                        <div className="col-span-full">
                          <div className="flex items-start gap-2">
                            <IdCard className="w-4 h-4 text-muted-foreground mt-0.5" />
                            <div className="text-sm">
                              <span className="font-medium">Permis:</span> {booking.renter.driving_license_number}
                              {booking.renter.driving_license_expiry && (
                                (() => {
                                  const expiryDate = new Date(booking.renter.driving_license_expiry);
                                  const isExpired = expiryDate < new Date();
                                  return (
                                    <span className={`text-xs ml-2 ${isExpired ? 'text-destructive font-medium' : 'text-muted-foreground'}`}>
                                      (expire: {format(expiryDate, 'MM/yyyy')})
                                      {isExpired && <span className="ml-1">⚠️ EXPIRÉ</span>}
                                    </span>
                                  );
                                })()
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Alerte permis expiré */}
                    {booking.renter?.driving_license_expiry && new Date(booking.renter.driving_license_expiry) < new Date() && (
                      <div className="flex items-center gap-2 text-destructive mt-2 bg-destructive/10 p-2 rounded">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-xs font-medium">⚠️ Le permis de conduire est expiré - Réservation à refuser</span>
                      </div>
                    )}
                    
                    {(!booking.renter?.driving_license_number || !booking.renter?.address) && (
                      <div className="flex items-center gap-2 text-orange-600 mt-2">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-xs">Profil incomplet - demander au locataire de compléter ses informations (adresse, permis)</span>
                      </div>
                    )}
                  </div>

                  {/* Infos réservation */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    {/* Bloquer l'acceptation si permis expiré */}
                    {booking.renter?.driving_license_expiry && new Date(booking.renter.driving_license_expiry) < new Date() ? (
                      <>
                        <Button
                          disabled
                          className="flex-1 opacity-50"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Permis expiré
                        </Button>
                        <Button
                          onClick={() => handleReject(booking.id)}
                          disabled={updateStatus.isPending}
                          variant="destructive"
                          className="flex-1"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Refuser
                        </Button>
                      </>
                    ) : (
                      <>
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
                      </>
                    )}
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
                onViewContract={() => {
                  setSelectedBookingForView(booking);
                  setViewContractDialogOpen(true);
                }}
                onViewDetails={() => navigate(`/bookings/${booking.id}`)}
                onCancelBooking={() => {
                  setSelectedBookingForCancel(booking);
                  setCancelDialogOpen(true);
                }}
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

      <ContractViewerDialog
        open={viewContractDialogOpen}
        onOpenChange={(open) => {
          setViewContractDialogOpen(open);
          if (!open) setSelectedBookingForView(null);
        }}
        bookingId={selectedBookingForView?.id}
      />

      {/* Dialog d'annulation propriétaire */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer l'annulation ?</AlertDialogTitle>
            <AlertDialogDescription>
              Vous êtes sur le point d'annuler la réservation de{" "}
              <strong>
                {selectedBookingForCancel?.renter?.first_name || "Le locataire"}{" "}
                {selectedBookingForCancel?.renter?.last_name || ""}
              </strong>
              . Cette action est irréversible et le locataire sera notifié.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Retour</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelBooking}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Confirmer l'annulation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default BookingRequests;