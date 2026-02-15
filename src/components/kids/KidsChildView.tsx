import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  KidsProfile,
  useKidsElements,
  useKidsCompletedMissions,
  useKidsEarnedBadges,
  useKidsBadges,
  useKidsDailyMissions,
  getAvatarSrc,
  useAllKidsMissions,
  getLevelName,
  getXpForNextLevel,
} from "@/hooks/useKidsQuest";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  kid: KidsProfile;
  onBack: () => void;
}

// Floating particle component
const Particle = ({ delay, x, size, emoji }: { delay: number; x: number; size: number; emoji: string }) => (
  <motion.div
    className="absolute pointer-events-none select-none"
    style={{ left: `${x}%`, bottom: -20, fontSize: size }}
    initial={{ opacity: 0, y: 0 }}
    animate={{
      opacity: [0, 0.8, 0.8, 0],
      y: [-20, -200, -400, -600],
      x: [0, Math.sin(x) * 30, Math.cos(x) * -20, Math.sin(x) * 40],
    }}
    transition={{ duration: 8 + Math.random() * 6, delay, repeat: Infinity, ease: "easeOut" }}
  >
    {emoji}
  </motion.div>
);

// Stars twinkling in the sky
const Star = ({ top, left, delay }: { top: string; left: string; delay: number }) => (
  <motion.div
    className="absolute w-1.5 h-1.5 rounded-full"
    style={{ top, left, background: "hsl(45, 100%, 90%)" }}
    animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
    transition={{ duration: 2 + Math.random() * 2, delay, repeat: Infinity }}
  />
);

