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
      
      <main className="flex-1 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-zinc-50 via-white to-zinc-50 dark:from-zinc-950 dark:via-black dark:to-zinc-950 px-4 py-12">
        <div className="container mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Sidebar - Desktop only */}
          <aside className="hidden lg:block lg:col-span-3 space-y-8 sticky top-24 h-fit">
            {user && <CommunityProfileCard />}
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-6">
            <Tabs 
              value={selectedType || "all"} 
              onValueChange={(v) => setSelectedType(v === "all" ? undefined : v)}
              className="w-full"
            >
              <div className="sticky top-20 z-40 bg-background/40 backdrop-blur-xl rounded-[2.5rem] border p-2 mb-12 shadow-sm border-white/20">
                <TabsList className="w-full grid grid-cols-5 bg-transparent h-12 p-0">
                  <TabsTrigger 
                    value="all" 
                    className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold text-xs uppercase tracking-widest transition-all"
                  >
                    Tout
                  </TabsTrigger>
                  {Object.entries(postTypeConfig).map(([type, config]) => (
                    <TabsTrigger 
                      key={type} 
                      value={type} 
                      className="rounded-2xl data-[state=active]:bg-background data-[state=active]:shadow-sm font-bold text-xs transition-all gap-2"
                    >
                      <span>{config.icon}</span>
                      <span className="hidden md:inline uppercase tracking-widest text-[10px]">{config.label}</span>
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>

              <TabsContent value={selectedType || "all"} className="mt-0 outline-none">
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
