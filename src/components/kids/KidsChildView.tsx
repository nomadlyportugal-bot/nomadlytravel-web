import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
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

// Element theme colors — bright and kid-friendly
const elementThemes: Record<string, { bg: string; accent: string; accentLight: string; icon: string }> = {
  "Vent": { bg: "#E8F4FD", accent: "#4ECDC4", accentLight: "#B2F0EA", icon: "🌬️" },
  "Eau": { bg: "#E0F2FE", accent: "#3B82F6", accentLight: "#BFDBFE", icon: "🌊" },
  "Pierre": { bg: "#FEF3E2", accent: "#F59E0B", accentLight: "#FDE68A", icon: "🪨" },
  "Feu": { bg: "#FEE2E2", accent: "#EF4444", accentLight: "#FECACA", icon: "🔥" },
  "Étoiles": { bg: "#F3E8FF", accent: "#8B5CF6", accentLight: "#DDD6FE", icon: "⭐" },
};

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
  const theme = currentElement ? elementThemes[currentElement.name] || elementThemes["Vent"] : elementThemes["Vent"];

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      {/* Top bar — bright and simple */}
      <div className="sticky top-16 z-20 px-3 py-3 flex items-center justify-between"
        style={{ background: `${theme.bg}ee`, backdropFilter: "blur(12px)" }}>
        <Button variant="ghost" size="sm" onClick={onBack}
          className="rounded-full h-10 w-10 p-0 bg-white shadow-md hover:shadow-lg text-gray-600 hover:text-gray-800">
          <ArrowLeft className="h-5 w-5" />
        </Button>

        {/* Character HUD */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white shadow-md">
          <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt={kid.name}
            className="w-8 h-8 rounded-full object-cover ring-2" style={{ borderColor: theme.accent }} />
          <div>
            <span className="font-bold text-xs text-gray-800">{kid.name}</span>
            <div className="flex items-center gap-1">
              <div className="h-1.5 w-14 rounded-full bg-gray-200 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }}
                  transition={{ duration: 1 }}
                  className="h-full rounded-full" style={{ background: theme.accent }} />
              </div>
              <span className="text-[9px] font-bold" style={{ color: theme.accent }}>Lv.{kid.current_level}</span>
            </div>
          </div>
        </div>

        {/* XP + Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 shadow-sm border border-amber-200">
            <span className="text-xs">⭐</span>
            <span className="text-xs font-extrabold text-amber-600">{kid.total_xp}</span>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setShowBadgeModal(true)}
            className="relative h-9 w-9 rounded-full bg-white shadow-md flex items-center justify-center">
            <span className="text-base">🏅</span>
            {earnedBadges.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center">
                {earnedBadges.length}
              </span>
            )}
          </motion.button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pb-8 pt-2">
        {/* Current world title */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-5">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }}
            className="inline-block text-5xl mb-1">{currentElement?.emoji || "🌬️"}</motion.div>
          <h1 className="text-2xl font-extrabold text-gray-800">
            Monde : {currentElement?.name || "Vent"}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">{currentElement?.description}</p>
        </motion.div>

        {/* Daily mission — highlighted card */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="mb-5 rounded-2xl overflow-hidden shadow-lg border-2"
            style={{ background: "white", borderColor: theme.accent }}>
            <div className="px-4 py-2 flex items-center gap-2" style={{ background: theme.accentLight }}>
              <span className="text-sm">🎯</span>
              <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: theme.accent }}>
                Mission du jour
              </span>
            </div>
            <div className="p-4 text-center">
              <motion.div animate={{ y: [0, -6, 0], rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className="text-5xl mb-2 inline-block">{todayMissionDetail.emoji}</motion.div>
              <h3 className="font-extrabold text-base text-gray-800">{todayMissionDetail.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{todayMissionDetail.description}</p>
              <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-200">
                <span className="text-sm">⭐</span>
                <span className="text-sm font-extrabold text-amber-600">+{todayMissionDetail.xp_reward} XP</span>
              </div>
            </div>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            className="mb-5 rounded-2xl p-5 text-center bg-green-50 border-2 border-green-200 shadow-md">
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-5xl mb-2">🎉</motion.div>
            <p className="font-extrabold text-green-700 text-sm">Mission du jour terminée !</p>
            <p className="text-xs text-green-500 mt-1">Reviens demain pour une nouvelle aventure</p>
          </motion.div>
        )}

        {/* Quest path — bright cards */}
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
            const elTheme = elementThemes[el.name] || elementThemes["Vent"];
            const elementBadge = badges.find((b) => b.element_id === el.id);
            const badgeEarned = elementBadge ? earnedBadges.some((eb) => eb.badge_id === elementBadge.id) : false;

            return (
              <motion.div key={el.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: elIdx * 0.08, type: "spring", stiffness: 100 }}>

                <motion.button
                  whileHover={!isFuture ? { scale: 1.01, y: -2 } : {}}
                  whileTap={!isFuture ? { scale: 0.99 } : {}}
                  onClick={() => !isFuture && setExpandedElement(isExpanded ? null : el.id)}
                  className="w-full text-left rounded-2xl overflow-hidden transition-all shadow-md"
                  style={{
                    background: isFuture ? "#f3f4f6" : "white",
                    border: isActive ? `3px solid ${elTheme.accent}` : isPast ? "3px solid #86efac" : "2px solid #e5e7eb",
                    opacity: isFuture ? 0.5 : 1,
                    boxShadow: isActive ? `0 4px 20px ${elTheme.accent}30` : "0 2px 8px rgba(0,0,0,0.06)",
                  }}>

                  <div className="p-4 flex items-center gap-4">
                    {/* Element icon */}
                    <motion.div
                      animate={isActive ? { rotate: [0, 8, -8, 0] } : {}}
                      transition={{ duration: 4, repeat: Infinity }}
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm"
                      style={{
                        background: isPast ? "#dcfce7" : isActive ? elTheme.accentLight : "#f9fafb",
                        border: isActive ? `2px solid ${elTheme.accent}` : "2px solid #e5e7eb",
                      }}>
                      {isFuture ? "🔒" : el.emoji}
                    </motion.div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-base text-gray-800">{el.name}</h3>
                        {badgeEarned && <span className="text-sm">{elementBadge?.emoji}</span>}
                        {isActive && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold text-white"
                            style={{ background: elTheme.accent }}>EN COURS</span>
                        )}
                        {isPast && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-bold text-green-700 bg-green-100">✓ FINI</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{el.description}</p>

                      {/* Progress */}
                      <div className="flex items-center gap-2 mt-2">
                        <div className="h-2.5 flex-1 rounded-full bg-gray-100 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${isPast ? 100 : isFuture ? 0 : elProgress}%` }}
                            transition={{ duration: 1 }}
                            className="h-full rounded-full"
                            style={{ background: isPast ? "#4ade80" : elTheme.accent }} />
                        </div>
                        <span className="text-[11px] font-bold text-gray-400">
                          {isPast ? elTotal : elCompleted}/{elTotal}
                        </span>
                      </div>
                    </div>

                    {!isFuture && (
                      <motion.div animate={{ rotate: isExpanded ? 90 : 0 }}
                        className="text-gray-300 text-2xl font-light shrink-0">›</motion.div>
                    )}
                  </div>
                </motion.button>

                {/* Expanded missions list */}
                <AnimatePresence>
                  {isExpanded && !isFuture && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 200, damping: 25 }}
                      className="overflow-hidden">
                      <div className="pt-2 space-y-1.5">
                        {elMissions.map((mission, mIdx) => {
                          const done = completedIds.has(mission.id);
                          return (
                            <motion.div key={mission.id}
                              initial={{ x: -15, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              transition={{ delay: mIdx * 0.03 }}
                              className="flex items-center gap-3 px-4 py-3 rounded-xl shadow-sm"
                              style={{
                                background: done ? "#f0fdf4" : "white",
                                border: done ? "1.5px solid #bbf7d0" : "1.5px solid #f3f4f6",
                              }}>
                              <span className="text-xl shrink-0">{done ? "✅" : mission.emoji}</span>
                              <div className="flex-1 min-w-0">
                                <h4 className={`font-bold text-sm ${done ? "text-gray-400 line-through" : "text-gray-800"}`}>
                                  {mission.title}
                                </h4>
                                <p className="text-[11px] text-gray-400 truncate">{mission.description}</p>
                              </div>
                              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                                style={{
                                  background: done ? "#dcfce7" : "#fffbeb",
                                  color: done ? "#16a34a" : "#d97706",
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

          {/* Trophy */}
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: elements.length * 0.08 + 0.2 }}
            className="text-center pt-4">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity }} className="inline-block">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mx-auto shadow-lg"
                style={{
                  background: completed.length >= allMissions.length && allMissions.length > 0
                    ? "linear-gradient(135deg, #fbbf24, #f59e0b)" : "#f3f4f6",
                  border: "3px solid #e5e7eb",
                  opacity: completed.length >= allMissions.length && allMissions.length > 0 ? 1 : 0.3,
                }}>🏆</div>
            </motion.div>
            <p className="text-sm font-extrabold text-gray-400 mt-2">Maître Nomade</p>
          </motion.div>
        </div>

        {/* Coloring link */}
        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="mt-6 rounded-2xl p-4 flex items-center gap-4 cursor-pointer bg-white shadow-md border-2 border-purple-200"
          onClick={() => navigate("/kids/coloriages")}>
          <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}
            className="text-3xl">🎨</motion.div>
          <div className="flex-1">
            <div className="font-bold text-sm text-gray-800">100 coloriages</div>
            <div className="text-[11px] text-gray-400">Camping-cars, animaux, volcans…</div>
          </div>
          <span className="text-xl text-gray-300">→</span>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <div className="mt-4 rounded-2xl p-4 bg-white shadow-sm border border-gray-100">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-300 mb-3">Dernières missions ✅</h3>
            <div className="space-y-2">
              {completed.slice(0, 4).map((c) => {
                const mission = allMissions.find((m) => m.id === c.mission_id);
                if (!mission) return null;
                return (
                  <div key={c.id} className="flex items-center gap-2">
                    <span className="text-sm">{mission.emoji}</span>
                    <span className="flex-1 truncate text-xs font-medium text-gray-600">{mission.title}</span>
                    <span className="text-[10px] text-amber-500 font-bold">+{c.xp_earned}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Badge modal */}
      <AnimatePresence>
        {showBadgeModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(6px)" }}
            onClick={() => setShowBadgeModal(false)}>
            <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} exit={{ scale: 0.8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl p-6 bg-white shadow-2xl">
              <h3 className="text-lg font-extrabold text-gray-800 text-center mb-4">🏅 Mes Badges</h3>
              <div className="grid grid-cols-3 gap-3">
                {badges.map((badge) => {
                  const earned = earnedBadges.some((e) => e.badge_id === badge.id);
                  return (
                    <motion.div key={badge.id} whileHover={earned ? { scale: 1.1 } : {}}
                      className="flex flex-col items-center gap-1 p-3 rounded-2xl text-center"
                      style={{
                        background: earned ? "#fffbeb" : "#f9fafb",
                        border: earned ? "2px solid #fbbf24" : "2px solid #f3f4f6",
                        opacity: earned ? 1 : 0.35,
                      }}>
                      <span className="text-3xl">{badge.emoji}</span>
                      <span className="text-[9px] font-bold text-gray-600 leading-tight">{badge.name}</span>
                    </motion.div>
                  );
                })}
              </div>
              <Button onClick={() => setShowBadgeModal(false)}
                className="w-full mt-4 rounded-2xl font-bold" style={{ background: theme.accent, color: "white" }}>
                Fermer
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
