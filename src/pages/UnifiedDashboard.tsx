import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Loader2, Car, Calendar, User, Plus, CalendarDays, MessageSquare } from "lucide-react";
import { useBookings } from "@/hooks/useBookings";
import { useOwnerBookings } from "@/hooks/useOwnerBookings";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { useProfile } from "@/hooks/useProfile";
import { TravelerSection } from "@/components/dashboard/TravelerSection";
import { MeSection } from "@/components/dashboard/MeSection";
import { useSyncLanguageWithProfile } from "@/hooks/useLanguageDetection";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";

// Import des composants owner
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import AvailabilityCalendar from "@/components/owner/AvailabilityCalendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

type MenuSection = 
  | "voyages" 
  | "vehicules" 
  | "demandes" 
  | "calendrier" 
  | "profil";

const UnifiedDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  
  const { bookings = [] } = useBookings(user?.id);
  const { bookings: ownerBookings = [] } = useOwnerBookings(user?.id);
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const { profile } = useProfile(user?.id);
  
  const [activeSection, setActiveSection] = useState<MenuSection>(isOwner ? "vehicules" : "voyages");
  const [selectedCampervanId, setSelectedCampervanId] = useState<string>("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Sync language with user profile preference
  useSyncLanguageWithProfile(profile?.preferred_language);

  // Set default campervan when data loads
  useEffect(() => {
    if (campervans.length > 0 && !selectedCampervanId) {
      setSelectedCampervanId(campervans[0].id);
    }
  }, [campervans, selectedCampervanId]);

  // Set default section based on role
  useEffect(() => {
    if (!roleLoading && isOwner && activeSection === "voyages") {
      setActiveSection("vehicules");
    }
  }, [isOwner, roleLoading]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const pendingBookings = ownerBookings.filter(b => b.status === 'pending');
  const activeBookingsCount = ownerBookings.filter(b => 
    b.status === 'confirmed' || b.status === 'in_progress'
  ).length;
  const selectedCampervan = campervans.find(c => c.id === selectedCampervanId);

  // Menu items configuration
  const menuItems = [
    ...(isOwner ? [] : [{ 
      id: "voyages" as MenuSection, 
      label: "Mes voyages", 
      icon: Car,
      badge: bookings.length > 0 ? bookings.length : undefined
    }]),
    ...(isOwner ? [
      { 
        id: "vehicules" as MenuSection, 
        label: "Mes véhicules", 
        icon: Car,
        badge: campervans.length > 0 ? campervans.length : undefined
      },
      { 
        id: "demandes" as MenuSection, 
        label: "Demandes", 
        icon: MessageSquare,
        badge: pendingBookings.length > 0 ? pendingBookings.length : undefined,
        badgeVariant: "destructive" as const
      },
      { 
        id: "calendrier" as MenuSection, 
        label: "Calendrier", 
        icon: CalendarDays
      },
    ] : []),
    { 
      id: "profil" as MenuSection, 
      label: "Mon profil", 
      icon: User
    },
  ];

  const handleMenuClick = (section: MenuSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const SidebarContent = () => (
    <nav className="space-y-1">
      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => handleMenuClick(item.id)}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors",
            activeSection === item.id
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-foreground"
          )}
        >
          <item.icon className="h-5 w-5 shrink-0" />
          <span className="font-medium">{item.label}</span>
          {item.badge && (
            <Badge 
              variant={item.badgeVariant || "secondary"} 
              className="ml-auto"
            >
              {item.badge}
            </Badge>
          )}
        </button>
      ))}
      
      {isOwner && (
        <Button 
          variant="outline" 
          className="w-full mt-4"
          onClick={() => navigate("/add-campervan")}
        >
          <Plus className="mr-2 h-4 w-4" />
          Ajouter un véhicule
        </Button>
      )}
    </nav>
  );

  const renderContent = () => {
    switch (activeSection) {
      case "voyages":
        return <TravelerSection bookings={bookings} />;
      
      case "vehicules":
        return <CampervanManagement campervans={campervans} />;
      
      case "demandes":
        return (
          <BookingRequests 
            pendingBookings={pendingBookings}
            activeBookings={ownerBookings.filter(b => 
              b.status === 'confirmed' || b.status === 'in_progress'
            )}
          />
        );
      
      case "calendrier":
        if (campervans.length === 0) {
          return (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <CalendarDays className="h-16 w-16 text-muted-foreground/50 mb-4" />
                <h3 className="text-xl font-semibold mb-2">Aucun véhicule</h3>
                <p className="text-muted-foreground mb-6">
                  Ajoutez un véhicule pour gérer son calendrier
                </p>
                <Button onClick={() => navigate("/add-campervan")}>
                  <Plus className="mr-2 h-4 w-4" />
                  Ajouter un véhicule
                </Button>
              </CardContent>
            </Card>
          );
        }
        return (
          <div className="space-y-4">
            {/* Sélecteur de véhicule */}
            <Card>
              <CardContent className="p-4">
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
              </CardContent>
            </Card>
            
            {selectedCampervan && (
              <AvailabilityCalendar
                campervanId={selectedCampervan.id}
                campervanName={selectedCampervan.name}
              />
            )}
          </div>
        );
      
      case "profil":
        return <MeSection />;
      
      default:
        return null;
    }
  };

  const getPageTitle = () => {
    const item = menuItems.find(m => m.id === activeSection);
    return item?.label || "Mon espace";
  };

  return (
    <>
      <SEOHead 
        title="Mon Espace - Nomadly"
        description="Gérez vos réservations, camping-cars et profil"
      />
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <main className="flex-1 pt-16">
          <div className="flex min-h-[calc(100vh-4rem)]">
            {/* Sidebar Desktop */}
            <aside className="hidden md:flex flex-col w-64 border-r bg-card p-4 shrink-0">
              <div className="mb-6">
                <h2 className="text-lg font-semibold">Mon espace</h2>
                {isOwner && (
                  <p className="text-sm text-muted-foreground">
                    {campervans.length} véhicule{campervans.length > 1 ? 's' : ''} • {activeBookingsCount} réservation{activeBookingsCount > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <SidebarContent />
            </aside>

            {/* Mobile Header with Menu */}
            <div className="md:hidden fixed top-16 left-0 right-0 z-40 bg-background border-b px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <Menu className="h-5 w-5" />
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-72 p-4">
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold">Mon espace</h2>
                      {isOwner && (
                        <p className="text-sm text-muted-foreground">
                          {campervans.length} véhicule{campervans.length > 1 ? 's' : ''}
                        </p>
                      )}
                    </div>
                    <SidebarContent />
                  </SheetContent>
                </Sheet>
                <h1 className="font-semibold">{getPageTitle()}</h1>
              </div>
              {isOwner && pendingBookings.length > 0 && activeSection !== "demandes" && (
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => setActiveSection("demandes")}
                  className="text-destructive"
                >
                  <Badge variant="destructive" className="mr-2">{pendingBookings.length}</Badge>
                  Demandes
                </Button>
              )}
            </div>

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-8 mt-14 md:mt-0 overflow-auto">
              {/* Desktop Title */}
              <div className="hidden md:block mb-6">
                <h1 className="text-2xl font-bold">{getPageTitle()}</h1>
              </div>
              
              {renderContent()}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default UnifiedDashboard;
