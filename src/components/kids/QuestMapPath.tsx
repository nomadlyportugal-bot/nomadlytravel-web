import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

interface Mission {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xp_reward: number;
}

interface Props {
  missions: Mission[];
  completedIds: Set<string>;
  scene: { accent: string; accentGlow: string; skyTop: string };
  selectedMission: string | null;
  onSelectMission: (id: string | null) => void;
  onValidateMission?: (missionId: string, xpReward: number) => void;
  isValidating?: boolean;
}

export const QuestMapPath = ({
  missions,
  completedIds,
  scene,
  selectedMission,
  onSelectMission,
  onValidateMission,
  isValidating,
}: Props) => {
  if (missions.length === 0) return null;

  return (
    <div className="relative py-4">
      {/* Winding decorative line — hand drawn style */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minHeight: `${missions.length * 100}px` }}>
        <motion.path
          d={missions.reduce((acc, _, i) => {
            const y = 40 + i * 100;
            const x = 50 + (i % 2 === 0 ? 15 : -15);
            return i === 0 ? `M ${x}% ${y}` : `${acc} Q ${50 + (i % 2 === 0 ? -10 : 10)}% ${y - 50}, ${x}% ${y}`;
          }, "")}
          fill="none"
          stroke={scene.accent}
          strokeWidth="6"
          strokeDasharray="12 12"
          strokeLinecap="round"
          className="opacity-30"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: "easeInOut" }}
        />
      </svg>

      {/* Mission nodes — winding placement */}
      <div className="relative space-y-0" style={{ minHeight: `${missions.length * 100}px` }}>
        {missions.map((mission, i) => {
          const done = completedIds.has(mission.id);
          const prevDone = i === 0 || completedIds.has(missions[i - 1].id);
          const isUnlocked = done || prevDone;
          const isSelected = selectedMission === mission.id;

          // Calculate horizontal offset for winding effect
          const xOffset = i % 2 === 0 ? "15%" : "-15%";

          return (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1, type: "spring" }}
              className="absolute left-1/2 flex flex-col items-center"
              style={{
                top: `${40 + i * 100}px`,
                transform: `translateX(calc(-50% + ${xOffset}))`
              }}
            >
              {/* Node circle */}
              <div className="relative z-10">
                {isUnlocked && !done && (
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: scene.accentGlow }}
                  />
                )}

                <motion.button
                  whileHover={isUnlocked ? { scale: 1.1, rotate: 5 } : {}}
                  whileTap={isUnlocked ? { scale: 0.9 } : {}}
                  onClick={() => isUnlocked && onSelectMission(isSelected ? null : mission.id)}
                  className="w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-xl relative overflow-hidden"
                  style={{
                    background: done
                      ? "radial-gradient(circle at 30% 30%, #4ade80, #16a34a)"
                      : isUnlocked
                        ? `radial-gradient(circle at 30% 30%, ${scene.accent}, ${scene.accent}dd)`
                        : "linear-gradient(135deg, #cbd5e1, #94a3b8)",
                    border: "4px solid white",
                    boxShadow: done
                      ? "0 8px 20px rgba(22,163,74,0.4)"
                      : isUnlocked
                        ? `0 8px 20px ${scene.accentGlow}`
                        : "none",
                  }}
                >
                  {/* Glass reflection effect */}
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />

                  {!isUnlocked ? "🔒" : done ? "✅" : mission.emoji}
                </motion.button>

                {/* Mission Label — curved flag style */}
                <div className="absolute top-0 left-full ml-3 whitespace-nowrap">
                  <div
                    className="px-3 py-1 rounded-lg shadow-md text-[10px] font-black uppercase tracking-wider origin-left"
                    style={{
                      background: "white",
                      color: done ? "#16a34a" : "#4b5563",
                      transform: `rotate(${i % 2 === 0 ? '-5deg' : '5deg'})`,
                      border: "2px solid #f3f4f6"
                    }}
                  >
                    {mission.title}
                  </div>
                </div>
              </div>

              {/* XP Star floating underneath */}
              {(done || isUnlocked) && (
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="mt-1 flex items-center justify-center gap-0.5 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-200">
                  <span className="text-[10px]">⭐</span>
                  <span className="text-[10px] font-black text-amber-700">{mission.xp_reward}</span>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Selected mission detail popover */}
      <AnimatePresence>
        {selectedMission && (
          <SelectedMissionDetail
            mission={missions.find((m) => m.id === selectedMission)!}
            done={completedIds.has(selectedMission)}
            isUnlocked={true}
            scene={scene}
            onClose={() => onSelectMission(null)}
            onValidate={onValidateMission}
            isValidating={isValidating}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

function SelectedMissionDetail({
  mission,
  done,
  isUnlocked,
  scene,
  onClose,
  onValidate,
  isValidating,
}: {
  mission: { id: string; emoji: string; title: string; description: string; xp_reward: number };
  done: boolean;
  isUnlocked: boolean;
  scene: { accent: string };
  onClose: () => void;
  onValidate?: (missionId: string, xpReward: number) => void;
  isValidating?: boolean;
}) {
  if (!mission) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xs rounded-[2rem] p-8 bg-[#FDF6E3] shadow-2xl text-center relative overflow-hidden border-8 border-[#A0722A]"
      >
        {/* Parchment texture */}
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/parchment.png")' }} />

        {/* Hand-drawn circle around emoji */}
        <div className="relative mb-4">
          <div className="absolute inset-0 border-4 border-amber-800/20 rounded-full scale-110 -rotate-3" />
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-6xl relative z-10"
          >
            {mission.emoji}
          </motion.div>
        </div>

        <h3 className="font-black text-xl text-[#4A3728] uppercase tracking-tight">{mission.title}</h3>
        <p className="text-sm text-[#7A5518] mt-3 leading-relaxed font-bold italic px-2">"{mission.description}"</p>

        <div className="mt-6 inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-amber-100 border-2 border-amber-300 shadow-inner">
          <span className="text-lg">⭐</span>
          <span className="text-lg font-black text-amber-800">+{mission.xp_reward} XP</span>
        </div>

        {done ? (
          <div className="mt-6 p-4 bg-green-100 rounded-2xl border-2 border-green-300">
            <span className="text-lg font-black text-green-700">✓ AVENTURE RÉUSSIE !</span>
          </div>
        ) : isUnlocked && onValidate ? (
          <Button
            onClick={() => onValidate(mission.id, mission.xp_reward)}
            disabled={isValidating}
            className="w-full mt-6 h-14 rounded-2xl font-black text-white text-lg border-0 shadow-[0_6px_0_#15803d] bg-[#22c55e] hover:translate-y-[2px] hover:shadow-[0_4px_0_#15803d] active:translate-y-[6px] active:shadow-none transition-all"
          >
            {isValidating ? "CHARGEMENT..." : "VALIDER LA MISSION !"}
          </Button>
        ) : null}

        <button
          onClick={onClose}
          className="mt-6 text-xs font-black text-amber-900/40 hover:text-amber-900/60 uppercase tracking-widest"
        >
          [ Fermer la carte ]
        </button>
      </motion.div>
    </motion.div>
  );
}
