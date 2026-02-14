import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import kidsCover from "@/assets/kids-cover.png";

const features = [
  { emoji: "🎯", text: "Des missions adaptées à chaque âge" },
  { emoji: "🏅", text: "Des badges à collectionner" },
  { emoji: "🎨", text: "40 coloriages sur le thème du voyage" },
  { emoji: "🗺️", text: "Une carte des terres à compléter" },
];

const KidsQuestPromo = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 overflow-hidden relative" style={{
      background: "linear-gradient(180deg, hsl(199, 89%, 88%) 0%, hsl(199, 89%, 94%) 40%, hsl(120, 40%, 90%) 100%)"
    }}>
      {/* Decorative clouds */}
      <div className="absolute top-6 left-[10%] text-4xl sm:text-5xl opacity-40 animate-[fade-in_2s_ease-out]">☁️</div>
      <div className="absolute top-16 right-[15%] text-3xl sm:text-4xl opacity-30 animate-[fade-in_3s_ease-out]">☁️</div>
      <div className="absolute top-10 left-[50%] text-2xl opacity-25">☁️</div>
      
      {/* Decorative stars */}
      <div className="absolute top-8 right-[8%] text-xl opacity-50">⭐</div>
      <div className="absolute bottom-12 left-[5%] text-lg opacity-40">🌟</div>

      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          {/* Badge Nouveauté */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-center mb-6"
          >
            <span className="inline-block px-5 py-2 rounded-full text-sm font-bold shadow-lg"
              style={{
                background: "linear-gradient(135deg, hsl(37, 90%, 55%), hsl(25, 95%, 55%))",
                color: "white",
                letterSpacing: "0.05em"
              }}
            >
              🎉 NOUVEAUTÉ
            </span>
          </motion.div>

          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            {/* Book cover image */}
            <motion.div
              initial={{ opacity: 0, x: -40, rotate: -3 }}
              whileInView={{ opacity: 1, x: 0, rotate: -2 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex-shrink-0"
            >
              <div className="relative">
                <img
                  src={kidsCover}
                  alt="Les P'tits Nomades - Livre d'aventures pour enfants"
                  className="w-64 sm:w-72 lg:w-80 rounded-2xl shadow-2xl"
                  style={{
                    transform: "rotate(-2deg)",
                    boxShadow: "8px 8px 30px rgba(0,0,0,0.25), -2px -2px 10px rgba(255,255,255,0.3)"
                  }}
                />
                {/* Sparkle effect */}
                <motion.div
                  animate={{ scale: [1, 1.3, 1], opacity: [0.6, 1, 0.6] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -top-3 -right-3 text-3xl"
                >
                  ✨
                </motion.div>
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }}
                  className="absolute -bottom-2 -left-2 text-2xl"
                >
                  🌟
                </motion.div>
              </div>
            </motion.div>

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex-1 text-center lg:text-left"
            >
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mb-3"
                style={{
                  color: "hsl(25, 70%, 35%)",
                  fontFamily: "'Nunito', 'Comic Sans MS', cursive, sans-serif",
                  textShadow: "1px 1px 0 rgba(255,255,255,0.5)"
                }}
              >
                Les P'tits Nomades
              </h2>

              <p className="text-lg sm:text-xl font-semibold mb-4"
                style={{ color: "hsl(25, 60%, 45%)" }}
              >
                Mon Aventure Nomadly 🚐
              </p>

              <p className="text-base sm:text-lg mb-6 leading-relaxed max-w-xl"
                style={{ color: "hsl(210, 20%, 30%)" }}
              >
                Fini le <strong>« On arrive quand ? »</strong> ! 
                Offrez à vos enfants un vrai compagnon de voyage : des missions magiques, 
                des coloriages, des badges à collectionner… 
                Ils s'amusent, explorent et apprennent pendant que vous profitez de la route. 🌄
              </p>

              {/* Feature pills */}
              <div className="flex flex-wrap gap-3 mb-8 justify-center lg:justify-start">
                {features.map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.08 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium shadow-sm"
                    style={{
                      background: "rgba(255,255,255,0.85)",
                      color: "hsl(210, 20%, 30%)",
                      backdropFilter: "blur(4px)"
                    }}
                  >
                    <span className="text-lg">{f.emoji}</span>
                    <span>{f.text}</span>
                  </motion.div>
                ))}
              </div>

              {/* Elements preview row */}
              <div className="flex gap-4 sm:gap-6 mb-8 justify-center lg:justify-start">
                {[
                  { emoji: "🌬️", name: "Vent", color: "hsl(199, 70%, 85%)" },
                  { emoji: "🌊", name: "Eau", color: "hsl(210, 70%, 85%)" },
                  { emoji: "🪨", name: "Pierre", color: "hsl(30, 30%, 85%)" },
                  { emoji: "🔥", name: "Feu", color: "hsl(15, 80%, 88%)" },
                  { emoji: "⭐", name: "Étoiles", color: "hsl(45, 80%, 88%)" },
                ].map((el, i) => (
                  <motion.div
                    key={el.name}
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.1, type: "spring" }}
                    className="flex flex-col items-center gap-1"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-md"
                      style={{ background: el.color }}
                    >
                      <span className="text-2xl sm:text-3xl">{el.emoji}</span>
                    </div>
                    <span className="text-xs font-bold" style={{ color: "hsl(25, 50%, 40%)" }}>
                      {el.name}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                <Button
                  size="lg"
                  className="text-base h-12 px-8 rounded-full font-bold shadow-lg"
                  style={{
                    background: "linear-gradient(135deg, hsl(25, 90%, 50%), hsl(37, 95%, 50%))",
                    border: "none",
                    color: "white"
                  }}
                  onClick={() => navigate("/kids")}
                >
                  Commencer l'aventure 🚀
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="text-base h-12 px-8 rounded-full font-bold"
                  style={{
                    background: "rgba(255,255,255,0.8)",
                    borderColor: "hsl(25, 60%, 60%)",
                    color: "hsl(25, 70%, 35%)"
                  }}
                  onClick={() => navigate("/kids/coloriages")}
                >
                  🎨 Voir les coloriages
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom grass decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-6 opacity-30"
        style={{ background: "linear-gradient(transparent, hsl(120, 35%, 75%))" }}
      />
    </section>
  );
};

export default KidsQuestPromo;
