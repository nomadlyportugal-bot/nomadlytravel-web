import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ColoringCanvas from "@/components/kids/ColoringCanvas";
import { COLORING_PAGES, ELEMENT_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";
import { ArrowLeft } from "lucide-react";
import SEOHead from "@/components/SEOHead";

const ELEMENT_FILTERS = ["all", "camping", "vent", "eau", "pierre", "feu", "etoiles"] as const;

const floatingEmojis = ["🎨", "🖍️", "✏️", "🌈", "🦋", "⭐"];

const KidsColoriages = () => {
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState<ColoringPage | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filteredPages = filter === "all"
    ? COLORING_PAGES
    : COLORING_PAGES.filter(p => p.element === filter);

  if (selectedPage) {
    return (
      <div
        className="min-h-screen relative overflow-hidden"
        style={{
          background: "linear-gradient(180deg, #87CEEB 0%, #E0F4FF 40%, #FFF9E6 100%)",
        }}
      >
        <SEOHead
          title={`Coloriage ${selectedPage.title} | Enfants`}
          description="Coloriage interactif pour les enfants sur le thème du camping-car et de la nature."
          canonicalUrl={`/kids/coloriages`}
        />
        <Navbar />
        {/* Floating clouds */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-white/20 select-none"
              style={{ fontSize: `${50 + i * 15}px`, top: `${8 + i * 14}%`, left: `${-5 + (i % 3) * 30}%` }}
              animate={{ x: [0, 60, 0] }}
              transition={{ duration: 18 + i * 4, repeat: Infinity, ease: "linear" }}
            >
              ☁️
            </motion.div>
          ))}
        </div>
        <main className="container mx-auto px-4 py-6 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] relative z-10">
          <ColoringCanvas page={selectedPage} onBack={() => setSelectedPage(null)} />
        </main>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #87CEEB 0%, #E0F4FF 40%, #FFF9E6 100%)",
      }}
    >
      <SEOHead
        title="Coloriages Nomadly pour Enfants"
        description="Des dizaines de dessins sur le thème du camping-car et de l'aventure à colorier en ligne."
        canonicalUrl="/kids/coloriages"
      />
      <Navbar />

      {/* Floating clouds */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-white/20 select-none"
            style={{ fontSize: `${50 + i * 18}px`, top: `${3 + i * 10}%`, left: `${-8 + (i % 3) * 35}%` }}
            animate={{ x: [0, 70, 0] }}
            transition={{ duration: 20 + i * 5, repeat: Infinity, ease: "linear" }}
          >
            ☁️
          </motion.div>
        ))}
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {floatingEmojis.map((p, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl select-none"
            style={{ left: `${10 + i * 15}%`, top: `${8 + i * 12}%` }}
            animate={{
              y: [0, -25, 0],
              x: [0, 12, -12, 0],
              rotate: [0, 15, -15, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.6 }}
          >
            {p}
          </motion.div>
        ))}
      </div>

      <main className="container mx-auto px-4 py-8 pt-[calc(5rem+env(safe-area-inset-top,0px))] md:pt-[calc(6rem+env(safe-area-inset-top,0px))] relative z-10">
        {/* Header with wooden banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          {/* Wooden banner */}
          <div
            className="inline-block px-10 py-4 rounded-xl shadow-lg relative mx-auto"
            style={{
              background: "linear-gradient(135deg, #A0722A, #C4943D, #A0722A)",
              border: "3px solid #7A5518",
            }}
          >
            <div className="absolute inset-0 rounded-xl overflow-hidden opacity-20">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-px bg-black/30" style={{ marginTop: `${6 + i * 10}px` }} />
              ))}
            </div>
            <span className="absolute -top-3 -left-3 text-2xl rotate-[-30deg]">🌿</span>
            <span className="absolute -top-3 -right-3 text-2xl rotate-[30deg]">🍃</span>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-2xl">🎨</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-md relative z-10">
              Mes Coloriages
            </h1>
          </div>

          <p className="max-w-md mx-auto text-sm mt-4 font-medium text-gray-600">
            100 dessins sur le thème du camping et de l'aventure !
            Choisis un coloriage, sélectionne tes couleurs et amuse-toi ! 🖍️
          </p>

          <Button
            variant="ghost"
            className="mt-3 rounded-xl font-semibold text-sky-700 hover:text-sky-900 hover:bg-sky-100/50"
            onClick={() => navigate("/kids")}
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Retour aux P'tits Nomades
          </Button>
        </motion.div>

        {/* Element Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap gap-2 justify-center mb-6"
        >
          {ELEMENT_FILTERS.map((el) => {
            const info = el === "all"
              ? { emoji: "🌈", name: "Tous", bg: "hsl(0, 0%, 95%)", text: "hsl(0, 0%, 30%)" }
              : ELEMENT_COLORS[el];
            const isActive = filter === el;

            return (
              <motion.button
                key={el}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFilter(el)}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold transition-all"
                style={{
                  background: isActive
                    ? `linear-gradient(135deg, ${info.bg}, white)`
                    : "rgba(255, 255, 255, 0.7)",
                  color: info.text,
                  border: isActive ? `2.5px solid ${info.text}` : "2px solid rgba(255,255,255,0.6)",
                  boxShadow: isActive
                    ? `0 4px 16px rgba(0,0,0,0.1)`
                    : "0 2px 8px rgba(0,0,0,0.06)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <span>{info.emoji}</span>
                <span>{info.name}</span>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Results count pill */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-6"
        >
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold bg-white/70 text-gray-500 shadow-sm backdrop-blur-sm border border-white/50">
            {filteredPages.length} coloriage{filteredPages.length > 1 ? "s" : ""} disponible{filteredPages.length > 1 ? "s" : ""}
          </span>
        </motion.div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredPages.map((page, i) => {
            const elInfo = ELEMENT_COLORS[page.element];
            return (
              <motion.button
                key={page.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.015, 0.5) }}
                whileHover={{ scale: 1.05, y: -6 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedPage(page)}
                className="group rounded-2xl p-3 text-left transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.85)",
                  border: "2px solid rgba(255,255,255,0.8)",
                  boxShadow: "0 4px 20px rgba(0, 0, 0, 0.08)",
                  backdropFilter: "blur(10px)",
                }}
              >
                <div
                  className="aspect-square rounded-xl mb-2 flex items-center justify-center overflow-hidden relative"
                  style={{ background: "linear-gradient(135deg, hsl(200, 40%, 97%), hsl(40, 50%, 96%))" }}
                >
                  <img
                    src={page.image}
                    alt={page.title}
                    className="w-full h-full object-contain p-1.5 transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-end justify-center pb-2">
                    <span className="text-white text-xs font-bold drop-shadow">Colorier !</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-base">{page.emoji}</span>
                  <span className="text-xs font-bold truncate text-gray-700">
                    {page.title}
                  </span>
                </div>

                <span
                  className="inline-block mt-1.5 text-[10px] px-2.5 py-0.5 rounded-full font-bold"
                  style={{ background: elInfo.bg, color: elInfo.text }}
                >
                  {elInfo.emoji} {elInfo.name}
                </span>
              </motion.button>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default KidsColoriages;
