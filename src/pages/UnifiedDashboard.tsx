import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useBookings } from "@/hooks/useBookings";
import { useOwnerBookings } from "@/hooks/useOwnerBookings";
import { useOwnerCampervans } from "@/hooks/useOwnerCampervans";
import { useProfile } from "@/hooks/useProfile";
import { TravelerSection } from "@/components/dashboard/TravelerSection";
import { OwnerSection } from "@/components/dashboard/OwnerSection";
import { MeSection } from "@/components/dashboard/MeSection";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { useSyncLanguageWithProfile } from "@/hooks/useLanguageDetection";

const UnifiedDashboard = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { data: userRole, isLoading: roleLoading } = useUserRole(user?.id);
  const isOwner = userRole?.isOwner || false;
  
  const { bookings = [] } = useBookings(user?.id);
  const { bookings: ownerBookings = [] } = useOwnerBookings(user?.id);
  const { data: campervans = [] } = useOwnerCampervans(user?.id);
  const { profile } = useProfile(user?.id);
  
  // Sync language with user profile preference
  useSyncLanguageWithProfile(profile?.preferred_language);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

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
            <h1 className="text-2xl md:text-4xl font-bold mb-1 md:mb-2">
              Bonjour {profile?.first_name || "voyageur"} 👋
            </h1>
            <p className="text-base md:text-lg text-muted-foreground">
              {isOwner ? "Gérez votre activité de location" : "Planifiez votre prochaine aventure"}
            </p>
          </div>

          {/* Main Tabs - Simplifié à 3 onglets avec emojis */}
          <Tabs defaultValue={defaultTab} className="space-y-6 md:space-y-8">
            {/* Mobile: Scrollable tabs */}
            <ScrollArea className="w-full whitespace-nowrap md:hidden">
              <TabsList className="inline-flex h-14 items-center justify-start rounded-xl bg-muted p-1.5 w-auto">
                <TabsTrigger value="traveler" className="rounded-lg px-5 py-3 text-base data-[state=active]:bg-background">
                  🚐 Voyages
                </TabsTrigger>
                
                {isOwner && (
                  <TabsTrigger value="owner" className="rounded-lg px-5 py-3 text-base data-[state=active]:bg-background">
                    🏠 Camping-Cars
                  </TabsTrigger>
                )}
                
                <TabsTrigger value="me" className="rounded-lg px-5 py-3 text-base data-[state=active]:bg-background">
                  👤 Moi
                </TabsTrigger>
              </TabsList>
              <ScrollBar orientation="horizontal" className="invisible" />
            </ScrollArea>

            {/* Desktop: Regular tabs */}
            <TabsList className="hidden md:inline-flex h-14 items-center justify-center rounded-xl bg-muted p-1.5">
              <TabsTrigger value="traveler" className="rounded-lg px-8 py-3 text-base data-[state=active]:bg-background">
                🚐 Mes Voyages
              </TabsTrigger>
              
              {isOwner && (
                <TabsTrigger value="owner" className="rounded-lg px-8 py-3 text-base data-[state=active]:bg-background">
                  🏠 Mes Camping-Cars
                </TabsTrigger>
              )}
              
              <TabsTrigger value="me" className="rounded-lg px-8 py-3 text-base data-[state=active]:bg-background">
                👤 Moi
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

            {/* Me Tab */}
            <TabsContent value="me" className="space-y-4 md:space-y-6 animate-fade-in">
              <MeSection />
            </TabsContent>
          </Tabs>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default UnifiedDashboard;
