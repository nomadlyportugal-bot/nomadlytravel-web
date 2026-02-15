import { motion, AnimatePresence } from "framer-motion";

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
}

export const QuestMapPath = ({ missions, completedIds, scene, selectedMission, onSelectMission }: Props) => {
  if (missions.length === 0) return null;

  // Serpentine layout positions
  const getNodePosition = (index: number, total: number) => {
    const isEven = index % 2 === 0;
    // Zigzag: left-center-right pattern
    const patterns = [25, 55, 75, 45]; // percentage from left
    const x = patterns[index % patterns.length];
    return { x, isLeft: x < 50 };
  };

  return (
    <div className="relative" style={{ minHeight: `${missions.length * 110 + 40}px` }}>
      {/* Winding path SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 0 }}
        viewBox={`0 0 400 ${missions.length * 110 + 40}`}
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {missions.map((_, i) => {
          if (i === 0) return null;
          const prev = getNodePosition(i - 1, missions.length);
          const curr = getNodePosition(i, missions.length);
          const y1 = (i - 1) * 110 + 40;
          const y2 = i * 110 + 40;
          const x1 = prev.x * 4;
          const x2 = curr.x * 4;
          const cp1y = y1 + 40;
          const cp2y = y2 - 40;

          return (
            <path
              key={i}
              d={`M ${x1} ${y1} C ${x1} ${cp1y}, ${x2} ${cp2y}, ${x2} ${y2}`}
              fill="none"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="4"
              strokeDasharray={completedIds.has(missions[i].id) ? "0" : "8 8"}
              filter="url(#glow)"
            />
          );
        })}
      </svg>

      {/* Mission nodes */}
      {missions.map((mission, i) => {
        const pos = getNodePosition(i, missions.length);
        const done = completedIds.has(mission.id);
        const isFirst = i === 0;
        const prevDone = i === 0 || completedIds.has(missions[i - 1].id);
        const isUnlocked = done || (prevDone && !done);
        const isSelected = selectedMission === mission.id;

        return (
          <motion.div
            key={mission.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.08, type: "spring", stiffness: 120 }}
            className="absolute"
            style={{
              left: `${pos.x}%`,
              top: `${i * 110 + 10}px`,
              transform: "translateX(-50%)",
              zIndex: 10,
            }}
          >
            {/* Node circle */}
            <motion.button
              whileHover={isUnlocked ? { scale: 1.15 } : {}}
              whileTap={isUnlocked ? { scale: 0.95 } : {}}
              onClick={() => isUnlocked && onSelectMission(isSelected ? null : mission.id)}
              className="relative"
            >
              {/* Glow ring for active missions */}
              {isUnlocked && !done && (
                <motion.div
                  animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: scene.accentGlow,
                    width: "72px",
                    height: "72px",
                    top: "-4px",
                    left: "-4px",
                  }}
                />
              )}

              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-lg relative"
                style={{
                  background: done
                    ? `radial-gradient(circle, #4ade80, #22c55e)`
                    : isUnlocked
                    ? `radial-gradient(circle, ${scene.accent}ee, ${scene.accent})`
                    : "linear-gradient(135deg, #d1d5db, #9ca3af)",
                  border: done ? "3px solid #16a34a" : isUnlocked ? `3px solid ${scene.accent}` : "3px solid #9ca3af",
                  boxShadow: done
                    ? "0 4px 15px rgba(34,197,94,0.4)"
                    : isUnlocked
                    ? `0 4px 15px ${scene.accentGlow}`
                    : "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                {!isUnlocked ? (
                  <span className="text-xl">🔒</span>
                ) : done ? (
                  <span className="text-xl">✅</span>
                ) : (
                  <span className="text-xl">{mission.emoji}</span>
                )}
              </div>

              {/* Stars indicator */}
              {(done || isUnlocked) && (
                <div className="flex items-center justify-center gap-0.5 mt-1">
                  <span className="text-[10px]">⭐</span>
                  <span className="text-[10px] font-bold text-amber-600">{mission.xp_reward}</span>
                </div>
              )}
            </motion.button>

            {/* Mission label */}
            <div
              className="absolute whitespace-nowrap"
              style={{
                top: "50%",
                transform: "translateY(-50%)",
                ...(pos.isLeft
                  ? { left: "calc(100% + 12px)" }
                  : { right: "calc(100% + 12px)", textAlign: "right" }),
              }}
            >
              <span
                className="text-xs font-bold px-2 py-1 rounded-lg shadow-sm"
                style={{
                  background: done ? "rgba(240,253,244,0.9)" : "rgba(255,255,255,0.85)",
                  color: done ? "#16a34a" : "#374151",
                  backdropFilter: "blur(4px)",
                }}
              >
                {mission.title}
              </span>
            </div>

            {/* Expanded mission detail */}
            <AnimatePresence>
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.9 }}
                  className="absolute left-1/2 -translate-x-1/2 w-56 rounded-2xl p-3 shadow-xl bg-white/95 backdrop-blur border border-gray-100"
                  style={{ top: "calc(100% + 16px)", zIndex: 20 }}
                >
                  <div className="text-center">
                    <span className="text-3xl">{mission.emoji}</span>
                    <h4 className="font-extrabold text-sm text-gray-800 mt-1">{mission.title}</h4>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">{mission.description}</p>
                    <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200">
                      <span className="text-xs">⭐</span>
                      <span className="text-xs font-bold text-amber-600">+{mission.xp_reward} XP</span>
                    </div>
                    {done && (
                      <div className="mt-1 text-xs font-bold text-green-600">✓ Terminée !</div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};
