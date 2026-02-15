import { useState } from "react";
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

  // Child view = full immersive, no navbar clutter
  if (viewMode === "child" && selectedKid) {
    return (
      <>
        <SEOHead
          title={`${selectedKid.name} - Quête | Nomadly`}
          description="Parcours de quête interactif"
        />
        <Navbar />
        <main className="pt-16">
          <KidsChildView
            kid={selectedKid}
            onBack={() => setViewMode("parent")}
          />
        </main>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="Les P'tits Nomades - Aventure Enfants | Nomadly"
        description="Gérez les aventures de vos P'tits Nomades"
      />
      <div className="min-h-screen flex flex-col" style={{
        background: "linear-gradient(180deg, hsl(45, 80%, 95%) 0%, hsl(180, 40%, 95%) 100%)"
      }}>
        <Navbar />
        <main className="flex-1 pt-16">
          <div className="max-w-xl mx-auto p-4 sm:p-6">
            {/* Header */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-extrabold tracking-tight flex items-center justify-center gap-2">
                🏕️ Les P'tits Nomades
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Gérez les quêtes de vos explorateurs
              </p>
            </div>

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
          </div>
        </main>
      </div>
    </>
  );
};

export default KidsQuest;
