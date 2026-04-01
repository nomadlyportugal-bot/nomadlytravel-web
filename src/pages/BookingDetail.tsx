import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BookingTimeline } from "@/components/owner/BookingTimeline";
import { ContractViewer } from "@/components/owner/ContractViewer";
import { RenterContractSignature } from "@/components/owner/RenterContractSignature";
import { useRentalContracts } from "@/hooks/useRentalContracts";
import { useCheckIns } from "@/hooks/useCheckIns";
import { useCheckOuts } from "@/hooks/useCheckOuts";
import { useCancelBooking } from "@/hooks/useCancelBooking";
import { useAuth } from "@/hooks/useAuth";
import {
  Calendar,
  MapPin,
  Euro,
  ArrowLeft,
  FileText,
  ImageIcon,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { format, differenceInHours } from "date-fns";
import { fr } from "date-fns/locale";

import { DetailedReviewForm } from "@/components/reviews/DetailedReviewForm";

const BookingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const cancelBooking = useCancelBooking();
  const [showReviewForm, setShowReviewForm] = useState(false);

  const { data: booking, isLoading } = useQuery({
    queryKey: ["booking", id],
    queryFn: async () => {
      if (!id) throw new Error("ID manquant");

      const { data, error } = await supabase
        .from("bookings")
        .select(`
          *,
          campervan:campervans(*)
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });

  const { data: evaluation, isLoading: evalLoading } = useQuery({
    queryKey: ["host-evaluation", id],
    queryFn: async () => {
      if (!id) return null;
      const { data, error } = await supabase
        .from("host_evaluations")
        .select("*")
        .eq("booking_id", id)
        .maybeSingle();
      if (error) return null;
      return data;
    },
    enabled: !!id,
  });

  const { data: contracts } = useRentalContracts(id);
  const { data: checkIns } = useCheckIns(id);
  const { data: checkOuts } = useCheckOuts(id);

  const { data: bookingOptions } = useQuery({
    queryKey: ["booking-options", id],
    queryFn: async () => {
      if (!id) return [];
      const { data, error } = await supabase
        .from("booking_options")
        .select(`
          *,
          feature:campervan_features(*)
        `)
        .eq("booking_id", id);
      if (error) throw error;
      return data || [];
    },
    enabled: !!id,
  });

  const contract = contracts?.[0];
  const checkIn = checkIns?.[0];
  const checkOut = checkOuts?.[0];

  const canCancel = booking && user &&
    booking.user_id === user.id &&
    (booking.status === "pending" || booking.status === "confirmed") &&
    differenceInHours(new Date(booking.start_date), new Date()) > 48;

  const hoursUntilStart = booking
    ? differenceInHours(new Date(booking.start_date), new Date())
    : 0;

  const handleCancelBooking = () => {
    if (id) {
      cancelBooking.mutate(id);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
      pending: { variant: "outline", label: "En attente" },
      confirmed: { variant: "default", label: "Confirmée" },
      completed: { variant: "secondary", label: "Terminée" },
      cancelled: { variant: "destructive", label: "Annulée" },
    };

    const config = variants[status] || variants.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <div className="container mx-auto px-4 py-12">
            <Skeleton className="h-12 w-64 mb-8" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <Skeleton className="h-96 w-full" />
              </div>
              <div>
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
          <div className="container mx-auto px-4 py-12 text-center">
            <h1 className="mb-4">Réservation non trouvée</h1>
            <Button onClick={() => navigate("/bookings")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à mes réservations
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const startDate = new Date(booking.start_date);
  const endDate = new Date(booking.end_date);
  const days = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <Button
              variant="ghost"
              size="sm"
              className="mb-6"
              onClick={() => navigate("/bookings")}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour à mes réservations
            </Button>

            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="mb-2">Détails de la réservation</h1>
                <p className="text-muted-foreground">
                  Référence: {booking.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              {getStatusBadge(booking.status)}
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-6">
                {/* Campervan Info */}
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Camping-car</h2>
                  <div className="flex gap-6">
                    <img
                      src={booking.campervan?.main_photo_url || "/placeholder.svg"}
                      alt={booking.campervan?.name}
                      className="w-48 h-32 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-1">
                        {booking.campervan?.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {booking.campervan?.brand} {booking.campervan?.model} • {booking.campervan?.year}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>
                          {booking.campervan?.location_city},{" "}
                          {booking.campervan?.location_country}
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={() => navigate(`/campervans/${booking.campervan_id}`)}
                      >
                        Voir le véhicule
                      </Button>
                    </div>
                  </div>
                </Card>

                {/* Booking Details */}
                <Card className="p-6">
                  <h2 className="text-xl font-bold mb-4">Détails de la location</h2>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">Dates de location</p>
                        <p className="text-sm text-muted-foreground">
                          Du {format(startDate, "dd MMMM yyyy", { locale: fr })} au{" "}
                          {format(endDate, "dd MMMM yyyy", { locale: fr })} ({days} jours)
                        </p>
                      </div>
                    </div>

                    {/* Options sélectionnées */}
                    {bookingOptions && bookingOptions.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="font-medium mb-3">Options sélectionnées</p>
                          <div className="space-y-2">
                            {bookingOptions.map((option: any) => (
                              <div key={option.id} className="flex items-center justify-between text-sm">
                                <div>
                                  <p className="font-medium">{option.feature.feature_name}</p>
                                  {option.feature.feature_value && (
                                    <p className="text-muted-foreground text-xs">
                                      {option.feature.feature_value}
                                    </p>
                                  )}
                                </div>
                                <Badge variant="secondary">
                                  {option.price_per_day}€/jour
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {booking.notes && (
                      <>
                        <Separator />
                        <div>
                          <p className="font-medium mb-2">Notes</p>
                          <p className="text-sm text-muted-foreground">{booking.notes}</p>
                        </div>
                      </>
                    )}
                  </div>
                </Card>

                {/* Timeline */}
                <BookingTimeline
                  status={booking.status}
                  createdAt={booking.created_at}
                  contractGenerated={!!contract}
                  contractSignedOwner={contract?.owner_signed_at}
                  contractSignedRenter={contract?.renter_signed_at}
                  checkInDate={checkIn?.check_in_date}
                  checkOutDate={checkOut?.check_out_date}
                />

                {/* Contract - Affiché AVANT la signature */}
                {contract && (
                  <ContractViewer
                    contract={contract}
                    onDownload={() => {
                      if (contract.contract_pdf_url) {
                        const link = document.createElement('a');
                        link.href = contract.contract_pdf_url;
                        link.download = `contrat_${contract.booking_id}.pdf`;
                        link.target = '_blank';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }
                    }}
                  />
                )}

                {/* Signature du contrat - Après lecture du contrat */}
                {contract && (
                  <RenterContractSignature
                    contract={contract}
                    bookingId={booking.id}
                  />
                )}

                {/* Check-in Details */}
                {checkIn && (
                  <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Check-in
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">
                          {format(new Date(checkIn.check_in_date), "d MMMM yyyy à HH:mm", { locale: fr })}
                        </p>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Kilométrage départ</p>
                          <p className="font-medium">{checkIn.mileage_start} km</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Niveau carburant</p>
                          <p className="font-medium">{checkIn.fuel_level_start}%</p>
                        </div>
                      </div>
                      {checkIn.photos_urls && checkIn.photos_urls.length > 0 && (
                        <>
                          <Separator />
                          <div>
                            <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                              <ImageIcon className="h-4 w-4" />
                              Photos du véhicule
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              {checkIn.photos_urls.map((url: string, i: number) => (
                                <img
                                  key={i}
                                  src={url}
                                  alt={`Check-in ${i + 1}`}
                                  className="w-full aspect-square object-cover rounded border"
                                  onClick={() => window.open(url, '_blank')}
                                />
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </Card>
                )}

                {/* Check-out Details */}
                {checkOut && (
                  <Card className="p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <FileText className="h-5 w-5" />
                      Check-out
                    </h2>
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Date</p>
                        <p className="font-medium">
                          {format(new Date(checkOut.check_out_date), "d MMMM yyyy à HH:mm", { locale: fr })}
                        </p>
                      </div>
                      <Separator />
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Kilométrage retour</p>
                          <p className="font-medium">{checkOut.mileage_end} km</p>
                          {checkIn && (
                            <p className="text-xs text-green-600">
                              +{checkOut.mileage_end - checkIn.mileage_start} km
                            </p>
                          )}
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Niveau carburant</p>
                          <p className="font-medium">{checkOut.fuel_level_end}%</p>
                        </div>
                      </div>
                      {checkOut.damage_reported && (
                        <>
                          <Separator />
                          <div className="bg-destructive/10 border border-destructive/20 rounded p-3">
                            <p className="text-sm font-medium text-destructive mb-1">Dommages signalés</p>
                            <p className="text-sm">{checkOut.damage_description}</p>
                          </div>
                        </>
                      )}
                      {checkOut.photos_urls && checkOut.photos_urls.length > 0 && (
                        <>
                          <Separator />
                          <div>
                            <p className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                              <ImageIcon className="h-4 w-4" />
                              Photos du véhicule
                            </p>
                            <div className="grid grid-cols-3 gap-2">
                              {checkOut.photos_urls.map((url: string, i: number) => (
                                <img
                                  key={i}
                                  src={url}
                                  alt={`Check-out ${i + 1}`}
                                  className="w-full aspect-square object-cover rounded border"
                                  onClick={() => window.open(url, '_blank')}
                                />
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </Card>
                )}

                {booking.status === "completed" && (
                  <Card className="p-8 border-none shadow-xl bg-gradient-to-br from-slate-50 to-white overflow-hidden relative">
                    <div className="relative z-10">
                      <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                        <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                        Certification Hôte Élite
                      </h2>
                      <p className="text-muted-foreground mb-6 text-sm leading-relaxed max-w-md">
                        Votre voyage est terminé ! Aidez-nous à certifier cet hôte en partageant votre expérience détaillée.
                        Vos notes sont essentielles pour la confiance sur Nomadly.
                      </p>

                      {evaluation ? (
                        <div className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 animate-in fade-in slide-in-from-bottom-2">
                          <CheckCircle2 className="h-5 w-5" />
                          <span className="font-bold text-sm">Évaluation Élite déjà soumise. Merci !</span>
                        </div>
                      ) : (
                        <>
                          {!showReviewForm ? (
                            <Button
                              size="lg"
                              onClick={() => setShowReviewForm(true)}
                              className="w-full h-14 rounded-2xl font-bold bg-slate-900 hover:bg-black shadow-lg shadow-slate-200 transition-all hover:scale-[1.02]"
                            >
                              Évaluer mon voyage
                            </Button>
                          ) : (
                            <div className="animate-in fade-in zoom-in-95 duration-300">
                              <DetailedReviewForm
                                bookingId={booking.id}
                                campervanId={booking.campervan_id}
                                hostId={booking.campervan?.owner_id || ""}
                                onSuccess={() => setShowReviewForm(false)}
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </Card>
                )}
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <Card className="p-6 sticky top-24">
                  <h3 className="text-lg font-bold mb-4">Récapitulatif</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        {days} jours × {booking.campervan?.price_per_day}€
                      </span>
                      <span className="font-medium">
                        {days * (booking.campervan?.price_per_day || 0)}€
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-lg">
                      <span>Total</span>
                      <span className="text-primary">{booking.total_price}€</span>
                    </div>
                  </div>

                  <Separator className="my-6" />

                  <div className="space-y-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Créée le</p>
                      <p className="font-medium">
                        {format(new Date(booking.created_at), "dd MMMM yyyy à HH:mm", {
                          locale: fr,
                        })}
                      </p>
                    </div>
                    {booking.updated_at !== booking.created_at && (
                      <div>
                        <p className="text-muted-foreground mb-1">Mise à jour le</p>
                        <p className="font-medium">
                          {format(new Date(booking.updated_at), "dd MMMM yyyy à HH:mm", {
                            locale: fr,
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Bouton d'annulation */}
                  {canCancel && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full mt-6">
                          <XCircle className="mr-2 h-4 w-4" />
                          Annuler la réservation
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Confirmer l'annulation ?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Cette action est irréversible.
                            {hoursUntilStart > 48
                              ? " Vous serez remboursé intégralement selon notre politique d'annulation."
                              : " Des frais d'annulation peuvent s'appliquer."}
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
                  )}
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default BookingDetail;
