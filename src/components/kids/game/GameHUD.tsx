import { motion } from "framer-motion";

interface GameHUDProps {
  score: number;
  bestScore: number;
  lives: number;
}

export default function GameHUD({ score, bestScore, lives }: GameHUDProps) {
  return (
    <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none p-4">
      <div className="flex justify-between items-start max-w-[500px] mx-auto">
        {/* Score */}
        <motion.div
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-black/40 backdrop-blur-sm rounded-2xl px-4 py-2 text-white"
        >
          <div className="text-xs font-bold uppercase tracking-wider opacity-70">Score</div>
          <div className="text-2xl font-black tabular-nums">{score}</div>
        </motion.div>

        {/* Lives */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-black/40 backdrop-blur-sm rounded-2xl px-4 py-2 text-white flex gap-1"
        >
          {[...Array(3)].map((_, i) => (
            <span key={i} className={`text-xl ${i < lives ? "opacity-100 scale-110" : "opacity-20 grayscale"} transition-all`}>
              ❤️
            </span>
          ))}
        </motion.div>

        {/* Best Score */}
        <motion.div
          initial={{ x: 50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="bg-black/40 backdrop-blur-sm rounded-2xl px-4 py-2 text-white text-right"
        >
          <div className="text-xs font-bold uppercase tracking-wider opacity-70">⭐ Record</div>
          <div className="text-lg font-black tabular-nums text-yellow-300">{bestScore}</div>
        </motion.div>
      </div>
    </div>
  );
}
