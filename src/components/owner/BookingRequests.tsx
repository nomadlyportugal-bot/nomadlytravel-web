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
import { cn } from "@/lib/utils";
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
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {pendingBookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden border-none shadow-md hover:shadow-lg transition-all rounded-2xl bg-white">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-xl font-bold tracking-tight">
                        {booking.campervan.name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground font-medium">
                        {booking.campervan.brand} {booking.campervan.model}
                      </p>
                    </div>
                    <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-none px-3 py-1 font-bold">
                      En attente
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Info voyageur enrichie */}
                  <div className="space-y-3 p-5 bg-slate-50 rounded-2xl border border-slate-100 mb-6">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4">Profil du locataire</h4>
                    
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
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <Calendar className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">
                          {format(new Date(booking.start_date), "dd MMM", { locale: fr })} -{" "}
                          {format(new Date(booking.end_date), "dd MMM yyyy", { locale: fr })}
                        </p>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground/60">Dates du séjour</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg shadow-sm">
                        <DollarSign className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-emerald-700">{booking.total_price}€</p>
                        <p className="text-[10px] uppercase font-bold text-muted-foreground/60">Revenu estimé</p>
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
                  
                  <div className="flex gap-3 pt-4">
                    {/* Bloquer l'acceptation si permis expiré */}
                    {booking.renter?.driving_license_expiry && new Date(booking.renter.driving_license_expiry) < new Date() ? (
                      <>
                        <Button
                          disabled
                          className="flex-1 opacity-50 h-11 rounded-xl"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Permis expiré
                        </Button>
                        <Button
                          onClick={() => handleReject(booking.id)}
                          disabled={updateStatus.isPending}
                          variant="destructive"
                          className="flex-1 h-11 rounded-xl shadow-lg shadow-destructive/20"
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
                          className="flex-1 h-11 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 font-bold"
                        >
                          <Check className="w-4 h-4 mr-2" />
                          Accepter
                        </Button>
                        <Button
                          onClick={() => handleReject(booking.id)}
                          disabled={updateStatus.isPending}
                          variant="outline"
                          className="flex-1 h-11 rounded-xl hover:bg-destructive/5 hover:text-destructive hover:border-destructive/20 transition-all"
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
          <div className="grid grid-cols-1 2xl:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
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