import { useState } from "react";
import { StatCard } from "./DashboardStats";
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import AvailabilityCalendar from "@/components/owner/AvailabilityCalendar";
import { CalendarSyncManager } from "@/components/owner/CalendarSyncManager";
import { Car, Calendar, TrendingUp, CalendarDays } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Campervan } from "@/hooks/useCampervans";
import { BookingWithDetails } from "@/hooks/useOwnerBookings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface OwnerSectionProps {
  campervans: Campervan[];
  ownerBookings: BookingWithDetails[];
}

export const OwnerSection = ({ campervans, ownerBookings }: OwnerSectionProps) => {
  const [selectedCampervanId, setSelectedCampervanId] = useState<string>(
    campervans[0]?.id || ""
  );

  const pendingBookings = ownerBookings.filter(b => b.status === 'pending').length;
  const activeBookings = ownerBookings.filter(b => b.status === 'in_progress').length;
  const totalRevenue = ownerBookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + (b.total_price || 0), 0);

  const selectedCampervan = campervans.find(c => c.id === selectedCampervanId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Tableau de bord propriétaire</h2>
        <p className="text-muted-foreground">Gérez vos camping-cars et réservations</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          icon={Car}
          label="Camping-cars"
          value={campervans.length}
          description="Véhicules actifs"
        />
        <StatCard
          icon={Calendar}
          label="Réservations en attente"
          value={pendingBookings}
          description={`${activeBookings} en cours`}
        />
        <StatCard
          icon={TrendingUp}
          label="Revenus totaux"
          value={`${totalRevenue.toFixed(0)} €`}
          description="Locations complétées"
        />
      </div>

      {/* Content Tabs - Simplifié avec emojis */}
      <Tabs defaultValue="campervans" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 max-w-lg h-12">
          <TabsTrigger value="campervans" className="text-sm">
            🚐 Véhicules
          </TabsTrigger>
          <TabsTrigger value="bookings" className="text-sm">
            📅 Réservations
          </TabsTrigger>
          <TabsTrigger value="availability" className="text-sm">
            ✅ Dispos
          </TabsTrigger>
          <TabsTrigger value="sync" className="text-sm">
            🔄 Sync
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="campervans" className="space-y-4">
          <CampervanManagement campervans={campervans} />
        </TabsContent>
        
        <TabsContent value="bookings" className="space-y-4">
          <BookingRequests 
            pendingBookings={ownerBookings.filter(b => b.status === 'pending')}
            activeBookings={ownerBookings.filter(b => 
              b.status === 'confirmed' || 
              b.status === 'in_progress'
            )}
          />
        </TabsContent>

        <TabsContent value="availability" className="space-y-4">
          {campervans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarDays className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Ajoutez un camping-car pour gérer ses disponibilités</p>
            </div>
          ) : (
            <div className="space-y-4">
              <Select
                value={selectedCampervanId}
                onValueChange={setSelectedCampervanId}
              >
                <SelectTrigger className="w-full md:w-[300px]">
                  <SelectValue placeholder="Sélectionner un véhicule" />
                </SelectTrigger>
                <SelectContent>
                  {campervans.map((campervan) => (
                    <SelectItem key={campervan.id} value={campervan.id}>
                      {campervan.name} - {campervan.brand} {campervan.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedCampervan && (
                <AvailabilityCalendar
                  campervanId={selectedCampervan.id}
                  campervanName={selectedCampervan.name}
                />
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="sync" className="space-y-4">
          {campervans.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarDays className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>Ajoutez un camping-car pour synchroniser ses calendriers</p>
            </div>
          ) : (
            <div className="space-y-4">
              <Select
                value={selectedCampervanId}
                onValueChange={setSelectedCampervanId}
              >
                <SelectTrigger className="w-full md:w-[300px]">
                  <SelectValue placeholder="Sélectionner un véhicule" />
                </SelectTrigger>
                <SelectContent>
                  {campervans.map((campervan) => (
                    <SelectItem key={campervan.id} value={campervan.id}>
                      {campervan.name} - {campervan.brand} {campervan.model}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedCampervan && (
                <CalendarSyncManager
                  campervanId={selectedCampervan.id}
                  campervanName={selectedCampervan.name}
                />
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
