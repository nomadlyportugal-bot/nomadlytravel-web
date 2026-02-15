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
import { motion } from "framer-motion";
import treasureMap from "@/assets/kids-treasure-map.png";

// Dark adventure Pixar palette
const px = {
  bg: "hsl(30, 30%, 18%)",
  card: "hsl(35, 50%, 22%)",
  cardActive: "hsl(35, 55%, 26%)",
  cardBorder: "hsl(35, 40%, 30%)",
  cardShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
  gold: "hsl(45, 90%, 65%)",
  goldBright: "hsl(45, 100%, 75%)",
  amber: "hsl(35, 85%, 55%)",
  amberGrad: "linear-gradient(135deg, hsl(35, 85%, 55%), hsl(25, 90%, 50%))",
  text: "hsl(45, 90%, 90%)",
  textSoft: "hsl(40, 50%, 70%)",
  textMuted: "hsl(35, 30%, 55%)",
  xpBg: "hsl(35, 30%, 25%)",
  xpFill: "linear-gradient(90deg, hsl(45, 95%, 60%), hsl(25, 90%, 55%))",
  badgeBg: "hsl(35, 50%, 25%)",
  badgeText: "hsl(45, 90%, 75%)",
  green: "hsl(140, 60%, 45%)",
};

interface Props {
  kid: KidsProfile;
  onBack: () => void;
}

