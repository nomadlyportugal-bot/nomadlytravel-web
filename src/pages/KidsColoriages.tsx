import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ColoringCanvas from "@/components/kids/ColoringCanvas";
import { COLORING_PAGES, ELEMENT_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";

const ELEMENT_FILTERS = ["all", "camping", "vent", "eau", "pierre", "feu", "etoiles"] as const;

const px = {
  orange: "hsl(25, 90%, 55%)",
  orangeGrad: "linear-gradient(135deg, hsl(25, 90%, 55%), hsl(35, 95%, 55%))",
  text: "hsl(25, 50%, 25%)",
  textSoft: "hsl(25, 30%, 45%)",
  textMuted: "hsl(25, 20%, 55%)",
};

const KidsColoriages = () => {
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState<ColoringPage | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filteredPages = filter === "all"
    ? COLORING_PAGES
    : COLORING_PAGES.filter(p => p.element === filter);

  const pageBg = "linear-gradient(160deg, hsl(40, 100%, 92%) 0%, hsl(30, 95%, 88%) 40%, hsl(200, 70%, 92%) 100%)";

  if (selectedPage) {
    return (
      <div className="min-h-screen" style={{ background: pageBg }}>
        <Navbar />
        <main className="container mx-auto px-4 py-6 pt-20">
          <ColoringCanvas page={selectedPage} onBack={() => setSelectedPage(null)} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: pageBg }}>
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="text-6xl mb-4">🎨</div>
          <h1
            className="text-3xl sm:text-4xl font-black mb-2"
            style={{
              background: "linear-gradient(135deg, hsl(25, 90%, 45%), hsl(35, 95%, 50%), hsl(15, 85%, 50%))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Mes Coloriages
          </h1>
          <p className="max-w-lg mx-auto text-sm" style={{ color: px.textSoft }}>
            100 dessins sur le thème du camping et de l'aventure ! 
            Choisis un coloriage, sélectionne tes couleurs et amuse-toi ! 🖍️
          </p>

          <Button
            variant="ghost"
            className="mt-3 rounded-xl font-semibold"
            onClick={() => navigate("/kids")}
            style={{ color: px.orange }}
          >
            ← Retour aux P'tits Nomades
          </Button>
        </motion.div>

        {/* Element Filters */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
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
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-bold transition-all"
                style={{
                  background: isActive
                    ? `linear-gradient(135deg, ${info.bg}, hsl(35, 60%, 92%))`
                    : "rgba(255, 255, 255, 0.75)",
                  color: info.text,
                  border: isActive ? `2.5px solid ${info.text}` : "1.5px solid rgba(255,255,255,0.6)",
                  boxShadow: isActive
                    ? "0 4px 16px rgba(180, 120, 60, 0.15)"
                    : "0 4px 12px rgba(180, 120, 60, 0.08)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <span>{info.emoji}</span>
                <span>{info.name}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Results count */}
        <p className="text-center text-sm mb-6 font-medium" style={{ color: px.textMuted }}>
          {filteredPages.length} coloriage{filteredPages.length > 1 ? "s" : ""}
        </p>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredPages.map((page, i) => {
            const elInfo = ELEMENT_COLORS[page.element];
            return (
              <motion.button
                key={page.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.02 }}
                whileHover={{ scale: 1.05, y: -4 }}
                onClick={() => setSelectedPage(page)}
                className="group rounded-3xl p-3.5 text-left transition-all"
                style={{
                  background: "rgba(255, 255, 255, 0.8)",
                  border: "1.5px solid rgba(255,255,255,0.7)",
                  boxShadow: "0 6px 24px rgba(180, 120, 60, 0.1)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <div
                  className="aspect-square rounded-2xl mb-2.5 flex items-center justify-center overflow-hidden"
                  style={{ background: "hsl(40, 50%, 96%)" }}
                >
                  <img
                    src={page.image}
                    alt={page.title}
                    className="w-full h-full object-contain p-1"
                    loading="lazy"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-lg">{page.emoji}</span>
                  <span className="text-xs font-bold truncate" style={{ color: px.text }}>
                    {page.title}
                  </span>
                </div>

                <span
                  className="inline-block mt-1.5 text-[10px] px-2.5 py-0.5 rounded-full font-bold"
                  style={{ background: elInfo.bg, color: elInfo.text }}
                >
                  {elInfo.name}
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
