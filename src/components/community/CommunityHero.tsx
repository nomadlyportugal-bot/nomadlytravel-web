import { useLiveStats } from "@/hooks/useLiveStats";
import { Users, Zap, Globe, Sparkles } from "lucide-react";
import communityImg from "@/assets/community.jpg";
import { motion } from "framer-motion";

const StatCard = ({ icon: Icon, value, label }: { icon: any, value?: number, label: string }) => (
  <div className="bg-white rounded-2xl p-4 border border-slate-100 hover:border-emerald-200 shadow-sm transition-all group overflow-hidden relative">
    <div className="flex items-center gap-4 relative z-10">
      <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:scale-110 transition-transform">
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <div className="text-2xl font-black text-slate-900 tracking-tighter">{(value ?? 0).toLocaleString()}</div>
        <div className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{label}</div>
      </div>
    </div>
  </div>
);

export const CommunityHero = () => {
  const { data: stats } = useLiveStats();

  return (
    <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden bg-white pt-20">
      {/* Visual Background Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          src={communityImg} 
          alt="Community background" 
          className="w-full h-full object-cover opacity-10 saturate-0"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-slate-50" />
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full" />
      </div>
      
      <div className="container mx-auto px-6 relative z-10 py-20">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-8 text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600">
              <Sparkles className="w-3 h-3" />
              Intelligence Collective Nomade
            </div>
            
            <h1 className="text-5xl md:text-8xl font-black mb-6 text-slate-900 tracking-tighter leading-[0.9]">
              LA TRIBU <span className="text-emerald-500">NOMADLY</span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-12 text-slate-500 font-medium max-w-2xl mx-auto leading-relaxed">
              Explorez les récits, connectez-vous aux gardiens de la route et vivez l’aventure avant même de partir.
            </p>
          </motion.div>
          
          {stats && (
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-3xl mx-auto"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <StatCard 
                icon={Users} 
                value={stats.members_count} 
                label="Nomades actifs" 
              />
              <StatCard 
                icon={Zap} 
                value={stats.today_posts_count} 
                label="Transmissions / 24h" 
              />
              <StatCard 
                icon={Globe} 
                value={stats.countries_count} 
                label="Territoires explorés" 
              />
            </motion.div>
          )}
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-emerald-200 to-transparent" />
    </section>
  );
};