export const KidsChildView = ({ kid, onBack }: Props) => {
  const navigate = useNavigate();
  const { data: elements = [] } = useKidsElements();
  const { data: completed = [] } = useKidsCompletedMissions(kid.id);
  const { data: earnedBadges = [] } = useKidsEarnedBadges(kid.id);
  const { data: badges = [] } = useKidsBadges();
  const { data: dailyMissions = [] } = useKidsDailyMissions(kid.id);
  const { data: allMissions = [] } = useAllKidsMissions();

  const currentElement = elements.find((e) => e.id === kid.current_element_id);
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);
  const completedIds = new Set(completed.map((c) => c.mission_id));
  const currentElementIndex = elements.findIndex((e) => e.id === kid.current_element_id);

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  return (
    <div className="min-h-screen relative" style={{ background: px.bg }}>
      {/* Treasure map background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <img src={treasureMap} alt="" className="w-full h-full object-cover opacity-[0.05]" />
      </div>

      <div className="max-w-md mx-auto px-4 pb-8 relative z-10">
        {/* Top bar */}
        <div className="flex items-center justify-between py-4 sticky top-16 z-20 rounded-b-2xl px-3 -mx-1"
          style={{ background: "hsla(30, 30%, 18%, 0.9)", backdropFilter: "blur(12px)" }}>
          <Button variant="ghost" size="sm" onClick={onBack}
            className="text-amber-300/70 hover:text-amber-200 hover:bg-white/5">
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex items-center gap-2">
            <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt={kid.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-amber-600/50" />
            <span className="font-bold text-sm" style={{ color: px.text }}>{kid.name}</span>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full font-bold"
            style={{ background: px.badgeBg, color: px.badgeText }}>
            ⭐ {kid.total_xp}
          </span>
        </div>

        {/* XP bar */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 mb-6">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-extrabold" style={{ color: px.gold }}>{getLevelName(kid.current_level)}</span>
            <span className="font-medium" style={{ color: px.textMuted }}>{kid.total_xp}/{nextLevel} XP</span>
          </div>
          <div className="h-3.5 rounded-full overflow-hidden" style={{ background: px.xpBg }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: px.xpFill }}
            />
          </div>
        </motion.div>

        {/* Daily mission */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="mb-6 rounded-2xl overflow-hidden p-5 text-center"
            style={{
              background: "linear-gradient(135deg, hsl(35, 50%, 26%), hsl(25, 45%, 22%))",
              border: "2px solid hsl(35, 50%, 35%)",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.3)",
            }}>
            <div className="text-[10px] font-extrabold uppercase tracking-widest mb-1" style={{ color: px.gold }}>
              🎯 Mission du jour
            </div>
            <motion.div animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 2 }}
              className="text-5xl my-3">{todayMissionDetail.emoji}</motion.div>
            <h3 className="font-extrabold text-base" style={{ color: px.text }}>{todayMissionDetail.title}</h3>
            <p className="text-xs mt-1" style={{ color: px.textMuted }}>{todayMissionDetail.description}</p>
            <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full font-bold"
              style={{ background: px.badgeBg, color: px.badgeText }}>+{todayMissionDetail.xp_reward} XP</span>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            className="mb-6 rounded-2xl p-5 text-center"
            style={{ background: px.card, border: `1.5px solid ${px.cardBorder}`, boxShadow: px.cardShadow }}>
            <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}
              className="text-5xl mb-1">🎉</motion.div>
            <h3 className="font-extrabold text-sm" style={{ color: px.gold }}>Mission du jour terminée !</h3>
          </motion.div>
        )}

        {/* Quest Path — treasure map style */}
        <div className="relative">
          {/* Vertical path line */}
          <div className="absolute left-7 top-0 bottom-0 w-1 rounded-full"
            style={{ background: `linear-gradient(to bottom, ${px.amber}, hsl(35, 30%, 25%))` }} />

          {elements.map((el, elIdx) => {
            const isActive = el.id === kid.current_element_id;
            const isPast = elIdx < currentElementIndex;
            const isFuture = elIdx > currentElementIndex;
            const elMissions = allMissions.filter((m) => m.element_id === el.id);
            const elCompleted = elMissions.filter((m) => completedIds.has(m.id)).length;
            const elTotal = elMissions.length;
            const elProgress = elTotal > 0 ? (elCompleted / elTotal) * 100 : 0;
            const elementBadge = badges.find((b) => b.element_id === el.id);
            const badgeEarned = elementBadge ? earnedBadges.some((eb) => eb.badge_id === elementBadge.id) : false;

            return (
              <motion.div key={el.id}
                initial={{ opacity: 0, x: elIdx % 2 === 0 ? -30 : 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: elIdx * 0.15, type: "spring", stiffness: 100 }}
                className="relative mb-6">
                <div className="flex items-start gap-4 p-4 rounded-2xl ml-2 transition-all"
                  style={{
                    background: isActive ? px.cardActive : isFuture ? "hsla(35, 30%, 20%, 0.5)" : px.card,
                    border: isActive ? `2.5px solid ${px.amber}` : `1.5px solid ${isFuture ? "hsl(35, 20%, 25%)" : px.cardBorder}`,
                    boxShadow: isActive ? `0 0 30px hsla(35, 85%, 55%, 0.2), ${px.cardShadow}` : px.cardShadow,
                    opacity: isFuture ? 0.5 : 1,
                  }}>

                  {/* Node circle */}
                  <div className="relative shrink-0">
                    {isActive && (
                      <motion.div
                        animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -inset-2 rounded-full"
                        style={{ background: `radial-gradient(circle, hsla(35, 85%, 55%, 0.4), transparent)` }}
                      />
                    )}
                    <div className="relative w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-lg"
                      style={{
                        background: isActive
                          ? "linear-gradient(135deg, hsl(45, 90%, 70%), hsl(35, 85%, 55%))"
                          : isPast
                          ? "linear-gradient(135deg, hsl(35, 50%, 35%), hsl(35, 40%, 30%))"
                          : "hsl(35, 20%, 22%)",
                        border: isActive ? "3px solid hsl(45, 90%, 75%)" : isPast ? `3px solid ${px.amber}` : "3px solid hsl(35, 15%, 28%)",
                      }}>
                      {isFuture ? "🔒" : el.emoji}
                      {isPast && (
                        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: px.green }}>
                          <span className="text-[10px] text-white">✓</span>
                        </div>
                      )}
                      {isActive && (
                        <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: px.amber }}>
                          <span className="text-[10px] text-white">▶</span>
                        </motion.div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-extrabold text-sm" style={{ color: isActive ? px.gold : px.text }}>
                        {el.name}
                      </h3>
                      {badgeEarned && <span className="text-sm">{elementBadge?.emoji}</span>}
                    </div>
                    <p className="text-xs mb-2" style={{ color: px.textMuted }}>{el.description}</p>

                    {/* Progress bar */}
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 rounded-full overflow-hidden" style={{ background: px.xpBg }}>
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${isPast ? 100 : isFuture ? 0 : elProgress}%` }}
                          transition={{ duration: 1, delay: elIdx * 0.1 }}
                          className="h-full rounded-full"
                          style={{ background: px.xpFill }} />
                      </div>
                      <span className="text-[10px] font-bold shrink-0" style={{ color: px.textMuted }}>
                        {elCompleted}/{elTotal}
                      </span>
                    </div>

                    {/* Mission dots for active element */}
                    {isActive && elMissions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {elMissions.slice(0, 8).map((mission, mIdx) => {
                          const done = completedIds.has(mission.id);
                          return (
                            <motion.div key={mission.id}
                              initial={{ scale: 0 }} animate={{ scale: 1 }}
                              transition={{ delay: 0.3 + mIdx * 0.05, type: "spring" }}
                              className="w-10 h-10 rounded-full flex items-center justify-center text-sm shadow-md"
                              style={{
                                background: done
                                  ? "linear-gradient(135deg, hsl(35, 50%, 30%), hsl(35, 40%, 25%))"
                                  : "hsl(35, 20%, 20%)",
                                border: done ? `2px solid ${px.amber}` : "2px solid hsl(35, 15%, 25%)",
                              }}
                              title={mission.title}>
                              {done ? "✅" : mission.emoji}
                            </motion.div>
                          );
                        })}
                        {elMissions.length > 8 && (
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold"
                            style={{ background: "hsl(35, 20%, 20%)", color: px.textMuted }}>
                            +{elMissions.length - 8}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Trophy */}
          <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: elements.length * 0.15 + 0.2, type: "spring" }}
            className="relative text-center py-4 ml-2">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl"
              style={{
                background: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? "linear-gradient(135deg, hsl(45, 90%, 35%), hsl(35, 80%, 30%))"
                  : px.card,
                border: `2px solid ${currentElementIndex >= elements.length - 1 && completed.length > 0 ? "hsl(45, 90%, 55%)" : px.cardBorder}`,
                opacity: currentElementIndex >= elements.length - 1 && completed.length > 0 ? 1 : 0.4,
                boxShadow: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? "0 0 30px hsla(45, 90%, 50%, 0.3)" : "none",
              }}>
              <motion.span animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 3 }}
                className="text-4xl">🏆</motion.span>
              <div className="text-left">
                <div className="font-extrabold text-sm" style={{ color: px.gold }}>Maître Nomade</div>
                <div className="text-[10px] font-medium" style={{ color: px.textMuted }}>Termine tous les éléments</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Badges */}
        {earnedBadges.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="mt-4 rounded-2xl p-5"
            style={{ background: px.card, border: `1.5px solid ${px.cardBorder}`, boxShadow: px.cardShadow }}>
            <h3 className="font-extrabold text-sm mb-3 text-center" style={{ color: px.gold }}>🏅 Mes badges</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {earnedBadges.map((eb) => {
                const badge = badges.find((b) => b.id === eb.badge_id);
                if (!badge) return null;
                return (
                  <motion.div key={eb.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    className="flex flex-col items-center gap-0.5 p-2.5 rounded-2xl w-16"
                    style={{ background: "hsl(35, 50%, 28%)", border: `1px solid hsl(35, 50%, 38%)` }}>
                    <span className="text-2xl">{badge.emoji}</span>
                    <span className="text-[9px] font-bold text-center leading-tight" style={{ color: px.badgeText }}>{badge.name}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Coloring */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
          whileHover={{ scale: 1.02, y: -2 }}
          className="mt-4 rounded-2xl p-5 flex items-center gap-3 cursor-pointer"
          style={{
            background: "linear-gradient(135deg, hsl(35, 50%, 25%), hsl(340, 30%, 25%), hsl(270, 25%, 25%))",
            border: `1.5px solid hsl(35, 40%, 32%)`,
            boxShadow: "0 8px 30px rgba(0, 0, 0, 0.3)",
          }}
          onClick={() => navigate("/kids/coloriages")}>
          <div className="text-4xl">🎨</div>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: px.gold }}>100 coloriages</div>
            <div className="text-[10px]" style={{ color: px.textMuted }}>Camping-cars, animaux, volcans…</div>
          </div>
          <div className="text-xl font-bold" style={{ color: px.amber }}>→</div>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <div className="mt-4 rounded-2xl p-5"
            style={{ background: px.card, border: `1.5px solid ${px.cardBorder}`, boxShadow: px.cardShadow }}>
            <h3 className="font-extrabold text-xs mb-3 uppercase tracking-wider" style={{ color: px.textMuted }}>
              Dernières missions ✅
            </h3>
            <div className="space-y-2">
              {completed.slice(0, 4).map((c) => {
                const mission = allMissions.find((m) => m.id === c.mission_id);
                if (!mission) return null;
                return (
                  <div key={c.id} className="flex items-center gap-2 text-sm">
                    <span>{mission.emoji}</span>
                    <span className="flex-1 truncate text-xs font-medium" style={{ color: px.text }}>{mission.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                      style={{ background: px.badgeBg, color: px.badgeText }}>+{c.xp_earned}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
