import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const questSteps = [
  { emoji: "🌬️", name: "Vent", desc: "Observe le monde autour de toi", unlocked: true },
  { emoji: "🌊", name: "Eau", desc: "Apprends à t'adapter", unlocked: false },
  { emoji: "🪨", name: "Pierre", desc: "Deviens fiable et solide", unlocked: false },
  { emoji: "🔥", name: "Feu", desc: "Ose l'aventure !", unlocked: false },
  { emoji: "⭐", name: "Étoiles", desc: "Deviens un vrai Nomade", unlocked: false },
];

export const KidsLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(180deg, hsl(45, 80%, 95%) 0%, hsl(180, 40%, 92%) 50%, hsl(250, 40%, 92%) 100%)"
    }}>
      <div className="max-w-lg mx-auto px-4 py-10 sm:py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-10"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="text-7xl sm:text-8xl mb-4"
          >
            🏕️
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2"
            style={{ color: "hsl(25, 60%, 30%)" }}
          >
            Les P'tits Nomades
          </h1>
          <p className="text-base text-muted-foreground max-w-sm mx-auto">
            Une quête épique attend tes enfants.<br />
            <span className="font-semibold">Fini le « On arrive quand ? »</span>
          </p>
        </motion.div>

        {/* Visual Quest Path Preview */}
        <div className="relative mb-10">
          {questSteps.map((step, i) => {
            const isLeft = i % 2 === 0;
            return (
              <motion.div
                key={step.name}
                initial={{ opacity: 0, x: isLeft ? -30 : 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.15 }}
                className="relative flex items-center gap-4 mb-2"
                style={{ justifyContent: isLeft ? "flex-start" : "flex-end" }}
              >
                {/* Connector line */}
                {i < questSteps.length - 1 && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full w-0.5 h-6"
                    style={{ background: step.unlocked ? "hsl(var(--primary))" : "hsl(var(--muted-foreground) / 0.2)" }}
                  />
                )}

                <div className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-md transition-all ${
                  step.unlocked
                    ? "bg-white border-2 border-primary/30"
                    : "bg-muted/60 opacity-60"
                }`}
                  style={{ maxWidth: "75%" }}
                >
                  <div className={`text-3xl ${step.unlocked ? "" : "grayscale"}`}>
                    {step.unlocked ? step.emoji : "🔒"}
                  </div>
                  <div>
                    <div className="font-bold text-sm">{step.name}</div>
                    <div className="text-xs text-muted-foreground">{step.desc}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-3 mb-10">
          {[
            { emoji: "🎯", label: "Missions" },
            { emoji: "🏅", label: "Badges" },
            { emoji: "🎨", label: "Coloriages" },
          ].map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
            >
              <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-1">{f.emoji}</div>
                  <div className="text-xs font-bold">{f.label}</div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="text-center space-y-3"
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
            className="w-full"
            onClick={() => navigate("/kids/coloriages")}
          >
            🎨 Découvrir les 40 coloriages gratuits
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
