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

const px = {
  card: "rgba(255, 255, 255, 0.75)",
  cardBorder: "rgba(255, 255, 255, 0.6)",
  cardShadow: "0 8px 32px rgba(180, 120, 60, 0.12)",
  orange: "hsl(25, 90%, 55%)",
  orangeGrad: "linear-gradient(135deg, hsl(25, 90%, 55%), hsl(35, 95%, 55%))",
  text: "hsl(25, 50%, 25%)",
  textSoft: "hsl(25, 30%, 45%)",
  textMuted: "hsl(25, 20%, 55%)",
  xpBg: "hsl(35, 60%, 90%)",
  xpFill: "linear-gradient(90deg, hsl(35, 95%, 55%), hsl(25, 90%, 55%))",
  badgeBg: "hsl(35, 80%, 90%)",
  badgeText: "hsl(25, 70%, 40%)",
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

  const glassCard = {
    background: px.card,
    border: `1.5px solid ${px.cardBorder}`,
    boxShadow: px.cardShadow,
    backdropFilter: "blur(12px)",
  };

  return (
    <div
      className="min-h-screen"
      style={{ background: "linear-gradient(160deg, hsl(40, 100%, 92%) 0%, hsl(30, 95%, 88%) 40%, hsl(200, 70%, 92%) 100%)" }}
    >
      <div className="max-w-md mx-auto px-4 pb-8">
        {/* Top bar */}
        <div
          className="flex items-center justify-between py-4 sticky top-16 z-10 rounded-b-2xl px-3 -mx-1 backdrop-blur-xl"
          style={{ background: "rgba(255, 248, 235, 0.85)" }}
        >
          <Button variant="ghost" size="sm" onClick={onBack} style={{ color: px.textSoft }}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex items-center gap-2">
            <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt={kid.name} className="w-7 h-7 rounded-full object-cover" />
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
            <span className="font-black" style={{ color: px.orange }}>{getLevelName(kid.current_level)}</span>
            <span className="font-medium" style={{ color: px.textMuted }}>{kid.total_xp}/{nextLevel} XP</span>
          </div>
          <div className="h-3.5 rounded-full overflow-hidden" style={{ background: px.xpBg }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: px.xpFill }}
            />
          </div>
        </motion.div>

        {/* Daily mission */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            className="mb-6 rounded-3xl overflow-hidden p-5 text-center"
            style={{
              background: "linear-gradient(135deg, hsl(35, 95%, 90%), hsl(25, 90%, 88%))",
              border: "2px solid hsl(35, 80%, 82%)",
              boxShadow: "0 8px 30px rgba(200, 130, 50, 0.15)",
            }}>
            <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: px.orange }}>
              🎯 Mission du jour
            </div>
            <div className="text-5xl my-3">{todayMissionDetail.emoji}</div>
            <h3 className="font-black text-base" style={{ color: px.text }}>{todayMissionDetail.title}</h3>
            <p className="text-xs mt-1" style={{ color: px.textMuted }}>{todayMissionDetail.description}</p>
            <span className="inline-block mt-2 text-xs px-3 py-1 rounded-full font-bold"
              style={{ background: px.badgeBg, color: px.badgeText }}>+{todayMissionDetail.xp_reward} XP</span>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
            className="mb-6 rounded-3xl p-5 text-center" style={glassCard}>
            <div className="text-5xl mb-1">🎉</div>
            <h3 className="font-black text-sm" style={{ color: px.text }}>Mission du jour terminée !</h3>
          </motion.div>
        )}

        {/* Quest Path */}
        <div className="relative">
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
              <motion.div key={el.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: elIdx * 0.1 }} className="relative">
                {/* Connector */}
                {elIdx < elements.length - 1 && (
                  <div className="absolute left-7 top-full w-1.5 h-6 z-0 rounded-full"
                    style={{ background: isPast ? px.orange : "hsl(35, 30%, 85%)" }} />
                )}

                <div
                  className="relative flex items-start gap-4 p-4 rounded-3xl mb-6 transition-all"
                  style={{
                    ...glassCard,
                    background: isActive ? "rgba(255,255,255,0.9)" : isFuture ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.7)",
                    border: isActive ? `2.5px solid ${px.orange}` : glassCard.border,
                    boxShadow: isActive ? "0 12px 40px rgba(200, 130, 50, 0.18)" : glassCard.boxShadow,
                    opacity: isFuture ? 0.5 : 1,
                    transform: isActive ? "scale(1.02)" : "scale(1)",
                  }}>
                  {/* Circle */}
                  <div className="relative shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-2xl"
                    style={{
                      background: isActive ? "hsl(35, 90%, 88%)" : isPast ? "hsl(35, 60%, 90%)" : "hsl(35, 20%, 93%)",
                      border: isActive ? `3px solid ${px.orange}` : "3px solid transparent",
                      boxShadow: isActive ? `0 0 20px hsla(35, 90%, 55%, 0.3)` : "none",
                    }}>
                    {isFuture ? "🔒" : el.emoji}
                    {isPast && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: "hsl(140, 60%, 45%)" }}>
                        <span className="text-[10px] text-white">✓</span>
                      </div>
                    )}
                    {isActive && (
                      <motion.div animate={{ scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: px.orange }}>
                        <span className="text-[10px] text-white">▶</span>
                      </motion.div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-black text-sm" style={{ color: px.text }}>{el.name}</h3>
                      {badgeEarned && <span className="text-sm">{elementBadge?.emoji}</span>}
                    </div>
                    <p className="text-xs mb-2" style={{ color: px.textMuted }}>{el.description}</p>
                    <div className="flex items-center gap-2">
                      <div className="h-2.5 flex-1 rounded-full overflow-hidden" style={{ background: px.xpBg }}>
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${isPast ? 100 : isFuture ? 0 : elProgress}%`, background: px.xpFill }} />
                      </div>
                      <span className="text-[10px] font-bold shrink-0" style={{ color: px.textMuted }}>
                        {elCompleted}/{elTotal}
                      </span>
                    </div>

                    {isActive && elMissions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {elMissions.slice(0, 8).map((mission) => {
                          const done = completedIds.has(mission.id);
                          return (
                            <motion.div key={mission.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
                              className="w-10 h-10 rounded-full flex items-center justify-center text-sm"
                              style={{
                                background: done ? "hsl(35, 90%, 88%)" : "hsl(35, 20%, 93%)",
                                border: done ? "2px solid hsl(35, 80%, 70%)" : "2px solid hsl(35, 15%, 88%)",
                              }}
                              title={mission.title}>
                              {done ? "✅" : mission.emoji}
                            </motion.div>
                          );
                        })}
                        {elMissions.length > 8 && (
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold"
                            style={{ background: "hsl(35, 20%, 93%)", color: px.textMuted }}>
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
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ delay: elements.length * 0.1 + 0.2 }} className="text-center py-4">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-3xl"
              style={{
                background: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? "linear-gradient(135deg, hsl(45, 95%, 85%), hsl(35, 90%, 82%))"
                  : "rgba(255,255,255,0.4)",
                border: "2px solid hsl(40, 80%, 80%)",
                opacity: currentElementIndex >= elements.length - 1 && completed.length > 0 ? 1 : 0.4,
                boxShadow: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? "0 8px 30px rgba(200, 150, 50, 0.2)" : "none",
              }}>
              <span className="text-4xl">🏆</span>
              <div className="text-left">
                <div className="font-black text-sm" style={{ color: px.text }}>Maître Nomade</div>
                <div className="text-[10px] font-medium" style={{ color: px.textMuted }}>Termine tous les éléments</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Badges */}
        {earnedBadges.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="mt-4 rounded-3xl p-5" style={glassCard}>
            <h3 className="font-black text-sm mb-3 text-center" style={{ color: px.text }}>🏅 Mes badges</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {earnedBadges.map((eb) => {
                const badge = badges.find((b) => b.id === eb.badge_id);
                if (!badge) return null;
                return (
                  <motion.div key={eb.id} initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="flex flex-col items-center gap-0.5 p-2.5 rounded-2xl w-16"
                    style={{ background: "hsl(35, 90%, 88%)" }}>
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
          className="mt-4 rounded-3xl p-5 flex items-center gap-3 cursor-pointer transition-all hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, hsl(35, 90%, 88%), hsl(340, 60%, 90%), hsl(270, 50%, 92%))",
            border: "1.5px solid rgba(255,255,255,0.7)",
            boxShadow: "0 8px 30px rgba(180, 100, 80, 0.12)",
          }}
          onClick={() => navigate("/kids/coloriages")}>
          <div className="text-4xl">🎨</div>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: px.text }}>100 coloriages</div>
            <div className="text-[10px]" style={{ color: px.textMuted }}>Camping-cars, animaux, volcans…</div>
          </div>
          <div className="text-xl font-bold" style={{ color: px.orange }}>→</div>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <div className="mt-4 rounded-3xl p-5" style={glassCard}>
            <h3 className="font-black text-xs mb-3 uppercase tracking-wider" style={{ color: px.textMuted }}>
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
