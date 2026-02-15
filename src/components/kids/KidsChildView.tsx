import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  KidsProfile,
  useKidsElements,
  useKidsCompletedMissions,
  useKidsEarnedBadges,
  useKidsBadges,
  useKidsDailyMissions,
  useAllKidsMissions,
  getLevelName,
  getXpForNextLevel,
} from "@/hooks/useKidsQuest";
import { motion } from "framer-motion";
import treasureMap from "@/assets/kids-treasure-map.png";

const pixar = {
  cardBg: "hsl(35, 40%, 32%)",
  cardBorder: "hsl(35, 35%, 42%)",
  cardBgLight: "hsl(35, 42%, 38%)",
  textPrimary: "hsl(45, 100%, 95%)",
  textSecondary: "hsl(40, 60%, 78%)",
  textMuted: "hsl(40, 35%, 65%)",
  accent: "hsl(35, 85%, 55%)",
  accentGlow: "hsl(35, 95%, 65%)",
  progressBg: "hsl(35, 25%, 25%)",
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

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  const currentElementIndex = elements.findIndex((e) => e.id === kid.current_element_id);

  return (
    <div className="min-h-screen relative" style={{ background: "hsl(30, 28%, 26%)" }}>
      {/* Subtle map background */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage: `url(${treasureMap})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative max-w-md mx-auto px-4 pb-8">
        {/* Top bar */}
        <div
          className="flex items-center justify-between py-4 sticky top-16 z-10 rounded-b-2xl px-3 -mx-1 backdrop-blur-md"
          style={{ background: "hsla(30, 30%, 15%, 0.8)" }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            style={{ color: pixar.textSecondary }}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xl">{kid.avatar_emoji}</span>
            <span className="font-bold text-sm" style={{ color: pixar.textPrimary }}>{kid.name}</span>
          </div>
          <span
            className="text-xs px-2 py-1 rounded-full font-bold"
            style={{ background: "hsla(35, 60%, 28%, 0.8)", color: pixar.accentGlow }}
          >
            ⭐ {kid.total_xp}
          </span>
        </div>

        {/* XP Progress */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 mb-6"
        >
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold" style={{ color: pixar.accentGlow }}>{getLevelName(kid.current_level)}</span>
            <span style={{ color: pixar.textMuted }}>{kid.total_xp}/{nextLevel} XP</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: pixar.progressBg }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${pixar.accent}, ${pixar.accentGlow})` }}
            />
          </div>
        </motion.div>

        {/* Daily Mission Banner */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6 rounded-2xl overflow-hidden p-4 text-center"
            style={{
              background: `linear-gradient(135deg, hsla(35, 60%, 30%, 0.8), hsla(25, 50%, 25%, 0.8))`,
              border: `2px solid hsla(35, 80%, 50%, 0.4)`,
              boxShadow: "0 0 30px hsla(35, 80%, 50%, 0.15)",
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: pixar.accentGlow }}>
              🎯 Mission du jour
            </div>
            <div className="text-4xl my-2">{todayMissionDetail.emoji}</div>
            <h3 className="font-bold text-base" style={{ color: pixar.textPrimary }}>{todayMissionDetail.title}</h3>
            <p className="text-xs mt-1" style={{ color: pixar.textMuted }}>{todayMissionDetail.description}</p>
            <span
              className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full font-bold"
              style={{ background: "hsla(35, 60%, 28%, 0.8)", color: pixar.accentGlow }}
            >
              +{todayMissionDetail.xp_reward} XP
            </span>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="mb-6 rounded-2xl p-4 text-center"
            style={{
              background: `linear-gradient(135deg, ${pixar.cardBgLight}, ${pixar.cardBg})`,
              border: `2px solid hsla(35, 80%, 50%, 0.3)`,
            }}
          >
            <div className="text-4xl mb-1">🎉</div>
            <h3 className="font-bold text-sm" style={{ color: pixar.textPrimary }}>Mission du jour terminée !</h3>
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
            const badgeEarned = elementBadge
              ? earnedBadges.some((eb) => eb.badge_id === elementBadge.id)
              : false;

            return (
              <motion.div
                key={el.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: elIdx * 0.12 }}
                className="relative"
              >
                {/* Vertical connector */}
                {elIdx < elements.length - 1 && (
                  <div
                    className="absolute left-7 top-full w-1 h-6 z-0 rounded-full"
                    style={{
                      background: isPast
                        ? pixar.accent
                        : "hsla(35, 20%, 30%, 0.3)"
                    }}
                  />
                )}

                {/* Element node */}
                <div
                  className="relative flex items-start gap-4 p-4 rounded-2xl mb-6 transition-all"
                  style={{
                    background: isActive
                      ? `linear-gradient(135deg, ${pixar.cardBgLight}, ${pixar.cardBg})`
                      : isPast
                      ? "hsla(35, 40%, 25%, 0.6)"
                      : "hsla(35, 20%, 20%, 0.3)",
                    border: isActive
                      ? `2px solid hsla(35, 80%, 50%, 0.4)`
                      : isPast
                      ? `1px solid hsla(35, 40%, 30%, 0.3)`
                      : "1px solid transparent",
                    boxShadow: isActive ? "0 8px 32px rgba(0,0,0,0.3)" : "none",
                    opacity: isFuture ? 0.4 : 1,
                    transform: isActive ? "scale(1.02)" : "scale(1)",
                  }}
                >
                  {/* Circle indicator */}
                  <div
                    className="relative shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-2xl"
                    style={{
                      background: isActive
                        ? "hsla(35, 80%, 50%, 0.2)"
                        : isPast
                        ? "hsla(35, 60%, 40%, 0.15)"
                        : "hsla(35, 20%, 25%, 0.5)",
                      border: isActive
                        ? `2px solid ${pixar.accent}`
                        : "2px solid transparent",
                      boxShadow: isActive ? `0 0 15px hsla(35, 80%, 50%, 0.3)` : "none",
                    }}
                  >
                    {isFuture ? "🔒" : el.emoji}
                    {isPast && (
                      <div
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: pixar.accent }}
                      >
                        <span className="text-[10px] text-white">✓</span>
                      </div>
                    )}
                    {isActive && (
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: pixar.accentGlow }}
                      >
                        <span className="text-[10px] text-white">▶</span>
                      </motion.div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-sm" style={{ color: pixar.textPrimary }}>{el.name}</h3>
                      {badgeEarned && <span className="text-sm">{elementBadge?.emoji}</span>}
                    </div>
                    <p className="text-xs mb-2" style={{ color: pixar.textMuted }}>{el.description}</p>

                    {/* Progress */}
                    <div className="flex items-center gap-2">
                      <div className="h-2 flex-1 rounded-full overflow-hidden" style={{ background: pixar.progressBg }}>
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${isPast ? 100 : isFuture ? 0 : elProgress}%`,
                            background: `linear-gradient(90deg, ${pixar.accent}, ${pixar.accentGlow})`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-bold shrink-0" style={{ color: pixar.textMuted }}>
                        {elCompleted}/{elTotal}
                      </span>
                    </div>

                    {/* Mission nodes for active element */}
                    {isActive && elMissions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {elMissions.slice(0, 8).map((mission) => {
                          const done = completedIds.has(mission.id);
                          return (
                            <motion.div
                              key={mission.id}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="w-9 h-9 rounded-full flex items-center justify-center text-sm cursor-default transition-all"
                              style={{
                                background: done
                                  ? "hsla(35, 80%, 50%, 0.2)"
                                  : "hsla(35, 20%, 25%, 0.5)",
                                border: done
                                  ? `1px solid hsla(35, 80%, 50%, 0.4)`
                                  : "1px solid hsla(35, 30%, 30%, 0.3)",
                              }}
                              title={mission.title}
                            >
                              {done ? "✅" : mission.emoji}
                            </motion.div>
                          );
                        })}
                        {elMissions.length > 8 && (
                          <div
                            className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold"
                            style={{ background: "hsla(35, 20%, 25%, 0.5)", color: pixar.textMuted }}
                          >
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

          {/* Final treasure */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: elements.length * 0.12 + 0.2 }}
            className="text-center py-4"
          >
            <div
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl"
              style={{
                background: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? `linear-gradient(135deg, hsla(40, 70%, 30%, 0.8), hsla(35, 60%, 25%, 0.8))`
                  : "hsla(35, 20%, 20%, 0.3)",
                border: `1px solid hsla(35, 60%, 40%, 0.3)`,
                opacity: currentElementIndex >= elements.length - 1 && completed.length > 0 ? 1 : 0.4,
                boxShadow: currentElementIndex >= elements.length - 1 && completed.length > 0
                  ? "0 0 30px hsla(40, 70%, 50%, 0.2)"
                  : "none",
              }}
            >
              <span className="text-3xl">🏆</span>
              <div className="text-left">
                <div className="font-bold text-sm" style={{ color: pixar.textPrimary }}>Maître Nomade</div>
                <div className="text-[10px]" style={{ color: pixar.textMuted }}>Termine tous les éléments</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Badges */}
        {earnedBadges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-4 rounded-2xl p-4"
            style={{
              background: pixar.cardBg,
              border: `1px solid ${pixar.cardBorder}`,
              boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
            }}
          >
            <h3 className="font-bold text-sm mb-3 text-center" style={{ color: pixar.textPrimary }}>🏅 Mes badges</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {earnedBadges.map((eb) => {
                const badge = badges.find((b) => b.id === eb.badge_id);
                if (!badge) return null;
                return (
                  <motion.div
                    key={eb.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex flex-col items-center gap-0.5 p-2 rounded-xl w-16"
                    style={{ background: "hsla(35, 80%, 50%, 0.1)" }}
                  >
                    <span className="text-2xl">{badge.emoji}</span>
                    <span className="text-[9px] font-medium text-center leading-tight" style={{ color: pixar.accentGlow }}>{badge.name}</span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Coloring shortcut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-4 rounded-2xl p-4 flex items-center gap-3 cursor-pointer transition-all hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, hsl(35, 60%, 25%), hsl(340, 30%, 25%))",
            border: `1px solid ${pixar.cardBorder}`,
            boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
          }}
          onClick={() => navigate("/kids/coloriages")}
        >
          <div className="text-3xl">🎨</div>
          <div className="flex-1">
            <div className="font-bold text-sm" style={{ color: pixar.textPrimary }}>100 coloriages</div>
            <div className="text-[10px]" style={{ color: pixar.textMuted }}>Camping-cars, animaux, volcans…</div>
          </div>
          <div className="text-lg" style={{ color: pixar.accentGlow }}>→</div>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <div
            className="mt-4 rounded-2xl p-4"
            style={{
              background: pixar.cardBg,
              border: `1px solid ${pixar.cardBorder}`,
            }}
          >
            <h3 className="font-bold text-xs mb-2 uppercase tracking-wider" style={{ color: pixar.textMuted }}>
              Dernières missions ✅
            </h3>
            <div className="space-y-1.5">
              {completed.slice(0, 4).map((c) => {
                const mission = allMissions.find((m) => m.id === c.mission_id);
                if (!mission) return null;
                return (
                  <div key={c.id} className="flex items-center gap-2 text-sm">
                    <span>{mission.emoji}</span>
                    <span className="flex-1 truncate text-xs" style={{ color: pixar.textPrimary }}>{mission.title}</span>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                      style={{ background: "hsla(35, 60%, 28%, 0.8)", color: pixar.accentGlow }}
                    >
                      +{c.xp_earned}
                    </span>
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
