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
      <div className="min-h-screen flex items-center justify-center bg-sky-50">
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
        <main className="pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))]">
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
        <main className="pt-0">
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
      <div className="min-h-screen flex flex-col bg-sky-50">
        <Navbar />
        <main className="flex-1 pt-[calc(4rem+env(safe-area-inset-top,0px))] md:pt-[calc(5rem+env(safe-area-inset-top,0px))] relative z-10">
          <div className="max-w-xl mx-auto p-4 sm:p-6">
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
