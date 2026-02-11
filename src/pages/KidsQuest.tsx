import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";
import { useKidsProfiles } from "@/hooks/useKidsQuest";
import { Loader2 } from "lucide-react";
import { KidsParentDashboard } from "@/components/kids/KidsParentDashboard";
import { KidsChildView } from "@/components/kids/KidsChildView";
import { KidsLanding } from "@/components/kids/KidsLanding";
import { Button } from "@/components/ui/button";

const KidsQuest = () => {
  const { user, loading: authLoading } = useAuth();
  const { data: kids = [], isLoading: kidsLoading } = useKidsProfiles(user?.id);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"parent" | "child">("parent");

  if (authLoading || kidsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not logged in → show landing
  if (!user) {
    return (
      <>
        <SEOHead
          title="Les P'tits Nomades - Aventure Enfants | Nomadly"
          description="Transformez votre voyage en camping-car en aventure ludique pour vos enfants avec Les P'tits Nomades !"
        />
        <Navbar />
        <main className="pt-16">
          <KidsLanding />
        </main>
        <Footer />
      </>
    );
  }

  const selectedKid = kids.find((k) => k.id === selectedKidId);

  return (
    <>
      <SEOHead
        title="Les P'tits Nomades - Aventure Enfants | Nomadly"
        description="Gérez les aventures de vos P'tits Nomades"
      />
      <div className="min-h-screen flex flex-col bg-muted/30">
        <Navbar />
        <main className="flex-1 pt-16">
          <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2">
                  🏕️ Les P'tits Nomades
                </h1>
                <p className="text-muted-foreground mt-1">
                  L'aventure attend vos explorateurs !
                </p>
              </div>
              {selectedKid && (
                <div className="flex gap-2">
                  <Button
                    variant={viewMode === "parent" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("parent")}
                  >
                    👨‍👩‍👧 Parent
                  </Button>
                  <Button
                    variant={viewMode === "child" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setViewMode("child")}
                  >
                    {selectedKid.avatar_emoji} Enfant
                  </Button>
                </div>
              )}
            </div>

            {viewMode === "parent" || !selectedKid ? (
              <KidsParentDashboard
                userId={user.id}
                kids={kids}
                selectedKidId={selectedKidId}
                onSelectKid={setSelectedKidId}
                onSwitchToChildView={(kidId) => {
                  setSelectedKidId(kidId);
                  setViewMode("child");
                }}
              />
            ) : (
              <KidsChildView
                kid={selectedKid}
                onBack={() => setViewMode("parent")}
              />
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default KidsQuest;
