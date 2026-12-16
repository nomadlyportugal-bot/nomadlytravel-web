import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PostFeed } from "@/components/community/PostFeed";
import { CreatePostDialog } from "@/components/community/CreatePostDialog";
import { CommunityHero } from "@/components/community/CommunityHero";
import { CommunityProfileCard } from "@/components/community/CommunityProfileCard";
import { CommunitySidebar } from "@/components/community/CommunitySidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SEOHead from "@/components/SEOHead";
import { useAuth } from "@/hooks/useAuth";

const Community = () => {
  const [selectedType, setSelectedType] = useState<string | undefined>(undefined);
  const { user } = useAuth();

  const postTypeConfig = {
    experience: { label: "Expériences", icon: "🌍" },
    question: { label: "Questions", icon: "❓" },
    advice: { label: "Astuces", icon: "💡" },
    photo: { label: "Photos", icon: "📸" }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-500/30">
      <SEOHead 
        title="La Tribu Nomadly - Communauté de voyageurs en camping-car"
        description="Rejoignez la communauté Nomadly, partagez vos expériences, posez vos questions et découvrez les aventures des autres voyageurs"
      />
      
      <Navbar />
      
      <CommunityHero />
      
      <main className="flex-1 relative z-10 -mt-20">
        {/* Organic Light Glows */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 pb-32">
          {/* Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-8 sticky top-32 h-fit">
            {user && (
               <div className="p-1 rounded-[2.5rem] bg-white shadow-xl shadow-slate-200/50 border border-slate-100">
                  <CommunityProfileCard />
               </div>
            )}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
               <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">À propos de la Tribu</h3>
               <p className="text-sm text-slate-500 leading-relaxed">
                  Un espace d'échange bienveillant pour tous les passionnés de vanlife et de road trips au Portugal.
               </p>
            </div>
          </aside>

          {/* Main Feed */}
          <div className="lg:col-span-6">
            <Tabs 
              value={selectedType || "all"} 
              onValueChange={(v) => setSelectedType(v === "all" ? undefined : v)}
              className="w-full"
            >
              <div className="sticky top-24 z-40 mb-12">
                <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 p-2 flex items-center gap-1">
                  <TabsList className="bg-transparent h-14 p-0 flex-1 grid grid-cols-5 gap-1">
                    <TabsTrigger 
                      value="all" 
                      className="rounded-2xl data-[state=active]:bg-emerald-500 data-[state=active]:text-white font-black text-[10px] uppercase tracking-[0.2em] transition-all h-full"
                    >
                      Flux
                    </TabsTrigger>
                    {Object.entries(postTypeConfig).map(([type, config]) => (
                      <TabsTrigger 
                        key={type} 
                        value={type} 
                        className="rounded-2xl data-[state=active]:bg-slate-100 data-[state=active]:text-emerald-600 font-bold text-xs transition-all gap-2 h-full"
                      >
                        <span className="text-lg">{config.icon}</span>
                        <span className="hidden xl:inline uppercase tracking-widest text-[9px] opacity-70">{config.label}</span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              </div>

              <TabsContent value={selectedType || "all"} className="mt-0 outline-none">
                <PostFeed filters={{ postType: selectedType }} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3 space-y-8 sticky top-32 h-fit">
            <div className="bg-white rounded-[2.5rem] border border-slate-100 p-2 shadow-lg shadow-slate-200/30">
               <CommunitySidebar />
            </div>
          </aside>
        </div>

        <div className="fixed bottom-10 right-10 z-50">
           <CreatePostDialog />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Community;
