import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RotateCcw, Trophy } from "lucide-react";

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  isNewRecord: boolean;
  onReplay: () => void;
  onQuit: () => void;
}

export default function GameOverScreen({ score, bestScore, isNewRecord, onReplay, onQuit }: GameOverScreenProps) {
  const confettis = ["🎉", "⭐", "🌟", "✨", "🏅", "💫", "🎊", "🥳", "🚐", "🏆"];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm"
    >
      {/* Confetti */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {isNewRecord && confettis.map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl"
            initial={{ 
              x: Math.random() * 400, 
              y: -50,
              rotate: 0,
              opacity: 1
            }}
            animate={{ 
              y: 800,
              rotate: Math.random() * 720 - 360,
              opacity: [1, 1, 0]
            }}
            transition={{ 
              duration: 2 + Math.random() * 2, 
              delay: Math.random() * 0.5,
              repeat: Infinity,
              repeatDelay: Math.random() * 2,
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 15 }}
        className="bg-white rounded-[2rem] p-8 shadow-2xl text-center max-w-xs mx-4 relative"
      >
        {/* New Record badge */}
        {isNewRecord && (
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring" }}
            className="absolute -top-4 -right-4 bg-gradient-to-br from-yellow-400 to-orange-500 text-white font-black text-xs px-3 py-1.5 rounded-full shadow-lg rotate-12 uppercase tracking-wider"
          >
            Nouveau Record ! 🏆
          </motion.div>
        )}

        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="text-6xl mb-4"
        >
          {isNewRecord ? "🏆" : "🚐"}
        </motion.div>

        <h2 className="text-2xl font-black text-gray-800 mb-1">
          {isNewRecord ? "Incroyable !" : "Bien joué !"}
        </h2>

        <p className="text-gray-500 text-sm mb-6">
          Ton camping-car a parcouru un long chemin !
        </p>

        {/* Score display */}
        <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-4 mb-6 border-2 border-orange-200">
          <div className="text-sm font-bold text-orange-700 uppercase tracking-wider mb-1">Score</div>
          <div className="text-4xl font-black text-orange-600">{score}</div>
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-6">
          <Trophy className="w-4 h-4 text-yellow-500" />
          <span>Meilleur : <strong className="text-gray-700">{bestScore}</strong></span>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={onReplay}
            className="w-full h-14 rounded-2xl font-black text-lg bg-gradient-to-b from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all shadow-lg"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Rejouer !
          </Button>
          <Button
            onClick={onQuit}
            variant="ghost"
            className="w-full rounded-2xl text-gray-500 font-bold"
          >
            Retour au QG
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
