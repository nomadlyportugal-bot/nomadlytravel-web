import { StatCard } from "./DashboardStats";
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import { Car, Calendar, TrendingUp } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Campervan } from "@/hooks/useCampervans";
import { BookingWithDetails } from "@/hooks/useOwnerBookings";

interface OwnerSectionProps {
  campervans: Campervan[];
  ownerBookings: BookingWithDetails[];
}

export const OwnerSection = ({ campervans, ownerBookings }: OwnerSectionProps) => {
  const pendingBookings = ownerBookings.filter(b => b.status === 'pending').length;
  const activeBookings = ownerBookings.filter(b => b.status === 'in_progress').length;
  const totalRevenue = ownerBookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + (b.total_price || 0), 0);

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

      {/* Content Tabs */}
      <Tabs defaultValue="campervans" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="campervans">
            <Car className="mr-2 h-4 w-4" />
            Mes Véhicules
          </TabsTrigger>
          <TabsTrigger value="bookings">
            <Calendar className="mr-2 h-4 w-4" />
            Réservations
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
      </Tabs>
    </div>
  );
};
