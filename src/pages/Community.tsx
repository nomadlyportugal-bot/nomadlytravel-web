import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PostFeed } from "@/components/community/PostFeed";
import { CreatePostDialog } from "@/components/community/CreatePostDialog";
import { CommunityHero } from "@/components/community/CommunityHero";
import { CommunityProfileCard } from "@/components/community/CommunityProfileCard";
import { CommunitySidebar } from "@/components/community/CommunitySidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";

const Community = () => {
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  const { user } = useAuth();

  const postTypeConfig = {
    experience: { label: "Expériences", icon: "🌍", color: "bg-blue-500/10 text-blue-700 border-blue-200" },
    question: { label: "Questions", icon: "❓", color: "bg-orange-500/10 text-orange-700 border-orange-200" },
    advice: { label: "Astuces", icon: "💡", color: "bg-green-500/10 text-green-700 border-green-200" },
    photo: { label: "Photos", icon: "📸", color: "bg-purple-500/10 text-purple-700 border-purple-200" }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <SEOHead 
        title="La Tribu Nomadly - Communauté de voyageurs en camping-car"
        description="Rejoignez la communauté Nomadly, partagez vos expériences, posez vos questions et découvrez les aventures des autres voyageurs"
      />
      <Navbar />
      
      <CommunityHero />
      
      <main className="flex-1 container mx-auto px-4 py-8 pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Sidebar - Desktop only */}
          <aside className="hidden lg:block lg:col-span-3 space-y-6">
            {user && <CommunityProfileCard />}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-6">
            <Tabs 
              value={selectedType || "all"} 
              onValueChange={(v) => setSelectedType(v === "all" ? undefined : v)}
              className="w-full"
            >
              <TabsList className="w-full grid grid-cols-5 mb-6 h-auto p-1">
                <TabsTrigger value="all" className="text-sm py-2">
                  Tout
                </TabsTrigger>
                {Object.entries(postTypeConfig).map(([type, config]) => (
                  <TabsTrigger key={type} value={type} className="text-sm py-2">
                    <span className="hidden md:inline">{config.icon} {config.label}</span>
                    <span className="md:hidden">{config.icon}</span>
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value={selectedType || "all"} className="mt-0">
                <PostFeed filters={{ postType: selectedType }} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3">
            <CommunitySidebar />
          </aside>
        </div>

        <CreatePostDialog />
      </main>
      
      <Footer />
    </div>
  );
};

export default Community;
