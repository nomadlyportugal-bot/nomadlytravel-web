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
import treasureMap from "@/assets/kids-treasure-map.png";

const KidsQuest = () => {
  const { user, loading: authLoading } = useAuth();
  const { data: kids = [], isLoading: kidsLoading } = useKidsProfiles(user?.id);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"parent" | "child">("parent");

  if (authLoading || kidsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "hsl(30, 28%, 26%)" }}>
        <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
      </div>
    );
  }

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
      <div className="min-h-screen flex flex-col" style={{ background: "hsl(30, 28%, 26%)" }}>
        <Navbar />
        <main className="flex-1 pt-16 relative">
          {/* Subtle treasure map background */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: `url(${treasureMap})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          <div className="relative max-w-xl mx-auto p-4 sm:p-6">
            {/* Header Pixar style */}
            <div className="text-center mb-6">
              <h1
                className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center justify-center gap-2"
                style={{ color: "hsl(45, 90%, 85%)", textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}
              >
                🏕️ Les P'tits Nomades
              </h1>
              <p className="text-sm mt-1" style={{ color: "hsl(40, 60%, 65%)" }}>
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
