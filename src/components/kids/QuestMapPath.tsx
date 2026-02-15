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
      {/* Vertical glowing path line */}
      <div
        className="absolute left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full"
        style={{
          background: `linear-gradient(180deg, ${scene.accent}44, ${scene.accent}22)`,
          boxShadow: `0 0 12px ${scene.accentGlow}`,
        }}
      />

      {/* Mission nodes — alternating left/right */}
      <div className="space-y-4">
        {missions.map((mission, i) => {
          const done = completedIds.has(mission.id);
          const prevDone = i === 0 || completedIds.has(missions[i - 1].id);
          const isUnlocked = done || prevDone;
          const isSelected = selectedMission === mission.id;
          const isLeft = i % 2 === 0;

          return (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: "spring", stiffness: 120 }}
              className="relative flex items-center gap-3"
              style={{
                flexDirection: isLeft ? "row" : "row-reverse",
                paddingLeft: isLeft ? "0" : "0",
              }}
            >
              {/* Label side */}
              <div className="flex-1 min-w-0" style={{ textAlign: isLeft ? "right" : "left" }}>
                <span
                  className="inline-block text-xs font-bold px-3 py-1.5 rounded-xl shadow-sm max-w-full truncate"
                  style={{
                    background: done
                      ? "rgba(220, 252, 231, 0.95)"
                      : "rgba(255, 255, 255, 0.9)",
                    color: done ? "#16a34a" : "#374151",
                    backdropFilter: "blur(4px)",
                    border: done ? "1.5px solid #bbf7d0" : "1.5px solid #e5e7eb",
                  }}
                >
                  {mission.title}
                </span>
              </div>

              {/* Node circle — centered on the path */}
              <div className="relative shrink-0 z-10">
                {/* Pulse ring for active */}
                {isUnlocked && !done && (
                  <motion.div
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: scene.accentGlow }}
                  />
                )}

                <motion.button
                  whileHover={isUnlocked ? { scale: 1.15 } : {}}
                  whileTap={isUnlocked ? { scale: 0.9 } : {}}
                  onClick={() =>
                    isUnlocked && onSelectMission(isSelected ? null : mission.id)
                  }
                  className="w-14 h-14 rounded-full flex items-center justify-center text-xl shadow-lg relative"
                  style={{
                    background: done
                      ? "radial-gradient(circle, #4ade80, #22c55e)"
                      : isUnlocked
                      ? `radial-gradient(circle, ${scene.accent}ee, ${scene.accent})`
                      : "linear-gradient(135deg, #e2e8f0, #cbd5e1)",
                    border: done
                      ? "3px solid #16a34a"
                      : isUnlocked
                      ? `3px solid ${scene.accent}`
                      : "3px solid #94a3b8",
                    boxShadow: done
                      ? "0 4px 15px rgba(34,197,94,0.35)"
                      : isUnlocked
                      ? `0 4px 15px ${scene.accentGlow}`
                      : "0 2px 8px rgba(0,0,0,0.1)",
                  }}
                >
                  {!isUnlocked ? "🔒" : done ? "✅" : mission.emoji}
                </motion.button>

                {/* XP stars */}
                {(done || isUnlocked) && (
                  <div className="flex items-center justify-center gap-0.5 mt-1">
                    <span className="text-[10px]">⭐</span>
                    <span className="text-[10px] font-bold text-amber-600">
                      {mission.xp_reward}
                    </span>
                  </div>
                )}
              </div>

              {/* Empty space on the other side for balance */}
              <div className="flex-1" />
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
        className="w-full max-w-xs rounded-3xl p-6 bg-white shadow-2xl text-center"
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-5xl mb-3"
        >
          {mission.emoji}
        </motion.div>
        <h3 className="font-extrabold text-lg text-gray-800">{mission.title}</h3>
        <p className="text-sm text-gray-500 mt-2 leading-relaxed">{mission.description}</p>
        <div className="mt-4 inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-300">
          <span className="text-base">⭐</span>
          <span className="text-base font-extrabold text-amber-600">+{mission.xp_reward} XP</span>
        </div>

        {done ? (
          <div className="mt-4 text-base font-bold text-green-600">✓ Mission terminée !</div>
        ) : isUnlocked && onValidate ? (
          <Button
            onClick={() => onValidate(mission.id, mission.xp_reward)}
            disabled={isValidating}
            className="w-full mt-4 h-12 rounded-2xl font-bold text-white text-base border-0 shadow-lg"
            style={{ background: `linear-gradient(135deg, ${scene.accent}, #22c55e)` }}
          >
            {isValidating ? "Validation..." : "✅ Valider cette mission !"}
          </Button>
        ) : null}

        <button
          onClick={onClose}
          className="mt-3 text-sm text-gray-400 hover:text-gray-600 font-medium"
        >
          Fermer
        </button>
      </motion.div>
    </motion.div>
  );
}
