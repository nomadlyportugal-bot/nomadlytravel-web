import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { useOwnerBookings } from "@/hooks/useOwnerBookings";
import { Loader2, TrendingUp, Calendar, DollarSign, Car } from "lucide-react";
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import SEOHead from "@/components/SEOHead";

const OwnerDashboard = () => {
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string | undefined>();
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  const { data: campervans, isLoading: campervansLoading } = useOwnerCampervans(userId);
  const { stats, pendingBookings, activeBookings, isLoading: bookingsLoading } = useOwnerBookings(userId);

  useEffect(() => {
    const checkOwnerStatus = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/auth");
        return;
      }

      setUserId(user.id);

      // Vérifier si l'utilisateur a le rôle "owner"
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);

      const hasOwnerRole = roles?.some(r => r.role === "owner");
      setIsOwner(hasOwnerRole || false);
      setLoading(false);
    };

    checkOwnerStatus();
  }, [navigate]);

  if (loading || campervansLoading || bookingsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="container mx-auto px-4 py-12">
          <Card>
            <CardHeader>
              <CardTitle>Accès refusé</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Vous devez être propriétaire d'au moins un camping-car pour accéder à cette page.
              </p>
              <p className="text-sm text-muted-foreground">
                Ajoutez votre premier camping-car pour devenir propriétaire automatiquement.
              </p>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead 
        title="Dashboard Propriétaire - Nomadly"
        description="Gérez vos camping-cars et réservations"
      />
      <Navbar />
      <div className="container mx-auto px-4 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))] pb-8">
        <h1 className="text-4xl font-bold mb-8">Dashboard Propriétaire</h1>

        {/* Statistiques globales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Camping-cars</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{campervans?.length || 0}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En attente</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Actives</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeCount}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalRevenue.toFixed(2)}€</div>
            </CardContent>
          </Card>
        </div>

        {/* Onglets de gestion */}
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList>
            <TabsTrigger value="bookings">Réservations</TabsTrigger>
            <TabsTrigger value="campervans">Mes camping-cars</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-4">
            <BookingRequests 
              pendingBookings={pendingBookings}
              activeBookings={activeBookings}
            />
          </TabsContent>

          <TabsContent value="campervans">
            <CampervanManagement campervans={campervans || []} />
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
};

export default OwnerDashboard;