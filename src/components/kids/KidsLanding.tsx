import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import heroImg from "@/assets/kids-quest-hero.png";
import treasureMap from "@/assets/kids-treasure-map.png";

const questSteps = [
  { emoji: "🌬️", name: "Vent", desc: "Observe le monde autour de toi", top: "4%", left: "22%" },
  { emoji: "🌊", name: "Eau", desc: "Apprends à t'adapter", top: "22%", left: "58%" },
  { emoji: "🪨", name: "Pierre", desc: "Deviens fiable et solide", top: "42%", left: "18%" },
  { emoji: "🔥", name: "Feu", desc: "Ose l'aventure !", top: "60%", left: "55%" },
  { emoji: "⭐", name: "Étoiles", desc: "Deviens un vrai Nomade", top: "78%", left: "25%" },
];

export const KidsLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[hsl(30,30%,18%)]">
      {/* Hero image */}
      <div className="relative w-full overflow-hidden">
        <motion.img
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          src={heroImg}
          alt="Les P'tits Nomades"
          className="w-full h-auto object-cover"
          style={{ maxHeight: "360px", objectPosition: "center 40%" }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28"
          style={{ background: "linear-gradient(to top, hsl(30,30%,18%) 0%, transparent 100%)" }}
        />
        {/* Title overlay */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="absolute inset-x-0 bottom-4 text-center z-10"
        >
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-lg">
            Les P'tits Nomades
          </h1>
          <p className="text-sm text-white/80 mt-1 drop-shadow">
            Transforme ton voyage en <span className="font-bold text-amber-300">quête épique</span> !
          </p>
        </motion.div>
      </div>

      {/* Treasure Map Section */}
      <div className="max-w-md mx-auto px-4 pt-4 pb-8">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-amber-300/80 text-xs font-bold uppercase tracking-[0.2em] mb-3"
        >
          🗺️ La Carte de ta Quête
        </motion.p>

        {/* Map container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-amber-800/40"
          style={{ aspectRatio: "1/2" }}
        >
          {/* Map background */}
          <img
            src={treasureMap}
            alt="Carte au trésor"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Quest nodes on the map */}
          {questSteps.map((step, i) => (
            <motion.div
              key={step.name}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.15, type: "spring", stiffness: 200 }}
              className="absolute z-10 cursor-pointer"
              style={{ top: step.top, left: step.left }}
              onClick={() => navigate(i === 0 ? "/auth" : "/auth")}
            >
              <div className="relative group">
                {/* Glow ring for first node */}
                {i === 0 && (
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -inset-2 rounded-full bg-amber-400/40"
                  />
                )}

                {/* Node circle */}
                <div
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-2xl shadow-xl border-3 ${
                    i === 0
                      ? "bg-gradient-to-br from-amber-100 to-amber-50 border-amber-400 ring-2 ring-amber-300/50"
                      : "bg-white/90 border-stone-300 opacity-70"
                  }`}
                >
                  {i === 0 ? step.emoji : <span className="text-lg">🔒</span>}
                </div>

                {/* Label */}
                <div
                  className={`absolute left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap text-center ${
                    i === 0 ? "" : "opacity-60"
                  }`}
                >
                  <div
                    className="font-extrabold text-xs px-2 py-0.5 rounded-full inline-block"
                    style={{
                      background: i === 0 ? "hsl(30, 80%, 25%)" : "hsl(30, 20%, 30%)",
                      color: i === 0 ? "hsl(45, 90%, 85%)" : "hsl(40, 30%, 70%)",
                      textShadow: "0 1px 2px rgba(0,0,0,0.3)",
                    }}
                  >
                    {step.name}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Final trophy */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6, type: "spring" }}
            className="absolute z-10"
            style={{ top: "92%", left: "65%", transform: "translate(-50%, -50%)" }}
          >
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center text-2xl shadow-xl border-3 border-yellow-400 opacity-50">
              🏆
            </div>
            <div className="text-center mt-1">
              <span
                className="font-extrabold text-[10px] px-2 py-0.5 rounded-full inline-block"
                style={{ background: "hsl(40, 70%, 25%)", color: "hsl(45, 90%, 80%)" }}
              >
                Maître Nomade
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex justify-center gap-2.5 mt-6 mb-6"
        >
          {[
            { emoji: "🎯", label: "Missions" },
            { emoji: "🏅", label: "Badges" },
            { emoji: "🎨", label: "40 coloriages" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
              style={{
                background: "hsl(35, 50%, 22%)",
                color: "hsl(45, 80%, 80%)",
                border: "1px solid hsl(35, 40%, 30%)",
              }}
            >
              <span>{f.emoji}</span>
              <span>{f.label}</span>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="space-y-3"
        >
          <Button
            size="lg"
            className="w-full h-14 text-lg rounded-2xl shadow-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white border-0 font-bold"
            onClick={() => navigate("/auth")}
          >
            Commencer la quête 🚀
          </Button>
          <Button
            variant="ghost"
            className="w-full text-amber-300/70 hover:text-amber-200 hover:bg-white/5"
            onClick={() => navigate("/kids/coloriages")}
          >
            🎨 Découvrir les 40 coloriages gratuits
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
