import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

const elements = [
  { emoji: "🌬️", name: "Vent" },
  { emoji: "🌊", name: "Eau" },
  { emoji: "🪨", name: "Pierre" },
  { emoji: "🔥", name: "Feu" },
  { emoji: "⭐", name: "Étoiles" },
];

const KidsQuestPromo = () => {
  const navigate = useNavigate();

  return (
    <section className="py-16 sm:py-24 bg-gradient-to-b from-background to-accent/10">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <Badge variant="secondary" className="mb-4 text-sm px-4 py-1.5">
            🎉 Nouveauté
          </Badge>

          <div className="text-5xl sm:text-6xl mb-5">🏕️</div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-4">
            Les P'tits Nomades
          </h2>

          <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-6 leading-relaxed">
            Fini le « On arrive quand ? » ! Transformez chaque trajet en aventure 
            avec des missions ludiques adaptées à l'âge de vos enfants. 
            Ils explorent, apprennent et collectionnent des badges… pendant que vous 
            profitez du voyage en toute sérénité. 🚐✨
          </p>

          {/* Elements preview */}
          <div className="flex justify-center gap-3 sm:gap-5 mb-8">
            {elements.map((el, i) => (
              <motion.div
                key={el.name}
                initial={{ opacity: 0, scale: 0.5 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex flex-col items-center gap-1"
              >
                <span className="text-3xl sm:text-4xl">{el.emoji}</span>
                <span className="text-xs text-muted-foreground font-medium">{el.name}</span>
              </motion.div>
            ))}
          </div>

          <Button
            size="lg"
            className="text-base h-12 px-8"
            onClick={() => navigate("/kids")}
          >
            Découvrir Les P'tits Nomades 🚀
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default KidsQuestPromo;
