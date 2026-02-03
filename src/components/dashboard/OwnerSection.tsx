import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Car, Plus, Eye, Pencil, CalendarDays } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Campervan } from "@/hooks/useCampervans";
import { BookingWithDetails } from "@/hooks/useOwnerBookings";
import BookingRequests from "@/components/owner/BookingRequests";
import AvailabilityCalendar from "@/components/owner/AvailabilityCalendar";
import { OwnerSubscriptionCard } from "@/components/owner/OwnerSubscriptionCard";

interface OwnerSectionProps {
  campervans: Campervan[];
  ownerBookings: BookingWithDetails[];
}

export const OwnerSection = ({ campervans, ownerBookings }: OwnerSectionProps) => {
  const navigate = useNavigate();
  const [selectedCampervanId, setSelectedCampervanId] = useState<string>(
    campervans[0]?.id || ""
  );

  const pendingBookings = ownerBookings.filter(b => b.status === 'pending');
  const activeBookings = ownerBookings.filter(b => 
    b.status === 'confirmed' || b.status === 'in_progress'
  );

  const selectedCampervan = campervans.find(c => c.id === selectedCampervanId);

  // Si aucun véhicule, afficher un message d'invitation
  if (campervans.length === 0) {
    return (
      <div className="space-y-6">
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Car className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold mb-2">Aucun véhicule pour le moment</h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Ajoutez votre premier camping-car pour commencer à recevoir des réservations et gérer votre calendrier.
            </p>
            <Button size="lg" onClick={() => navigate("/add-campervan")}>
              <Plus className="mr-2 h-5 w-5" />
              Ajouter mon premier véhicule
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Statut de l'abonnement propriétaire */}
      <OwnerSubscriptionCard />

      {/* Statistiques simplifiées en ligne */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-3">
        <span className="font-medium text-foreground">{campervans.length} véhicule{campervans.length > 1 ? 's' : ''}</span>
        <span className="hidden sm:inline">•</span>
        <span>{pendingBookings.length} demande{pendingBookings.length > 1 ? 's' : ''} en attente</span>
        <span className="hidden sm:inline">•</span>
        <span>{activeBookings.length} réservation{activeBookings.length > 1 ? 's' : ''} en cours</span>
      </div>

      {/* Navigation simplifiée - 2 onglets seulement */}
      <Tabs defaultValue="vehicles" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 max-w-md h-12">
          <TabsTrigger value="vehicles" className="text-base">
            🚐 Mes véhicules
          </TabsTrigger>
          <TabsTrigger value="bookings" className="text-base">
            📅 Demandes
            {pendingBookings.length > 0 && (
              <span className="ml-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                {pendingBookings.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        
        {/* Onglet Véhicules - Vue unifiée */}
        <TabsContent value="vehicles" className="space-y-6">
          {/* Sélecteur de véhicule */}
          <Card>
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium text-muted-foreground mb-2 block">
                    Sélectionnez un véhicule
                  </label>
                  <Select
                    value={selectedCampervanId}
                    onValueChange={setSelectedCampervanId}
                  >
                    <SelectTrigger className="w-full text-base h-12">
                      <SelectValue placeholder="Choisir un véhicule..." />
                    </SelectTrigger>
                    <SelectContent>
                      {campervans.map((campervan) => (
                        <SelectItem key={campervan.id} value={campervan.id} className="py-3">
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{campervan.name}</span>
                            <span className="text-muted-foreground">
                              {campervan.brand} {campervan.model}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => navigate("/add-campervan")}
                  className="h-12 shrink-0"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un véhicule
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Carte du véhicule sélectionné */}
          {selectedCampervan && (
            <Card>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Photo */}
                  <div className="w-full sm:w-32 h-24 rounded-lg overflow-hidden bg-muted shrink-0">
                    {selectedCampervan.main_photo_url ? (
                      <img 
                        src={selectedCampervan.main_photo_url} 
                        alt={selectedCampervan.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Car className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  
                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold truncate">{selectedCampervan.name}</h3>
                    <p className="text-muted-foreground">
                      {selectedCampervan.brand} {selectedCampervan.model} • {selectedCampervan.year}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      📍 {selectedCampervan.location_city}{selectedCampervan.location_country && `, ${selectedCampervan.location_country}`}
                    </p>
                    <p className="text-primary font-semibold mt-2">
                      {selectedCampervan.price_per_day} €/jour
                    </p>
                  </div>
                  
                  {/* Actions */}
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/campervans/${selectedCampervan.id}`)}
                      className="flex-1 sm:flex-none"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Voir
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigate(`/edit-campervan/${selectedCampervan.id}`)}
                      className="flex-1 sm:flex-none"
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Modifier
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Calendrier et disponibilités - Intégré avec sync */}
          {selectedCampervan && (
            <AvailabilityCalendar
              campervanId={selectedCampervan.id}
              campervanName={selectedCampervan.name}
            />
          )}
        </TabsContent>
        
        {/* Onglet Demandes de réservation */}
        <TabsContent value="bookings" className="space-y-4">
          <BookingRequests 
            pendingBookings={pendingBookings}
            activeBookings={activeBookings}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};
