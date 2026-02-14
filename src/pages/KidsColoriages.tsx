import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ColoringCanvas from "@/components/kids/ColoringCanvas";
import { COLORING_PAGES, ELEMENT_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";

const ELEMENT_FILTERS = ["all", "camping", "vent", "eau", "pierre", "feu", "etoiles"] as const;

const KidsColoriages = () => {
  const navigate = useNavigate();
  const [selectedPage, setSelectedPage] = useState<ColoringPage | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filteredPages = filter === "all"
    ? COLORING_PAGES
    : COLORING_PAGES.filter(p => p.element === filter);

  if (selectedPage) {
    return (
      <div className="min-h-screen" style={{
        background: "linear-gradient(180deg, hsl(45, 80%, 95%) 0%, hsl(199, 60%, 95%) 100%)"
      }}>
        <Navbar />
        <main className="container mx-auto px-4 py-6 pt-20">
          <ColoringCanvas page={selectedPage} onBack={() => setSelectedPage(null)} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(180deg, hsl(45, 80%, 95%) 0%, hsl(199, 60%, 95%) 100%)"
    }}>
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="text-5xl mb-3">🎨</div>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2"
            style={{ color: "hsl(25, 70%, 35%)", fontFamily: "'Nunito', cursive, sans-serif" }}
          >
            Mes Coloriages
          </h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            40 dessins sur le thème du camping et de l'aventure ! 
            Choisis un coloriage, sélectionne tes couleurs et amuse-toi ! 🖍️
          </p>

          <Button variant="ghost" className="mt-3" onClick={() => navigate("/kids")}>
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
              <button
                key={el}
                onClick={() => setFilter(el)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all"
                style={{
                  background: isActive ? info.bg : "white",
                  color: info.text,
                  border: `2px solid ${isActive ? info.text : "transparent"}`,
                  boxShadow: isActive ? "0 2px 8px rgba(0,0,0,0.1)" : "none",
                }}
              >
                <span>{info.emoji}</span>
                <span>{info.name}</span>
              </button>
            );
          })}
        </div>

        {/* Results count */}
        <p className="text-center text-sm text-muted-foreground mb-6">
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
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedPage(page)}
                className="group bg-white rounded-2xl p-3 shadow-md hover:shadow-xl transition-all duration-200 border-2 hover:scale-105 text-left"
                style={{ borderColor: elInfo.bg }}
              >
                {/* Mini preview */}
                <div className="aspect-square bg-muted/30 rounded-xl mb-2 flex items-center justify-center overflow-hidden">
                  <svg viewBox={page.viewBox} className="w-full h-full p-2">
                    {page.regions.map((region) => (
                      <path
                        key={region.id}
                        d={region.d}
                        fill="white"
                        stroke="hsl(0, 0%, 70%)"
                        strokeWidth="2"
                        strokeLinejoin="round"
                      />
                    ))}
                  </svg>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-lg">{page.emoji}</span>
                  <span className="text-xs font-semibold truncate" style={{ color: elInfo.text }}>
                    {page.title}
                  </span>
                </div>

                <Badge
                  variant="secondary"
                  className="mt-1 text-[10px] px-2 py-0"
                  style={{ background: elInfo.bg, color: elInfo.text }}
                >
                  {elInfo.name}
                </Badge>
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
