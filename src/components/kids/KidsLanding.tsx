import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import heroImg from "@/assets/kids-quest-hero.png";

const questSteps = [
  { emoji: "🌬️", name: "Vent", desc: "Observe le monde autour de toi" },
  { emoji: "🌊", name: "Eau", desc: "Apprends à t'adapter" },
  { emoji: "🪨", name: "Pierre", desc: "Deviens fiable et solide" },
  { emoji: "🔥", name: "Feu", desc: "Ose l'aventure !" },
  { emoji: "⭐", name: "Étoiles", desc: "Deviens un vrai Nomade" },
];

export const KidsLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[hsl(45,80%,96%)]">
      {/* Hero image section */}
      <div className="relative w-full overflow-hidden">
        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <img
            src={heroImg}
            alt="Les P'tits Nomades - Aventure en camping-car"
            className="w-full h-auto object-cover"
            style={{ maxHeight: "420px", objectPosition: "center" }}
          />
          {/* Gradient overlay at the bottom for smooth transition */}
          <div
            className="absolute inset-x-0 bottom-0 h-32"
            style={{
              background: "linear-gradient(to top, hsl(45, 80%, 96%) 0%, transparent 100%)",
            }}
          />
        </motion.div>
      </div>

      <div className="max-w-md mx-auto px-5 -mt-10 relative z-10 pb-16">
        {/* Title block */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-8"
        >
          <h1
            className="text-3xl sm:text-4xl font-extrabold tracking-tight"
            style={{ color: "hsl(25, 55%, 28%)" }}
          >
            Les P'tits Nomades
          </h1>
          <p className="text-base text-muted-foreground mt-2 max-w-xs mx-auto leading-relaxed">
            Transforme ton voyage en <span className="font-bold text-foreground">quête épique</span>.
            <br />
            Fini le « On arrive quand ? »
          </p>
        </motion.div>

        {/* Quest path preview */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="relative mb-10"
        >
          {/* Vertical line */}
          <div
            className="absolute left-6 top-4 bottom-4 w-0.5 rounded-full"
            style={{ background: "hsl(25, 40%, 80%)" }}
          />

          {questSteps.map((step, i) => (
            <motion.div
              key={step.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.12 }}
              className="relative flex items-center gap-4 py-2.5"
            >
              {/* Node circle */}
              <div
                className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center text-xl shrink-0 shadow-md ${
                  i === 0
                    ? "bg-white ring-2 ring-primary/40"
                    : "bg-white/80"
                }`}
              >
                {i === 0 ? step.emoji : (
                  <span className="opacity-40 text-lg">🔒</span>
                )}
              </div>

              {/* Label */}
              <div className={`${i === 0 ? "" : "opacity-50"}`}>
                <div className="font-bold text-sm" style={{ color: "hsl(25, 50%, 30%)" }}>
                  {step.name}
                </div>
                <div className="text-xs text-muted-foreground">{step.desc}</div>
              </div>

              {/* Active indicator */}
              {i === 0 && (
                <motion.div
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="ml-auto text-primary font-bold text-xs flex items-center gap-1"
                >
                  C'est ici ! <span>▶</span>
                </motion.div>
              )}
            </motion.div>
          ))}

          {/* Trophy at end */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2 }}
            className="relative flex items-center gap-4 py-2.5 opacity-40"
          >
            <div className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center text-xl bg-gradient-to-br from-amber-100 to-yellow-200 shadow-md shrink-0">
              🏆
            </div>
            <div>
              <div className="font-bold text-sm" style={{ color: "hsl(25, 50%, 30%)" }}>
                Maître Nomade
              </div>
              <div className="text-xs text-muted-foreground">Termine tous les éléments</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex justify-center gap-3 mb-8"
        >
          {[
            { emoji: "🎯", label: "Missions" },
            { emoji: "🏅", label: "Badges" },
            { emoji: "🎨", label: "40 coloriages" },
          ].map((f) => (
            <div
              key={f.label}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white shadow-sm text-xs font-medium"
              style={{ color: "hsl(25, 50%, 30%)" }}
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
          transition={{ delay: 1.1 }}
          className="space-y-3"
        >
          <Button
            size="lg"
            className="w-full h-14 text-lg rounded-2xl shadow-lg"
            onClick={() => navigate("/auth")}
          >
            Commencer la quête 🚀
          </Button>
          <Button
            variant="ghost"
            className="w-full text-muted-foreground"
            onClick={() => navigate("/kids/coloriages")}
          >
            🎨 Découvrir les 40 coloriages gratuits
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
