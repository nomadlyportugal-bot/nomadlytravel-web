import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Shield, Loader2, MapPin, Settings } from "lucide-react";
import { useBookings } from "@/hooks/useBookings";
import { useOwnerBookings } from "@/hooks/useOwnerBookings";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { useProfile } from "@/hooks/useProfile";
import { TravelerSection } from "@/components/dashboard/TravelerSection";
import { OwnerSection } from "@/components/dashboard/OwnerSection";
import { ProfileSection } from "@/components/dashboard/ProfileSection";
import { SettingsSection } from "@/components/dashboard/SettingsSection";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const UnifiedDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  
  const { bookings = [] } = useBookings(user?.id);
  const { bookings: ownerBookings = [] } = useOwnerBookings(user?.id);
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const { profile, updateProfile, isUpdating } = useProfile(user?.id);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    phone: "",
    bio: "",
    address: "",
    nif: "",
    date_of_birth: "",
    nationality: "",
    driving_license_number: "",
    driving_license_expiry: "",
    driving_license_country: "",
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
        address: profile.address || "",
        nif: profile.nif || "",
        date_of_birth: profile.date_of_birth || "",
        nationality: profile.nationality || "",
        driving_license_number: profile.driving_license_number || "",
        driving_license_expiry: profile.driving_license_expiry || "",
        driving_license_country: profile.driving_license_country || "",
      });
    }
  }, [profile]);

  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
  };

  if (authLoading || roleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const defaultTab = isOwner ? "owner" : "traveler";

  return (
    <>
      <SEOHead 
        title="Mon Espace - Nomadly"
        description="Gérez vos réservations, camping-cars et profil"
      />
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted/20">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-4 md:py-8 pt-20 md:pt-24">
          {/* Header */}
          <div className="mb-6 md:mb-8 animate-fade-in">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1 md:mb-2">
              <MapPin className="h-4 w-4" />
              <span>Portugal</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold mb-1 md:mb-2">
              Bonjour, {profile?.first_name || "voyageur"} 👋
            </h1>
            <p className="text-base md:text-lg text-muted-foreground">
              {isOwner ? "Gérez votre activité de location" : "Planifiez votre prochaine aventure"}
            </p>
          </div>

          {/* Main Tabs */}
          <Tabs defaultValue={defaultTab} className="space-y-6 md:space-y-8">
            {/* Mobile: Scrollable tabs */}
            <ScrollArea className="w-full whitespace-nowrap md:hidden">
              <TabsList className="inline-flex h-11 items-center justify-start rounded-lg bg-muted p-1 w-auto">
                <TabsTrigger value="traveler" className="rounded-md px-4 py-2 text-sm">
                  <MapPin className="mr-2 h-4 w-4" />
                  Mes Voyages
                </TabsTrigger>
                
                {isOwner && (
                  <TabsTrigger value="owner" className="rounded-md px-4 py-2 text-sm">
                    <Shield className="mr-2 h-4 w-4" />
                    Propriétaire
                  </TabsTrigger>
                )}
                
                <TabsTrigger value="profile" className="rounded-md px-4 py-2 text-sm">
                  <User className="mr-2 h-4 w-4" />
                  Mon Profil
                </TabsTrigger>

                <TabsTrigger value="settings" className="rounded-md px-4 py-2 text-sm">
                  <Settings className="mr-2 h-4 w-4" />
                  Paramètres
                </TabsTrigger>
              </TabsList>
              <ScrollBar orientation="horizontal" className="invisible" />
            </ScrollArea>

            {/* Desktop: Regular tabs */}
            <TabsList className="hidden md:inline-flex h-12 items-center justify-center rounded-lg bg-muted p-1">
              <TabsTrigger value="traveler" className="rounded-md px-6 py-2">
                <MapPin className="mr-2 h-4 w-4" />
                Mes Voyages
              </TabsTrigger>
              
              {isOwner && (
                <TabsTrigger value="owner" className="rounded-md px-6 py-2">
                  <Shield className="mr-2 h-4 w-4" />
                  Propriétaire
                </TabsTrigger>
              )}
              
              <TabsTrigger value="profile" className="rounded-md px-6 py-2">
                <User className="mr-2 h-4 w-4" />
                Mon Profil
              </TabsTrigger>

              <TabsTrigger value="settings" className="rounded-md px-6 py-2">
                <Settings className="mr-2 h-4 w-4" />
                Paramètres
              </TabsTrigger>
            </TabsList>
              )}
              
              <TabsTrigger value="profile" className="rounded-md px-6 py-2">
                <User className="mr-2 h-4 w-4" />
                Mon Profil
              </TabsTrigger>
            </TabsList>

            {/* Traveler Tab */}
            <TabsContent value="traveler" className="space-y-4 md:space-y-6 animate-fade-in">
              <TravelerSection bookings={bookings} />
            </TabsContent>

            {/* Owner Tab */}
            {isOwner && (
              <TabsContent value="owner" className="space-y-4 md:space-y-6 animate-fade-in">
                <OwnerSection 
                  campervans={campervans || []}
                  ownerBookings={ownerBookings}
                />
              </TabsContent>
            )}

            {/* Profile Tab */}
            <TabsContent value="profile" className="space-y-4 md:space-y-6 animate-fade-in">
              <ProfileSection
                formData={formData}
                setFormData={setFormData}
                handleProfileUpdate={handleProfileUpdate}
                isUpdating={isUpdating}
                userEmail={user?.email}
              />
            </TabsContent>
          </Tabs>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default UnifiedDashboard;
