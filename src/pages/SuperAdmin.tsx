import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { usePlatformStats } from "@/hooks/usePlatformStats";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileCheck, Car, Users, TrendingUp, Loader2, Shield, DollarSign, Star, Calendar, BookOpen, MessageSquare, BarChart3, ChevronLeft, ChevronRight } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AdminDocumentValidation } from "@/components/admin/AdminDocumentValidation";
import { AdminCampervanModeration } from "@/components/admin/AdminCampervanModeration";
import { AdminUserManagement } from "@/components/admin/AdminUserManagement";
import { UserAnalyticsDashboard } from "@/components/admin/UserAnalyticsDashboard";
import { AdminCommunityModeration } from "@/components/admin/AdminCommunityModeration";
import { AdminGuidesManagement } from "@/components/admin/AdminGuidesManagement";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const menuItems = [
  { id: "documents", label: "Documents", icon: FileCheck, description: "Validation des documents propriétaires" },
  { id: "campervans", label: "Camping-cars", icon: Car, description: "Modération des véhicules" },
  { id: "users", label: "Utilisateurs", icon: Users, description: "Gestion des comptes" },
  { id: "community", label: "Communauté", icon: MessageSquare, description: "Modération des posts" },
  { id: "guides", label: "Guides", icon: BookOpen, description: "Gestion des articles" },
  { id: "analytics", label: "Analytics", icon: TrendingUp, description: "Comportement utilisateurs" },
  { id: "stats", label: "Statistiques", icon: BarChart3, description: "Performance plateforme" },
];

const SuperAdmin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isAdminByEmail = user?.email === 'salomon.franck.84@gmail.com';
  const isAdmin = userRole?.isAdmin || isAdminByEmail || false;
  const { data: stats } = usePlatformStats();

  const [activeSection, setActiveSection] = useState("documents");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (roleLoading || !user) return;
    if (!isAdmin) {
      navigate("/");
    }
  }, [user, isAdmin, roleLoading, navigate]);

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

  const renderContent = () => {
    switch (activeSection) {
      case "documents":
        return <AdminDocumentValidation />;
      case "campervans":
        return (
          <div className="space-y-4">
            <Alert>
              <TrendingUp className="h-4 w-4" />
              <AlertTitle>Statistiques</AlertTitle>
              <AlertDescription>
                {stats?.total_campervans || 0} camping-cars • Prix moyen: {stats?.average_price_per_day?.toFixed(0) || 0}€/jour
              </AlertDescription>
            </Alert>
            <AdminCampervanModeration />
          </div>
        );
      case "users":
        return <AdminUserManagement />;
      case "community":
        return <AdminCommunityModeration />;
      case "guides":
        return <AdminGuidesManagement />;
      case "analytics":
        return <UserAnalyticsDashboard />;
      case "stats":
        return (
          <div className="grid gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Taux d'occupation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.average_occupancy_rate?.toFixed(1) || 0}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Prix moyen/jour</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.average_price_per_day?.toFixed(0) || 0}€</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Réservations</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.total_bookings || 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Revenus totaux</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-primary">{stats?.total_revenue_paid?.toFixed(0) || 0}€</p>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Camping-cars actifs</span>
                <span className="font-bold text-lg">{stats?.total_campervans || 0}</span>
              </div>
              <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
                <span className="text-muted-foreground">Note moyenne propriétaires</span>
                <span className="font-bold text-lg">{stats?.average_owner_rating?.toFixed(1) || 0}/5 ⭐</span>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const currentMenuItem = menuItems.find(item => item.id === activeSection);

  return (
    <>
      <SEOHead 
        title="Super Admin - Nomadly"
        description="Interface d'administration Nomadly"
      />
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="flex-1 flex pt-16">
          {/* Sidebar */}
          <aside className={cn(
            "sticky top-16 h-[calc(100vh-4rem)] border-r bg-card transition-all duration-300 flex flex-col",
            sidebarCollapsed ? "w-16" : "w-64"
          )}>
            {/* Header */}
            <div className={cn(
              "p-4 border-b flex items-center gap-3",
              sidebarCollapsed && "justify-center"
            )}>
              <div className="p-2 bg-primary/10 rounded-lg shrink-0">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              {!sidebarCollapsed && (
                <div className="overflow-hidden">
                  <h2 className="font-bold text-sm truncate">Super Admin</h2>
                  <p className="text-xs text-muted-foreground truncate">Gestion & Modération</p>
                </div>
              )}
            </div>

            {/* Stats rapides */}
            {!sidebarCollapsed && (
              <div className="p-4 border-b space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Camping-cars</span>
                  <span className="font-semibold">{stats?.total_campervans || 0}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Revenus</span>
                  <span className="font-semibold">{stats?.total_revenue_paid?.toFixed(0) || 0}€</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Note moyenne</span>
                  <span className="font-semibold">{stats?.average_owner_rating?.toFixed(1) || 0}⭐</span>
                </div>
              </div>
            )}

            {/* Navigation */}
            <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
              {menuItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeSection === item.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-auto py-3",
                    sidebarCollapsed && "justify-center px-2"
                  )}
                  onClick={() => setActiveSection(item.id)}
                >
                  <div className="relative">
                    <item.icon className={cn("h-4 w-4 shrink-0", activeSection === item.id && "text-primary")} />
                    {item.id === "documents" && (stats?.pending_documents || 0) > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-amber-500 text-[10px] font-bold text-white flex items-center justify-center">
                        {stats?.pending_documents}
                      </span>
                    )}
                  </div>
                  {!sidebarCollapsed && (
                    <span className="truncate text-sm">{item.label}</span>
                  )}
                </Button>
              ))}
            </nav>

            {/* Toggle */}
            <div className="p-2 border-t">
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              >
                {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </Button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            <div className="p-6 max-w-7xl mx-auto">
              {/* Header section */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  {currentMenuItem && <currentMenuItem.icon className="h-6 w-6 text-primary" />}
                  <h1 className="text-2xl font-bold">{currentMenuItem?.label}</h1>
                </div>
                <p className="text-muted-foreground">{currentMenuItem?.description}</p>
              </div>

              {/* Content */}
              {renderContent()}
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default SuperAdmin;
