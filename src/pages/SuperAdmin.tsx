import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileCheck, Car, Users, TrendingUp, Loader2, Shield } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AdminDocumentValidation } from "@/components/admin/AdminDocumentValidation";

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isAdminByEmail = user?.email === 'salomon.franck.84@gmail.com';
  const isAdmin = userRole?.isAdmin || isAdminByEmail || false;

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
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">Super Admin</h1>
            </div>
            <p className="text-muted-foreground">
              Interface de gestion et modération de la plateforme
            </p>
          </div>

          <Alert className="mb-6">
            <Shield className="h-4 w-4" />
            <AlertTitle>Accès administrateur</AlertTitle>
            <AlertDescription>
              Vous avez accès aux fonctionnalités avancées de modération et de gestion.
            </AlertDescription>
          </Alert>

          <Tabs defaultValue="documents" className="space-y-6">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="documents">
                <FileCheck className="mr-2 h-4 w-4" />
                Documents
              </TabsTrigger>
              <TabsTrigger value="campervans">
                <Car className="mr-2 h-4 w-4" />
                Camping-cars
              </TabsTrigger>
              <TabsTrigger value="users">
                <Users className="mr-2 h-4 w-4" />
                Utilisateurs
              </TabsTrigger>
              <TabsTrigger value="stats">
                <TrendingUp className="mr-2 h-4 w-4" />
                Statistiques
              </TabsTrigger>
            </TabsList>

            <TabsContent value="documents">
              <Card>
                <CardHeader>
                  <CardTitle>Validation des documents</CardTitle>
                  <CardDescription>
                    Vérifiez et approuvez les documents des propriétaires
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <AdminDocumentValidation />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="campervans">
              <Card>
                <CardHeader>
                  <CardTitle>Modération des camping-cars</CardTitle>
                  <CardDescription>
                    Gérez les camping-cars publiés sur la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Interface de modération à implémenter...
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>Gestion des utilisateurs</CardTitle>
                  <CardDescription>
                    Gérez les rôles et permissions des utilisateurs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Interface de gestion des utilisateurs à implémenter...
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="stats">
              <Card>
                <CardHeader>
                  <CardTitle>Statistiques globales</CardTitle>
                  <CardDescription>
                    Visualisez les performances de la plateforme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Statistiques détaillées à implémenter...
                  </p>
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
