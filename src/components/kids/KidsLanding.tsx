import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const elements = [
  { emoji: "🌬️", name: "Vent", desc: "Curiosité & observation", color: "from-sky-200 to-sky-100" },
  { emoji: "🌊", name: "Eau", desc: "Coopération & souplesse", color: "from-blue-200 to-blue-100" },
  { emoji: "🪨", name: "Pierre", desc: "Fiabilité & responsabilité", color: "from-amber-200 to-amber-100" },
  { emoji: "🔥", name: "Feu", desc: "Audace & initiative", color: "from-orange-200 to-red-100" },
  { emoji: "⭐", name: "Étoiles", desc: "Sagesse & mentorat", color: "from-yellow-200 to-yellow-100" },
];

export const KidsLanding = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 sm:py-20">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="text-6xl sm:text-8xl mb-6">🏕️</div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
          Les P'tits Nomades
        </h1>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Transformez chaque voyage en camping-car en une aventure extraordinaire 
          pour vos enfants. Missions, badges et découvertes les attendent !
        </p>
        <Button size="lg" className="text-lg h-14 px-8" onClick={() => navigate("/auth")}>
          Commencer l'aventure 🚀
        </Button>
      </motion.div>

      {/* Elements */}
      <div className="mb-16">
        <h2 className="text-2xl font-bold text-center mb-8">
          5 éléments à maîtriser
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {elements.map((el, i) => (
            <motion.div
              key={el.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className={`bg-gradient-to-br ${el.color} border-0 text-center`}>
                <CardContent className="p-4 sm:p-6">
                  <div className="text-4xl sm:text-5xl mb-2">{el.emoji}</div>
                  <h3 className="font-bold text-sm sm:text-base">{el.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{el.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="text-center mb-16">
        <h2 className="text-2xl font-bold mb-8">Comment ça marche ?</h2>
        <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
          {[
            { emoji: "👶", title: "Créez un profil", desc: "Ajoutez vos enfants avec un avatar fun" },
            { emoji: "🎯", title: "Missions quotidiennes", desc: "Des défis adaptés à leur âge et environnement" },
            { emoji: "🏆", title: "Gagnez des badges", desc: "Progressez à travers les 5 éléments" },
          ].map((step, i) => (
            <Card key={i} className="border-dashed">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-3">{step.emoji}</div>
                <h3 className="font-bold mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Coloring section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-16"
      >
        <Card className="overflow-hidden border-0 shadow-lg bg-gradient-to-br from-amber-50 to-sky-50">
          <CardContent className="p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-6">
            <div className="flex-1 text-center sm:text-left">
              <Badge className="mb-3 bg-pink-100 text-pink-700 border-pink-200">🎨 Nouveauté</Badge>
              <h2 className="text-2xl font-bold mb-2">40 coloriages pour s'amuser !</h2>
              <p className="text-muted-foreground mb-4">
                Camping-cars, animaux, volcans, fusées… Vos enfants colorient directement sur l'écran, 
                sans salir la table du camping-car ! 🖍️
              </p>
              <Button size="lg" onClick={() => navigate("/kids/coloriages")} className="gap-2">
                🎨 Découvrir les coloriages
              </Button>
            </div>
            <div className="grid grid-cols-3 gap-2 shrink-0">
              {["🚐", "🐬", "🌋", "🐉", "🏰", "🪐"].map((emoji, i) => (
                <div key={i} className="w-14 h-14 rounded-xl bg-white shadow flex items-center justify-center text-2xl">
                  {emoji}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* CTA */}
      <div className="text-center">
        <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-0">
          <CardContent className="p-8 sm:p-12">
            <div className="text-4xl mb-4">🌟</div>
            <h2 className="text-2xl font-bold mb-3">Prêt pour l'aventure ?</h2>
            <p className="text-muted-foreground mb-6">
              3 quêtes gratuites pour commencer. Accès illimité avec votre abonnement Nomadly.
            </p>
            <Button size="lg" onClick={() => navigate("/auth")}>
              Créer un compte gratuit
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
