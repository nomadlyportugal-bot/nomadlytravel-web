import { useLiveStats } from "@/hooks/useLiveStats";
import { Users, FileText, Globe } from "lucide-react";
import communityImg from "@/assets/community.jpg";

const StatCard = ({ icon: Icon, value, label }: { icon: any, value?: number, label: string }) => (
  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20 hover:bg-white/20 transition-all">
    <div className="flex items-center gap-3">
      <Icon className="h-8 w-8 text-white" />
      <div>
        <div className="text-2xl font-bold text-white">{(value ?? 0).toLocaleString()}</div>
        <div className="text-sm text-white/80">{label}</div>
      </div>
    </div>
  </div>
);

export const CommunityHero = () => {
  const { data: stats } = useLiveStats();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary-hover to-accent pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))]">
      <div className="absolute inset-0 opacity-20">
        <img 
          src={communityImg} 
          alt="Community" 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="container mx-auto px-4 py-12 md:py-16 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-white animate-fade-in">
            🌍 La Tribu Nomadly
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white/90">
            Plus qu'une communauté, une famille de nomades
          </p>
          
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <StatCard 
                icon={Users} 
                value={stats.members_count} 
                label="Membres actifs" 
              />
              <StatCard 
                icon={FileText} 
                value={stats.today_posts_count} 
                label="Posts aujourd'hui" 
              />
              <StatCard 
                icon={Globe} 
                value={stats.countries_count} 
                label="Pays représentés" 
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
