import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Sparkles, Trophy, Palette, Target, ChevronRight } from "lucide-react";

export const KidsLanding = () => {
  const navigate = useNavigate();

  const features = [
    { icon: <Target className="w-4 h-4 text-rose-500" />, text: "Des missions adaptées à chaque âge" },
    { icon: <Trophy className="w-4 h-4 text-amber-500" />, text: "Des badges à collectionner" },
    { icon: <Palette className="w-4 h-4 text-orange-500" />, text: "40 coloriages sur le thème du voyage" },
    { icon: "🚐", text: "Noma Run : le jeu de course" },
  ];

  const elements = [
    { emoji: "🌬️", name: "Vent" },
    { emoji: "🌊", name: "Eau" },
    { emoji: "🪨", name: "Pierre" },
    { emoji: "🔥", name: "Feu" },
    { emoji: "⭐", name: "Étoiles" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E0F2FE] to-white overflow-x-hidden font-sans">
      <div className="max-w-6xl mx-auto px-6 py-12 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: The Premium Book */}
          <motion.div
            initial={{ opacity: 0, x: -50, rotate: -5 }}
            animate={{ opacity: 1, x: 0, rotate: -2 }}
            transition={{ duration: 0.8, type: "spring" }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative group">
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10"
              >
                <img
                  src="/assets/kids_adventure_book.png"
                  alt="Les P'tits Nomades - Mon Aventure Nomadly"
                  className="w-full max-w-[420px] h-auto rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-4 border-white/50"
                />
              </motion.div>
              {/* Decorative sparkes around book */}
              <div className="absolute -top-4 -right-4 text-amber-400 text-3xl animate-pulse">✨</div>
              <div className="absolute -bottom-6 -left-6 text-yellow-400 text-2xl animate-bounce delay-1000">⭐</div>
            </div>
          </motion.div>

          {/* Right Column: Text & Content */}
          <div className="space-y-8 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-4xl md:text-6xl font-black text-[#8B4513] drop-shadow-sm leading-tight">
                Les P'tits Nomades
              </h1>
              <h2 className="text-xl md:text-2xl font-bold text-[#D97706] mt-2 flex items-center justify-center lg:justify-start gap-2">
                Mon Aventure Nomadly 🚐
              </h2>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-gray-600 text-lg md:text-xl leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              Fini le <span className="font-bold text-[#8B4513]">« On arrive quand ? »</span> ! Offrez à vos enfants un vrai compagnon de voyage : des missions magiques, des coloriages, des badges à collectionner... Ils s'amusent, explorent et apprennent pendant que vous profitez de la route. 🌄
            </motion.p>

            {/* Feature Pills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-2xl mx-auto lg:mx-0 text-left">
              {features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="bg-white/80 backdrop-blur shadow-sm border border-white px-4 py-3 rounded-2xl flex items-center gap-3 hover:shadow-md transition-shadow"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center shrink-0">
                    {typeof f.icon === "string" ? <span className="text-lg">{f.icon}</span> : f.icon}
                  </div>
                  <span className="text-sm font-bold text-gray-700">{f.text}</span>
                </motion.div>
              ))}
            </div>

            {/* Element Icons */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-4">
              {elements.map((el, i) => (
                <motion.div
                  key={el.name}
                  whileHover={{ scale: 1.1, y: -5 }}
                  className="flex flex-col items-center gap-1"
                >
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-100 flex items-center justify-center text-2xl">
                    {el.emoji}
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{el.name}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4"
            >
              <Button
                onClick={() => navigate("/auth")}
                className="h-14 px-8 rounded-2xl text-lg font-black bg-gradient-to-r from-[#F97316] to-[#FB923C] hover:from-[#EA580C] hover:to-[#F97316] text-white shadow-[0_10px_30px_rgba(249,115,22,0.3)] border-0 transition-all hover:scale-105 active:scale-95"
              >
                Commencer l'aventure 🚀
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/kids/coloriages")}
                className="h-14 px-8 rounded-2xl text-lg font-bold border-2 border-[#D97706]/20 text-[#D97706] bg-white hover:bg-orange-50 transition-all flex items-center gap-2 group"
              >
                <Palette className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                Voir les coloriages
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};
