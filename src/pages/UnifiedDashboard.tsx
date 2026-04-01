import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Loader2, Car, User, Plus, CalendarDays, MessageSquare, ChevronRight, Menu, LogOut } from "lucide-react";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

// Import des composants owner
import CampervanManagement from "@/components/owner/CampervanManagement";
import BookingRequests from "@/components/owner/BookingRequests";
import AvailabilityCalendar from "@/components/owner/AvailabilityCalendar";
import OwnerCalendarStats from "@/components/owner/OwnerCalendarStats";
import { PaymentSettings } from "@/components/owner/PaymentSettings";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Scan, Banknote } from "lucide-react";
import NomadlyScanner from "@/integrations/capacitor/NomadlyScanner";
import { Capacitor } from "@capacitor/core";
import { toast } from "sonner";

type MenuSection =
  | "voyages"
  | "vehicules"
  | "demandes"
  | "calendrier"
  | "paiements"
  | "profil"
  | "scanner";

interface MenuItem {
  id: MenuSection;
  label: string;
  icon: typeof Car;
  description: string;
  badge?: number;
  badgeVariant?: "destructive" | "secondary";
}

interface SidebarContentProps {
  profile: any;
  user: any;
  isOwner: boolean;
  menuItems: MenuItem[];
  activeSection: MenuSection;
  onMenuClick: (section: MenuSection) => void;
  onAddVehicle: () => void;
  onSignOut: () => void;
}

const SidebarContent = ({
  profile,
  user,
  isOwner,
  menuItems,
  activeSection,
  onMenuClick,
  onAddVehicle,
  onSignOut
}: SidebarContentProps) => (
  <div className="flex flex-col h-full">
    {/* User Info */}
    <div className="p-4 border-b border-border/50">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12 border-2 border-primary/20">
          <AvatarImage src={profile?.avatar_url || undefined} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {profile?.first_name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="font-semibold truncate">
            {profile?.first_name || 'Mon compte'}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {isOwner ? 'Propriétaire' : 'Voyageur'}
          </p>
        </div>
      </div>
    </div>

    {/* Navigation */}
    <nav className="flex-1 p-3 space-y-1">
      {menuItems.map((item) => (
        <button
          key={item.id}
          onClick={() => onMenuClick(item.id)}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all duration-200 group",
            activeSection === item.id
              ? "bg-primary text-primary-foreground shadow-md"
              : "hover:bg-muted/80"
          )}
        >
          <div className={cn(
            "flex items-center justify-center w-10 h-10 rounded-lg shrink-0 transition-colors",
            activeSection === item.id
              ? "bg-primary-foreground/20"
              : "bg-muted group-hover:bg-background"
          )}>
            <item.icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium">{item.label}</span>
              {item.badge && (
                <Badge
                  variant={item.badgeVariant || "secondary"}
                  className="h-5 min-w-5 flex items-center justify-center text-xs"
                >
                  {item.badge}
                </Badge>
              )}
            </div>
            <p className={cn(
              "text-xs truncate",
              activeSection === item.id
                ? "text-primary-foreground/70"
                : "text-muted-foreground"
            )}>
              {item.description}
            </p>
          </div>
          <ChevronRight className={cn(
            "h-4 w-4 shrink-0 transition-transform",
            activeSection === item.id ? "opacity-100" : "opacity-0 group-hover:opacity-50"
          )} />
        </button>
      ))}
    </nav>

    {/* Add Vehicle Button */}
    {isOwner && (
      <div className="p-4 border-t border-border/50">
        <Button
          className="w-full h-12 text-base"
          onClick={onAddVehicle}
        >
          <Plus className="mr-2 h-5 w-5" />
          Ajouter un véhicule
        </Button>
      </div>
    )}

    {/* Logout Button */}
    <div className={cn("p-4", !isOwner && "border-t border-border/50")}>
      <Button
        variant="ghost"
        className="w-full h-12 text-base text-muted-foreground hover:text-destructive hover:bg-destructive/10"
        onClick={onSignOut}
      >
        <LogOut className="mr-2 h-5 w-5" />
        Déconnexion
      </Button>
    </div>
  </div>
);

const UnifiedDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading, signOut } = useAuth();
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
  const menuItems: MenuItem[] = [
    ...(isOwner ? [] : [
      {
        id: "voyages" as MenuSection,
        label: "Mes voyages",
        icon: Car,
        description: `${bookings.length} réservation${bookings.length > 1 ? 's' : ''}`,
      }
    ]),
    ...(isOwner ? [
      {
        id: "vehicules" as MenuSection,
        label: "Mes véhicules",
        icon: Car,
        description: `${campervans.length} véhicule${campervans.length > 1 ? 's' : ''}`,
      },
      {
        id: "demandes" as MenuSection,
        label: "Demandes",
        icon: MessageSquare,
        description: pendingBookings.length > 0 ? `${pendingBookings.length} en attente` : "Aucune en attente",
        badge: pendingBookings.length > 0 ? pendingBookings.length : undefined,
        badgeVariant: "destructive" as const,
      },
      {
        id: "calendrier" as MenuSection,
        label: "Calendrier",
        icon: CalendarDays,
        description: "Gérer les disponibilités",
      },
      {
        id: "paiements" as MenuSection,
        label: "Paiements",
        icon: Banknote,
        description: "Stripe, PayPal & Caution",
      },
    ] : []),
    {
      id: "profil" as MenuSection,
      label: "Mon profil",
      icon: User,
      description: "Paramètres du compte",
    },
    ...(isOwner && Capacitor.isNativePlatform() ? [
      {
        id: "scanner" as MenuSection,
        label: "Scanner Pro",
        icon: Scan,
        description: "Numérisation LiDAR 3D",
      }
    ] : []),
  ];

  const handleMenuClick = async (section: MenuSection) => {
    if (section === "scanner") {
      try {
        toast.info("Initialisation du scanner LiDAR...");
        await NomadlyScanner.startScan({ mode: 'lidar', tourName: 'Scan Véhicule' });
      } catch (error) {
        console.error("Scanner error:", error);
        toast.error("Le scanner n'est disponible que sur les appareils iOS compatibles LiDAR.");
      }
      return;
    }
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  const handleAddVehicle = () => {
    navigate("/add-campervan");
  };

  const sidebarProps: SidebarContentProps = {
    profile,
    user,
    isOwner,
    menuItems,
    activeSection,
    onMenuClick: handleMenuClick,
    onAddVehicle: handleAddVehicle,
    onSignOut: signOut,
  };

  const renderContent = () => {
    switch (activeSection) {
      case "voyages":
        return <TravelerSection bookings={bookings} userId={user?.id} />;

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
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
                  <CalendarDays className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Aucun véhicule</h3>
                <p className="text-muted-foreground mb-6 max-w-sm">
                  Ajoutez un véhicule pour commencer à gérer votre calendrier de disponibilités
                </p>
                <Button size="lg" onClick={() => navigate("/add-campervan")}>
                  <Plus className="mr-2 h-5 w-5" />
                  Ajouter un véhicule
                </Button>
              </CardContent>
            </Card>
          );
        }
        return (
          <div className="space-y-6">
            {/* Sélecteur de véhicule */}
            <Card className="bg-muted/30">
              <CardContent className="p-4 sm:p-6">
                <label className="text-sm font-medium text-muted-foreground mb-3 block">
                  Choisir le véhicule à gérer
                </label>
                <Select
                  value={selectedCampervanId}
                  onValueChange={setSelectedCampervanId}
                >
                  <SelectTrigger className="w-full text-base h-14 bg-background">
                    <SelectValue placeholder="Sélectionner un véhicule..." />
                  </SelectTrigger>
                  <SelectContent>
                    {campervans.map((campervan) => (
                      <SelectItem key={campervan.id} value={campervan.id} className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Car className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <span className="font-medium">{campervan.name}</span>
                            <span className="text-muted-foreground ml-2">
                              {campervan.brand} {campervan.model}
                            </span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {selectedCampervan && (
              <>
                <OwnerCalendarStats campervanId={selectedCampervan.id} />
                <AvailabilityCalendar
                  campervanId={selectedCampervan.id}
                  campervanName={selectedCampervan.name}
                />
              </>
            )}
          </div>
        );

      case "paiements":
        return <PaymentSettings />;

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

  const getPageDescription = () => {
    const item = menuItems.find(m => m.id === activeSection);
    return item?.description || "";
  };

  return (
    <>
      <SEOHead
        title="Mon Espace - Nomadly"
        description="Gérez vos réservations, camping-cars et profil"
      />
      <div className="min-h-screen flex flex-col bg-muted/30">
        <Navbar />
        <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))]">
          <div className="flex min-h-[calc(100vh-4rem-env(safe-area-inset-top,0px))]">
            {/* Sidebar Desktop */}
            <aside className="hidden lg:flex flex-col w-72 bg-background border-r shrink-0 sticky h-[calc(100vh-5rem-env(safe-area-inset-top,0px))]" style={{ top: 'calc(5rem + env(safe-area-inset-top, 0px))' }}>
              <SidebarContent {...sidebarProps} />
            </aside>

            {/* Mobile Header with Menu */}
            <div className="lg:hidden fixed left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-b top-[calc(4rem+env(safe-area-inset-top,0px))] md:top-[calc(5rem+env(safe-area-inset-top,0px))]">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                  <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                    <SheetTrigger asChild>
                      <Button variant="outline" size="icon" className="shrink-0">
                        <Menu className="h-5 w-5" />
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-80 p-0">
                      <SidebarContent {...sidebarProps} />
                    </SheetContent>
                  </Sheet>
                  <div>
                    <h1 className="font-semibold">{getPageTitle()}</h1>
                    <p className="text-xs text-muted-foreground">{getPageDescription()}</p>
                  </div>
                </div>
                {isOwner && pendingBookings.length > 0 && activeSection !== "demandes" && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setActiveSection("demandes")}
                  >
                    <Badge variant="secondary" className="mr-2 bg-destructive-foreground/20">
                      {pendingBookings.length}
                    </Badge>
                    Demandes
                  </Button>
                )}
              </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 mt-16 lg:mt-0">
              <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
                {/* Desktop Title */}
                <div className="hidden lg:block mb-8">
                  <h1 className="text-3xl font-bold tracking-tight">{getPageTitle()}</h1>
                  <p className="text-muted-foreground mt-1">{getPageDescription()}</p>
                </div>

                {renderContent()}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default UnifiedDashboard;