export const KidsChildView = ({ kid, onBack }: Props) => {
  const navigate = useNavigate();
  const { data: elements = [] } = useKidsElements();
  const { data: completed = [] } = useKidsCompletedMissions(kid.id);
  const { data: earnedBadges = [] } = useKidsEarnedBadges(kid.id);
  const { data: badges = [] } = useKidsBadges();
  const { data: dailyMissions = [] } = useKidsDailyMissions(kid.id);
  const { data: allMissions = [] } = useAllKidsMissions();
  const [expandedElement, setExpandedElement] = useState<string | null>(null);
  const [showBadgeModal, setShowBadgeModal] = useState(false);

  const currentElement = elements.find((e) => e.id === kid.current_element_id);
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);
  const completedIds = new Set(completed.map((c) => c.mission_id));
  const currentElementIndex = elements.findIndex((e) => e.id === kid.current_element_id);

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  // Element scene configs - each element has its own world
  const elementScenes: Record<string, { bg: string; ground: string; particles: string[]; sky: string }> = {
    "Vent": {
      bg: "linear-gradient(180deg, hsl(200, 60%, 70%) 0%, hsl(200, 50%, 85%) 40%, hsl(120, 35%, 55%) 100%)",
      ground: "hsl(120, 40%, 40%)",
      particles: ["🍃", "🌿", "🦋", "🌸", "💨"],
      sky: "hsl(200, 60%, 75%)",
    },
    "Eau": {
      bg: "linear-gradient(180deg, hsl(210, 70%, 55%) 0%, hsl(195, 80%, 60%) 40%, hsl(180, 50%, 45%) 100%)",
      ground: "hsl(195, 40%, 35%)",
      particles: ["🐠", "🫧", "🐚", "🌊", "💧"],
      sky: "hsl(210, 60%, 60%)",
    },
    "Pierre": {
      bg: "linear-gradient(180deg, hsl(25, 40%, 55%) 0%, hsl(30, 35%, 45%) 40%, hsl(25, 30%, 35%) 100%)",
      ground: "hsl(25, 25%, 30%)",
      particles: ["🪨", "💎", "🏔️", "⛏️", "🦎"],
      sky: "hsl(25, 35%, 55%)",
    },
    "Feu": {
      bg: "linear-gradient(180deg, hsl(15, 80%, 40%) 0%, hsl(25, 90%, 50%) 40%, hsl(35, 80%, 45%) 100%)",
      ground: "hsl(15, 50%, 25%)",
      particles: ["🔥", "✨", "⚡", "🌋", "💥"],
      sky: "hsl(15, 70%, 40%)",
    },
    "Étoiles": {
      bg: "linear-gradient(180deg, hsl(250, 40%, 15%) 0%, hsl(260, 50%, 25%) 40%, hsl(270, 30%, 35%) 100%)",
      ground: "hsl(260, 30%, 20%)",
      particles: ["⭐", "🌟", "💫", "🌙", "🪐"],
      sky: "hsl(250, 40%, 18%)",
    },
  };

  const currentScene = currentElement ? elementScenes[currentElement.name] || elementScenes["Vent"] : elementScenes["Vent"];

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: currentScene.bg }}>
      {/* Animated sky particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Stars (for dark scenes) */}
        {(currentElement?.name === "Étoiles" || currentElement?.name === "Feu") && (
          <>
            {Array.from({ length: 20 }).map((_, i) => (
              <Star key={i} top={`${Math.random() * 40}%`} left={`${Math.random() * 100}%`} delay={Math.random() * 3} />
            ))}
          </>
        )}
        {/* Floating particles */}
        {currentScene.particles.map((emoji, i) => (
          <Particle key={i} delay={i * 1.5} x={10 + (i * 18) % 80} size={16 + (i % 3) * 6} emoji={emoji} />
        ))}
      </div>

      {/* Character avatar walking */}
      <motion.div
        className="absolute z-10 pointer-events-none"
        style={{ bottom: "12%", left: "8%" }}
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative">
          <img
            src={getAvatarSrc(kid.avatar_emoji) || undefined}
            alt={kid.name}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover shadow-2xl"
            style={{ border: "4px solid white", boxShadow: "0 8px 40px rgba(0,0,0,0.4)" }}
          />
          {/* Speech bubble */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 1, type: "spring" }}
            className="absolute -top-10 -right-2 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
            style={{ background: "white", color: "hsl(25, 60%, 30%)", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
          >
            C'est parti ! 🚀
            <div className="absolute -bottom-1.5 left-4 w-3 h-3 bg-white rotate-45" />
          </motion.div>
        </div>
      </motion.div>

      {/* Top HUD - game style */}
      <div className="relative z-20">
        <div className="flex items-center justify-between p-3 pt-4">
          <Button variant="ghost" size="sm" onClick={onBack}
            className="rounded-full backdrop-blur-md h-10 w-10 p-0"
            style={{ background: "rgba(0,0,0,0.3)", color: "white" }}>
            <ArrowLeft className="h-5 w-5" />
          </Button>

          {/* XP HUD */}
          <motion.div
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md"
            style={{ background: "rgba(0,0,0,0.4)", border: "2px solid rgba(255,255,255,0.15)" }}
          >
            <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-white/40" />
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white/80">{kid.name}</span>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-20 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.2)" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full rounded-full"
                    style={{ background: "linear-gradient(90deg, hsl(45, 100%, 60%), hsl(35, 100%, 50%))" }}
                  />
                </div>
                <span className="text-[9px] font-bold text-amber-300">Lv.{kid.current_level}</span>
              </div>
            </div>
            <div className="flex items-center gap-1 ml-1 px-2 py-0.5 rounded-full"
              style={{ background: "rgba(255, 200, 0, 0.25)" }}>
              <span className="text-xs">⭐</span>
              <span className="text-xs font-extrabold text-amber-300">{kid.total_xp}</span>
            </div>
          </motion.div>

          {/* Badges button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowBadgeModal(!showBadgeModal)}
            className="rounded-full backdrop-blur-md h-10 w-10 flex items-center justify-center"
            style={{ background: "rgba(0,0,0,0.3)", border: "2px solid rgba(255,255,255,0.15)" }}
          >
            <span className="text-lg">🏅</span>
            {earnedBadges.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center">
                {earnedBadges.length}
              </span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Main content area */}
      <div className="relative z-10 px-4 pb-8 mt-2 max-w-lg mx-auto">
        {/* Current element world title */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-4"
        >
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-block text-5xl mb-1"
          >
            {currentElement?.emoji || "🌬️"}
          </motion.div>
          <h1 className="text-2xl font-extrabold text-white drop-shadow-lg" style={{ textShadow: "0 3px 12px rgba(0,0,0,0.4)" }}>
            Monde {currentElement?.name || "du Vent"}
          </h1>
          <p className="text-sm text-white/75 font-medium mt-0.5" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}>
            {currentElement?.description}
          </p>
        </motion.div>

        {/* Daily mission — big spotlight card */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="mb-5 rounded-3xl overflow-hidden relative"
            style={{
              background: "rgba(0,0,0,0.35)",
              backdropFilter: "blur(20px)",
              border: "2px solid rgba(255, 200, 50, 0.4)",
              boxShadow: "0 0 40px rgba(255, 180, 0, 0.15), 0 12px 40px rgba(0,0,0,0.3)",
            }}
          >
            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
              style={{
                background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)",
                width: "50%",
              }}
            />
            <div className="p-5 text-center relative">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-amber-300/90 mb-2">
                🎯 Mission du jour
              </div>
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="text-6xl my-3 inline-block"
              >
                {todayMissionDetail.emoji}
              </motion.div>
              <h3 className="font-extrabold text-lg text-white">{todayMissionDetail.title}</h3>
              <p className="text-xs text-white/60 mt-1 max-w-[260px] mx-auto">{todayMissionDetail.description}</p>
              <div className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full"
                style={{ background: "rgba(255, 200, 0, 0.2)", border: "1px solid rgba(255, 200, 0, 0.3)" }}>
                <span className="text-sm">⭐</span>
                <span className="text-sm font-extrabold text-amber-300">+{todayMissionDetail.xp_reward} XP</span>
              </div>
            </div>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            className="mb-5 rounded-3xl p-5 text-center"
            style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(16px)", border: "2px solid rgba(100, 200, 100, 0.3)" }}
          >
            <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-5xl mb-2">
              🎉
            </motion.div>
            <p className="font-extrabold text-white text-sm">Mission du jour terminée !</p>
            <p className="text-xs text-white/50 mt-1">Reviens demain pour une nouvelle aventure</p>
          </motion.div>
        )}

        {/* Element quest path — game world style */}
        <div className="space-y-3">
          {elements.map((el, elIdx) => {
            const isActive = el.id === kid.current_element_id;
            const isPast = elIdx < currentElementIndex;
            const isFuture = elIdx > currentElementIndex;
            const isExpanded = expandedElement === el.id;
            const elMissions = allMissions.filter((m) => m.element_id === el.id);
            const elCompleted = elMissions.filter((m) => completedIds.has(m.id)).length;
            const elTotal = elMissions.length;
            const elProgress = elTotal > 0 ? (elCompleted / elTotal) * 100 : 0;
            const elementBadge = badges.find((b) => b.element_id === el.id);
            const badgeEarned = elementBadge ? earnedBadges.some((eb) => eb.badge_id === elementBadge.id) : false;
            const scene = elementScenes[el.name] || elementScenes["Vent"];

            return (
              <motion.div
                key={el.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: elIdx * 0.12, type: "spring", stiffness: 80 }}
              >
                <motion.button
                  whileHover={!isFuture ? { scale: 1.02 } : {}}
                  whileTap={!isFuture ? { scale: 0.98 } : {}}
                  onClick={() => !isFuture && setExpandedElement(isExpanded ? null : el.id)}
                  className="w-full text-left rounded-3xl overflow-hidden relative transition-all"
                  style={{
                    background: isFuture ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.35)",
                    backdropFilter: "blur(16px)",
                    border: isActive
                      ? "2.5px solid rgba(255, 200, 50, 0.6)"
                      : isPast
                      ? "2px solid rgba(100, 200, 100, 0.3)"
                      : "2px solid rgba(255,255,255,0.08)",
                    boxShadow: isActive
                      ? "0 0 30px rgba(255, 180, 0, 0.15), 0 8px 32px rgba(0,0,0,0.3)"
                      : "0 4px 20px rgba(0,0,0,0.2)",
                    opacity: isFuture ? 0.4 : 1,
                    filter: isFuture ? "grayscale(0.5)" : "none",
                  }}
                >
                  {/* Active glow pulse */}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-3xl pointer-events-none"
                      animate={{ opacity: [0, 0.15, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      style={{ background: "rgba(255, 200, 50, 0.3)" }}
                    />
                  )}

                  <div className="p-4 flex items-center gap-4 relative">
                    {/* Element icon — big and 3D-ish */}
                    <div className="relative shrink-0">
                      <motion.div
                        animate={isActive ? { rotate: [0, 10, -10, 0] } : {}}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg"
                        style={{
                          background: isPast
                            ? "linear-gradient(135deg, hsl(140, 50%, 40%), hsl(140, 40%, 30%))"
                            : isActive
                            ? `linear-gradient(135deg, ${scene.sky}, ${scene.ground})`
                            : "rgba(255,255,255,0.08)",
                          border: isActive ? "3px solid rgba(255,255,255,0.3)" : "2px solid rgba(255,255,255,0.1)",
                        }}
                      >
                        {isFuture ? "🔒" : el.emoji}
                      </motion.div>
                      {isPast && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                          style={{ background: "hsl(140, 60%, 45%)", border: "2px solid white" }}
                        >
                          <span className="text-white text-xs">✓</span>
                        </motion.div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-white" style={{ textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}>
                          {el.name}
                        </h3>
                        {badgeEarned && <span className="text-sm">{elementBadge?.emoji}</span>}
                        {isActive && (
                          <motion.span
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-400/20 text-amber-300"
                          >
                            EN COURS
                          </motion.span>
                        )}
                      </div>
                      <p className="text-xs text-white/50 mt-0.5">{el.description}</p>

                      {/* Progress bar */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="h-2.5 flex-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${isPast ? 100 : isFuture ? 0 : elProgress}%` }}
                            transition={{ duration: 1, delay: elIdx * 0.1 }}
                            className="h-full rounded-full"
                            style={{
                              background: isPast
                                ? "linear-gradient(90deg, hsl(140, 60%, 50%), hsl(140, 50%, 40%))"
                                : "linear-gradient(90deg, hsl(45, 100%, 60%), hsl(35, 100%, 50%))",
                            }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-white/50">
                          {isPast ? elTotal : elCompleted}/{elTotal}
                        </span>
                      </div>
                    </div>

                    {/* Expand arrow */}
                    {!isFuture && (
                      <motion.div
                        animate={{ rotate: isExpanded ? 90 : 0 }}
                        className="text-white/40 text-xl font-bold shrink-0"
                      >
                        ›
                      </motion.div>
                    )}
                  </div>
                </motion.button>

                {/* Expanded missions */}
                <AnimatePresence>
                  {isExpanded && !isFuture && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 25 }}
                      className="overflow-hidden"
                    >
                      <div className="pt-2 pb-1 px-2 space-y-1.5">
                        {elMissions.map((mission, mIdx) => {
                          const done = completedIds.has(mission.id);
                          return (
                            <motion.div
                              key={mission.id}
                              initial={{ x: -20, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: mIdx * 0.04 }}
                              className="flex items-center gap-3 px-4 py-3 rounded-2xl"
                              style={{
                                background: done ? "rgba(100, 200, 100, 0.12)" : "rgba(255,255,255,0.06)",
                                border: done ? "1px solid rgba(100, 200, 100, 0.2)" : "1px solid rgba(255,255,255,0.05)",
                              }}
                            >
                              <span className={`text-xl ${done ? "" : "grayscale-0"}`}>
                                {done ? "✅" : mission.emoji}
                              </span>
                              <div className="flex-1 min-w-0">
                                <h4 className={`font-bold text-xs ${done ? "text-white/50 line-through" : "text-white"}`}>
                                  {mission.title}
                                </h4>
                                <p className="text-[10px] text-white/40 truncate">{mission.description}</p>
                              </div>
                              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                                style={{
                                  background: done ? "rgba(100, 200, 100, 0.15)" : "rgba(255, 200, 0, 0.15)",
                                  color: done ? "hsl(140, 60%, 65%)" : "hsl(45, 100%, 70%)",
                                }}>
                                {done ? "✓" : "⭐"} {mission.xp_reward}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

          {/* Grand trophy */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: elements.length * 0.12 + 0.3, type: "spring" }}
            className="text-center pt-4"
          >
            <motion.div
              animate={{ y: [0, -8, 0], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="inline-block"
            >
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto"
                style={{
                  background: completed.length >= allMissions.length && allMissions.length > 0
                    ? "linear-gradient(135deg, hsl(45, 100%, 60%), hsl(35, 100%, 45%))"
                    : "rgba(255,255,255,0.08)",
                  border: "3px solid rgba(255,255,255,0.15)",
                  boxShadow: completed.length >= allMissions.length && allMissions.length > 0
                    ? "0 0 40px rgba(255, 200, 0, 0.3)"
                    : "none",
                  opacity: completed.length >= allMissions.length && allMissions.length > 0 ? 1 : 0.3,
                }}>
                🏆
              </div>
            </motion.div>
            <p className="text-sm font-extrabold text-white/60 mt-2">Maître Nomade</p>
            <p className="text-[10px] text-white/30">Termine tous les mondes</p>
          </motion.div>
        </div>

        {/* Coloring shortcut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-6 rounded-3xl p-5 flex items-center gap-4 cursor-pointer"
          style={{
            background: "rgba(0,0,0,0.3)",
            backdropFilter: "blur(16px)",
            border: "2px solid rgba(255,255,255,0.1)",
          }}
          onClick={() => navigate("/kids/coloriages")}
        >
          <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}
            className="text-4xl">🎨</motion.div>
          <div className="flex-1">
            <div className="font-bold text-sm text-white">100 coloriages</div>
            <div className="text-[10px] text-white/40">Camping-cars, animaux, volcans…</div>
          </div>
          <div className="text-xl text-white/40">→</div>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-4 rounded-3xl p-5"
            style={{ background: "rgba(0,0,0,0.25)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.06)" }}
          >
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-white/30 mb-3">
              Dernières missions ✅
            </h3>
            <div className="space-y-2">
              {completed.slice(0, 4).map((c) => {
                const mission = allMissions.find((m) => m.id === c.mission_id);
                if (!mission) return null;
                return (
                  <div key={c.id} className="flex items-center gap-2">
                    <span className="text-sm">{mission.emoji}</span>
                    <span className="flex-1 truncate text-xs font-medium text-white/60">{mission.title}</span>
                    <span className="text-[10px] text-amber-300/60 font-bold">+{c.xp_earned}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Badge modal overlay */}
      <AnimatePresence>
        {showBadgeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
            onClick={() => setShowBadgeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl p-6"
              style={{ background: "rgba(30, 25, 20, 0.95)", border: "2px solid rgba(255,255,255,0.1)" }}
            >
              <h3 className="text-lg font-extrabold text-white text-center mb-4">🏅 Mes Badges</h3>
              <div className="grid grid-cols-3 gap-3">
                {badges.map((badge) => {
                  const earned = earnedBadges.some((e) => e.badge_id === badge.id);
                  return (
                    <motion.div
                      key={badge.id}
                      whileHover={earned ? { scale: 1.1, rotate: 5 } : {}}
                      className="flex flex-col items-center gap-1 p-3 rounded-2xl text-center"
                      style={{
                        background: earned ? "rgba(255, 200, 0, 0.1)" : "rgba(255,255,255,0.03)",
                        border: earned ? "1px solid rgba(255, 200, 0, 0.3)" : "1px solid rgba(255,255,255,0.05)",
                        opacity: earned ? 1 : 0.3,
                      }}
                    >
                      <span className="text-3xl">{badge.emoji}</span>
                      <span className="text-[9px] font-bold text-white/70 leading-tight">{badge.name}</span>
                    </motion.div>
                  );
                })}
              </div>
              <Button onClick={() => setShowBadgeModal(false)}
                className="w-full mt-4 rounded-2xl font-bold text-white border-0"
                style={{ background: "rgba(255,255,255,0.1)" }}>
                Fermer
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
