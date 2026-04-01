import { useState, useCallback, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import EndlessRunnerGame from "@/components/kids/game/EndlessRunnerGame";
import EcoNomaEngine from "@/components/kids/game/EcoNomaEngine";
import GameHUD from "@/components/kids/game/GameHUD";
import GameOverScreen from "@/components/kids/game/GameOverScreen";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Play, Globe, Sparkles, X, Target, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export type GameState = "title" | "playing" | "gameover";

const SCORE_KEYS: Record<string, string> = {
  "noma-run": "noma-run-best-score",
  "eco-noma": "eco-noma-best-score"
};

export default function KidsGame() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate(); // Initialized useNavigate
  const gameType = searchParams.get("game") || "noma-run";
  
  const [gameState, setGameState] = useState<GameState>("title");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [finalScore, setFinalScore] = useState(0);
  
  const scoreKey = SCORE_KEYS[gameType] || SCORE_KEYS["noma-run"];
  const [bestScore, setBestScore] = useState(() => {
    return parseInt(localStorage.getItem(scoreKey) || "0", 10);
  });
  const [isNewRecord, setIsNewRecord] = useState(false);

  const gameConfig = useMemo(() => {
    if (gameType === "eco-noma") {
      return {
        title: "Eco Noma",
        subtitle: "Nettoie la plage et sauve la planète ! 🌊",
        icon: "♻️",
        color: "from-green-400 to-emerald-600",
        engine: EcoNomaEngine
      };
    }
    return {
      title: "Noma Run",
      subtitle: "Esquive les obstacles, collecte les étoiles !",
      icon: "🚐",
      color: "from-orange-500 to-red-600",
      engine: EndlessRunnerGame
    };
  }, [gameType]);

  const handlePlay = () => {
    setScore(0);
    setLives(3);
    setIsNewRecord(false);
    setGameState("playing");
  };

  const handleGameOver = useCallback((endScore: number) => {
    setFinalScore(endScore);
    const currentBest = parseInt(localStorage.getItem(scoreKey) || "0", 10);
    if (endScore > currentBest) {
      localStorage.setItem(scoreKey, endScore.toString());
      setBestScore(endScore);
      setIsNewRecord(true);
    } else {
      setIsNewRecord(false);
    }
    setGameState("gameover");
  }, [scoreKey]);

  const handleScoreUpdate = useCallback((newScore: number) => {
    setScore(newScore);
  }, []);

  const GameEngine = gameConfig.engine;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 flex flex-col items-center justify-center p-4 relative overflow-hidden">

      {/* Back button */}
      <div className="absolute top-4 left-4 z-50">
        <Link to="/kids">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              variant="outline"
              className="rounded-full bg-white/90 backdrop-blur-md border-2 border-amber-900/20 text-amber-900 font-bold hover:bg-white px-4 py-5"
            >
              <ArrowLeft className="w-5 h-5 mr-1" />
              QG
            </Button>
          </motion.div>
        </Link>
      </div>

      {/* Exit Button - Always visible on top */}
      <div className="absolute top-4 right-4 z-[200]">
        <button 
          onClick={() => navigate('/kids')}
          className="w-12 h-12 bg-black/40 hover:bg-black/60 backdrop-blur rounded-full flex items-center justify-center text-white transition-all transform hover:scale-110 active:scale-90 shadow-2xl"
        >
          <X size={24} />
        </button>
      </div>

      <div className="relative w-full max-w-[500px] max-h-[750px] h-[calc(100vh-3rem)] mx-auto">
        {/* Title Screen */}

        {/* Title Screen */}
        {gameState === "title" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-b from-sky-400 via-sky-300 to-amber-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Animated background elements */}
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute text-white/30 text-6xl select-none"
                style={{ top: `${10 + i * 15}%`, left: `${-20 + i * 25}%` }}
                animate={{ x: [0, 100, 0] }}
                transition={{ duration: 15 + i * 5, repeat: Infinity, ease: "easeInOut" }}
              >
                {gameType === "eco-noma" ? "🌊" : "☁️"}
              </motion.div>
            ))}

            {/* Title Section */}
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 100 }}
              className="text-center mb-8 relative z-10"
            >
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="text-7xl mb-4"
              >
                {gameConfig.icon}
              </motion.div>
              <h1 className={`text-5xl font-black bg-gradient-to-br ${gameConfig.color} bg-clip-text text-transparent tracking-tight drop-shadow-sm`}>
                {gameConfig.title}
              </h1>
              <p className="text-amber-800/70 font-bold mt-2 text-sm px-6">
                {gameConfig.subtitle}
              </p>
            </motion.div>

            {/* Best score */}
            {bestScore > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3, type: "spring" }}
                className="bg-white/60 backdrop-blur-sm rounded-2xl px-6 py-3 mb-6 text-center"
              >
                <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">⭐ Meilleur Score</div>
                <div className="text-2xl font-black text-amber-900">{bestScore}</div>
              </motion.div>
            )}

            {/* Play button */}
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Button
                onClick={handlePlay}
                className={`h-16 px-12 rounded-full font-black text-xl bg-gradient-to-b ${gameType === 'eco-noma' ? 'from-green-400 to-green-600' : 'from-orange-400 to-orange-600'} hover:opacity-90 text-white border-b-[6px] border-black/20 active:border-b-0 active:translate-y-[6px] transition-all shadow-xl uppercase tracking-wider`}
              >
                <Play className="w-6 h-6 mr-2 fill-current" />
                Jouer !
              </Button>
            </motion.div>

            {/* Controls help */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-8 text-center text-xs text-amber-800/50 font-medium max-w-[280px]"
            >
              <p>📱 Touche l'écran pour sauter</p>
              <p className="mt-1">⌨️ Espace / Flèche Haut</p>
            </motion.div>
          </motion.div>
        )}

        {/* Game Engine */}
        <GameEngine
          gameState={gameState}
          onGameOver={handleGameOver}
          onScoreUpdate={handleScoreUpdate}
          onLivesUpdate={setLives}
          onStateChange={setGameState}
          onExit={() => navigate('/kids')} // Added onExit prop
        />

        {/* Game Header / HUD - Hide for Eco Noma as it has its own HUD */}
        {gameState === "playing" && gameType !== 'eco-noma' && (
          <GameHUD score={score} bestScore={bestScore} lives={lives} />
        )}

        {/* Game Over Screen */}
        {gameState === "gameover" && (
          <GameOverScreen
            score={finalScore}
            bestScore={bestScore}
            isNewRecord={isNewRecord}
            onReplay={handlePlay}
            onQuit={() => setGameState("title")}
          />
        )}
      </div>
    </div>
  );
}
