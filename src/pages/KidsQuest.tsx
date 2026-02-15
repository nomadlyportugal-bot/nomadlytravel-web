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

const KidsQuest = () => {
  const { user, loading: authLoading } = useAuth();
  const { data: kids = [], isLoading: kidsLoading } = useKidsProfiles(user?.id);
  const [selectedKidId, setSelectedKidId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"parent" | "child">("parent");

  if (authLoading || kidsLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: "linear-gradient(135deg, hsl(40, 100%, 92%) 0%, hsl(30, 100%, 88%) 50%, hsl(20, 90%, 85%) 100%)" }}
      >
        <Loader2 className="h-8 w-8 animate-spin" style={{ color: "hsl(25, 90%, 55%)" }} />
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
      <div
        className="min-h-screen flex flex-col"
        style={{ background: "linear-gradient(160deg, hsl(40, 100%, 92%) 0%, hsl(30, 95%, 88%) 40%, hsl(200, 70%, 92%) 100%)" }}
      >
        <Navbar />
        <main className="flex-1 pt-16">
          <div className="max-w-xl mx-auto p-4 sm:p-6">
            {/* Header */}
            <div className="text-center mb-8">
              <h1
                className="text-3xl sm:text-4xl font-black tracking-tight"
                style={{
                  background: "linear-gradient(135deg, hsl(25, 90%, 45%), hsl(35, 95%, 50%), hsl(15, 85%, 50%))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                🏕️ Les P'tits Nomades
              </h1>
              <p className="text-sm mt-1" style={{ color: "hsl(25, 40%, 45%)" }}>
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
