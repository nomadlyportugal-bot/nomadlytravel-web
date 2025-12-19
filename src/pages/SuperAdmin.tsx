import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCheck, Car, Users, TrendingUp, Loader2, Shield, DollarSign, Star, Calendar, BookOpen } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AdminDocumentValidation } from "@/components/admin/AdminDocumentValidation";
import { AdminCampervanModeration } from "@/components/admin/AdminCampervanModeration";
import { AdminUserManagement } from "@/components/admin/AdminUserManagement";
import { UserAnalyticsDashboard } from "@/components/admin/UserAnalyticsDashboard";
import { AdminCommunityModeration } from "@/components/admin/AdminCommunityModeration";
import { AdminGuidesManagement } from "@/components/admin/AdminGuidesManagement";
import { Badge } from "@/components/ui/badge";

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isAdminByEmail = user?.email === 'salomon.franck.84@gmail.com';
  const isAdmin = userRole?.isAdmin || isAdminByEmail || false;
  const { data: stats } = usePlatformStats();

  useEffect(() => {
    console.log('SuperAdmin - État:', { 
      user: !!user, 
      userEmail: user?.email,
      roleLoading, 
      isAdmin,
      isAdminByEmail,
      userRole 
    });

    // Ne rien faire si on est encore en train de charger
    if (roleLoading || !user) {
      return;
    }

    // À ce stade, on a fini de charger, on peut vérifier
    if (!isAdmin) {
      console.log('SuperAdmin - Redirection: utilisateur pas admin');
      navigate("/");
    }
  }, [user, isAdmin, roleLoading, isAdminByEmail, userRole, navigate]);

  if (!user || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      <SEOHead 
        title="Super Admin - Nomadly"
        description="Interface d'administration Nomadly"
      />
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8 pt-24">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold">Super Admin</h1>
                  <p className="text-muted-foreground">
                    Interface de gestion et modération
                  </p>
                </div>
              </div>
              <Badge variant="secondary" className="text-sm">
                Administrateur
              </Badge>
            </div>
          </div>

          {/* Statistiques rapides */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Camping-cars
                </CardTitle>
                <Car className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_campervans || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total sur la plateforme
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Réservations
                </CardTitle>
                <Calendar className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.total_bookings || 0}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Réservations totales
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Revenus
                </CardTitle>
                <DollarSign className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.total_revenue_paid?.toFixed(0) || 0}€
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Revenus totaux
                </p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Note moyenne
                </CardTitle>
                <Star className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.average_owner_rating?.toFixed(1) || 0}/5
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Satisfaction propriétaires
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="documents" className="space-y-6">
            <TabsList className="grid grid-cols-7 w-full bg-muted/50">
              <TabsTrigger value="documents" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <FileCheck className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Documents</span>
              </TabsTrigger>
              <TabsTrigger value="campervans" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Car className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Camping-cars</span>
              </TabsTrigger>
              <TabsTrigger value="users" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Users className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Utilisateurs</span>
              </TabsTrigger>
              <TabsTrigger value="community" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Users className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Communauté</span>
              </TabsTrigger>
              <TabsTrigger value="guides" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <BookOpen className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Guides</span>
              </TabsTrigger>
              <TabsTrigger value="analytics" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <TrendingUp className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Analytics</span>
              </TabsTrigger>
              <TabsTrigger value="stats" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <TrendingUp className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">Statistiques</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documents" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <FileCheck className="h-5 w-5 text-primary" />
                        Validation des documents
                      </CardTitle>
                      <CardDescription className="mt-2">
                        Vérifiez et approuvez les documents des propriétaires
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <AdminDocumentValidation />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="campervans" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Car className="h-5 w-5 text-primary" />
                    Modération des camping-cars
                  </CardTitle>
                  <CardDescription>
                    Gérez et modérez les camping-cars publiés sur la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Alert>
                      <TrendingUp className="h-4 w-4" />
                      <AlertTitle>Statistiques des camping-cars</AlertTitle>
                      <AlertDescription>
                        {stats?.total_campervans || 0} camping-cars actifs • 
                        Prix moyen: {stats?.average_price_per_day?.toFixed(0) || 0}€/jour
                      </AlertDescription>
                    </Alert>
                    <AdminCampervanModeration />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <AdminUserManagement />
            </TabsContent>

            <TabsContent value="community" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Modération de la communauté
                  </CardTitle>
                  <CardDescription>
                    Gérez et modérez les posts de la tribu
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AdminCommunityModeration />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="guides" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Gestion des guides
                  </CardTitle>
                  <CardDescription>
                    Créez, modifiez et publiez des guides pour les utilisateurs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AdminGuidesManagement />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Analytics utilisateurs
                  </CardTitle>
                  <CardDescription>
                    Analysez le comportement des utilisateurs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <UserAnalyticsDashboard />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stats" className="space-y-4">
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Statistiques globales
                  </CardTitle>
                  <CardDescription>
                    Visualisez les performances de la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Taux d'occupation</p>
                        <p className="text-3xl font-bold text-primary">
                          {stats?.average_occupancy_rate?.toFixed(1) || 0}%
                        </p>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-muted-foreground">Prix moyen/jour</p>
                        <p className="text-3xl font-bold text-primary">
                          {stats?.average_price_per_day?.toFixed(0) || 0}€
                        </p>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <h4 className="font-semibold mb-3">Aperçu global</h4>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Camping-cars actifs</span>
                          <span className="font-bold">{stats?.total_campervans || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Réservations complétées</span>
                          <span className="font-bold">{stats?.total_bookings || 0}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Revenus totaux</span>
                          <span className="font-bold">{stats?.total_revenue_paid?.toFixed(2) || 0}€</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                          <span className="text-sm text-muted-foreground">Note moyenne propriétaires</span>
                          <span className="font-bold">{stats?.average_owner_rating?.toFixed(1) || 0}/5 ⭐</span>
                        </div>
                      </div>
                    </div>
                  </div>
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

export default SuperAdmin;
