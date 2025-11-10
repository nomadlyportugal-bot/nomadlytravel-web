import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, User, Settings, TrendingUp, Car, Shield, Loader2 } from "lucide-react";
import { useBookings } from "@/hooks/useBookings";
import { useOwnerBookings } from "@/hooks/useOwnerBookings";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import { OwnerVerificationTab } from "@/components/owner/OwnerVerificationTab";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const UnifiedDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || (isOwner ? 'owner-overview' : 'traveler-overview');
  
  const { bookings = [] } = useBookings(user?.id);
  const { bookings: ownerBookings = [] } = useOwnerBookings(user?.id);
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const { profile, updateProfile, isUpdating } = useProfile(user?.id);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    bio: "",
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData({
        first_name: profile.first_name || "",
        last_name: profile.last_name || "",
        phone: profile.phone || "",
        bio: profile.bio || "",
      });
    }
  }, [profile]);

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
  };

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pendingBookings = ownerBookings.filter(b => b.status === 'pending').length;
  const activeBookings = ownerBookings.filter(b => b.status === 'in_progress').length;
  const totalRevenue = ownerBookings
    .filter(b => b.status === 'completed')
    .reduce((sum, b) => sum + (b.total_price || 0), 0);

  return (
    <>
      <SEOHead 
        title="Mon Espace - Nomadly"
        description="Gérez vos réservations, camping-cars et profil"
      />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">
              {isOwner ? "Mon Espace Propriétaire" : "Mon Compte"}
            </h1>
            <p className="text-muted-foreground">
              Bienvenue, {profile?.first_name || "voyageur"} !
            </p>
          </div>

          <Tabs defaultValue={initialTab} className="space-y-6">
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 w-full">
              <TabsTrigger value="traveler-overview">
                <Calendar className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Mes Voyages</span>
              </TabsTrigger>
              
              {isOwner && (
                <>
                  <TabsTrigger value="owner-overview">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Statistiques</span>
                  </TabsTrigger>
                  <TabsTrigger value="my-campervans">
                    <Car className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Mes Camping-cars</span>
                  </TabsTrigger>
                  <TabsTrigger value="owner-bookings">
                    <Calendar className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Réservations</span>
                  </TabsTrigger>
                  <TabsTrigger value="verification">
                    <Shield className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">Vérification</span>
                  </TabsTrigger>
                </>
              )}
              
              <TabsTrigger value="profile">
                <User className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Mon Profil</span>
              </TabsTrigger>
              
              <TabsTrigger value="settings">
                <Settings className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Paramètres</span>
              </TabsTrigger>
            </TabsList>

            {/* Onglet Voyageur */}
            <TabsContent value="traveler-overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Mes réservations</CardTitle>
                  <CardDescription>Gérez vos voyages en camping-car</CardDescription>
                </CardHeader>
                <CardContent>
                  {bookings.length === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Aucune réservation pour le moment</p>
                      <Button onClick={() => navigate("/campervans")} className="mt-4">
                        Découvrir les camping-cars
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {bookings.map(booking => (
                        <Card key={booking.id}>
                          <CardContent className="pt-6">
                            <p>Réservation du {new Date(booking.start_date).toLocaleDateString()} au {new Date(booking.end_date).toLocaleDateString()}</p>
                            <p className="text-sm text-muted-foreground">Statut: {booking.status}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Stats Propriétaire */}
            {isOwner && (
              <TabsContent value="owner-overview" className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Camping-cars</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{campervans.length}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Réservations en attente</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{pendingBookings}</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium">Revenus totaux</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{totalRevenue.toFixed(2)} €</div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            )}

            {/* Onglet Mes Camping-cars */}
            {isOwner && (
              <TabsContent value="my-campervans">
                <CampervanManagement campervans={campervans || []} />
              </TabsContent>
            )}

            {/* Onglet Réservations Propriétaire */}
            {isOwner && (
              <TabsContent value="owner-bookings">
                <BookingRequests 
                  pendingBookings={ownerBookings.filter(b => b.status === 'pending')}
                  activeBookings={ownerBookings.filter(b => b.status === 'in_progress')}
                />
              </TabsContent>
            )}

            {/* Onglet Vérification */}
            {isOwner && (
              <TabsContent value="verification">
                <OwnerVerificationTab userId={user.id} />
              </TabsContent>
            )}

            {/* Onglet Profil */}
            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle>Mon Profil</CardTitle>
                  <CardDescription>Gérez vos informations personnelles</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileUpdate} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first_name">Prénom</Label>
                        <Input
                          id="first_name"
                          value={formData.first_name}
                          onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="last_name">Nom</Label>
                        <Input
                          id="last_name"
                          value={formData.last_name}
                          onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        rows={4}
                      />
                    </div>
                    
                    <Button type="submit" disabled={isUpdating}>
                      {isUpdating ? "Enregistrement..." : "Enregistrer"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Onglet Paramètres */}
            <TabsContent value="settings">
              <Card>
                <CardHeader>
                  <CardTitle>Paramètres</CardTitle>
                  <CardDescription>Gérez vos préférences</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">Paramètres à venir...</p>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default UnifiedDashboard;
