import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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

  // Get current element index
  const currentElementIndex = elements.findIndex((e) => e.id === kid.current_element_id);

  return (
    <div className="min-h-screen" style={{
      background: "linear-gradient(180deg, hsl(45, 80%, 95%) 0%, hsl(180, 40%, 92%) 50%, hsl(250, 40%, 92%) 100%)"
    }}>
      <div className="max-w-md mx-auto px-4 pb-8">
        {/* Top bar */}
        <div className="flex items-center justify-between py-4 sticky top-16 z-10 backdrop-blur-md bg-white/60 rounded-b-2xl px-3 -mx-1">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-1" /> Retour
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xl">{kid.avatar_emoji}</span>
            <span className="font-bold text-sm">{kid.name}</span>
          </div>
          <Badge className="text-xs px-2">⭐ {kid.total_xp}</Badge>
        </div>

        {/* XP Progress bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 mb-6"
        >
          <div className="flex items-center justify-between text-xs mb-1.5 text-muted-foreground">
            <span className="font-bold">{getLevelName(kid.current_level)}</span>
            <span>{kid.total_xp}/{nextLevel} XP</span>
          </div>
          <Progress value={progress} className="h-3 rounded-full" />
        </motion.div>

        {/* Daily Mission Banner */}
        {todayMissionDetail && !todayDailyMission?.is_completed && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mb-6"
          >
            <Card className="border-2 border-primary/40 overflow-hidden bg-gradient-to-r from-primary/10 to-accent/10">
              <CardContent className="p-4 text-center">
                <div className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">
                  🎯 Mission du jour
                </div>
                <div className="text-4xl my-2">{todayMissionDetail.emoji}</div>
                <h3 className="font-bold text-base">{todayMissionDetail.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{todayMissionDetail.description}</p>
                <Badge variant="secondary" className="mt-2">+{todayMissionDetail.xp_reward} XP</Badge>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {todayDailyMission?.is_completed && (
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="mb-6">
            <Card className="border-2 border-primary/30 bg-gradient-to-r from-primary/5 to-accent/5">
              <CardContent className="p-4 text-center">
                <div className="text-4xl mb-1">🎉</div>
                <h3 className="font-bold text-sm">Mission du jour terminée !</h3>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── Quest Path ── */}
        <div className="relative">
          {elements.map((el, elIdx) => {
            const isActive = el.id === kid.current_element_id;
            const isPast = elIdx < currentElementIndex;
            const isFuture = elIdx > currentElementIndex;
            const elMissions = allMissions.filter((m) => m.element_id === el.id);
            const elCompleted = elMissions.filter((m) => completedIds.has(m.id)).length;
            const elTotal = elMissions.length;
            const elProgress = elTotal > 0 ? (elCompleted / elTotal) * 100 : 0;

            // Badge for this element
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
                  <div className="absolute left-7 top-full w-1 h-6 z-0"
                    style={{
                      background: isPast
                        ? "hsl(var(--primary))"
                        : "hsl(var(--muted-foreground) / 0.15)"
                    }}
                  />
                )}

                {/* Element node */}
                <div className={`relative flex items-start gap-4 p-4 rounded-2xl mb-6 transition-all ${
                  isActive
                    ? "bg-white shadow-lg border-2 border-primary/30 scale-[1.02]"
                    : isPast
                    ? "bg-white/80 shadow-sm border border-primary/10"
                    : "bg-muted/40 opacity-50"
                }`}>
                  {/* Circle indicator */}
                  <div className={`relative shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-2xl ${
                    isActive
                      ? "bg-primary/15 ring-2 ring-primary/40 ring-offset-2"
                      : isPast
                      ? "bg-primary/10"
                      : "bg-muted"
                  }`}>
                    {isFuture ? "🔒" : el.emoji}
                    {isPast && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                        <span className="text-[10px] text-white">✓</span>
                      </div>
                    )}
                    {isActive && (
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                      >
                        <span className="text-[10px] text-white">▶</span>
                      </motion.div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-sm">{el.name}</h3>
                      {badgeEarned && (
                        <span className="text-sm">{elementBadge?.emoji}</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{el.description}</p>

                    {/* Progress */}
                    <div className="flex items-center gap-2">
                      <Progress value={isPast ? 100 : isFuture ? 0 : elProgress} className="h-2 flex-1" />
                      <span className="text-[10px] font-bold text-muted-foreground shrink-0">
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
                              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm cursor-default transition-all ${
                                done
                                  ? "bg-primary/15 ring-1 ring-primary/30"
                                  : "bg-muted/60 ring-1 ring-muted-foreground/10"
                              }`}
                              title={mission.title}
                            >
                              {done ? "✅" : mission.emoji}
                            </motion.div>
                          );
                        })}
                        {elMissions.length > 8 && (
                          <div className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold bg-muted/60 text-muted-foreground">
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
            <div className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl ${
              currentElementIndex >= elements.length - 1 && completed.length > 0
                ? "bg-gradient-to-r from-yellow-100 to-amber-100 shadow-lg"
                : "bg-muted/30 opacity-40"
            }`}>
              <span className="text-3xl">🏆</span>
              <div className="text-left">
                <div className="font-bold text-sm">Maître Nomade</div>
                <div className="text-[10px] text-muted-foreground">Termine tous les éléments</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Badges Collection */}
        {earnedBadges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="mt-4 border-0 shadow-md bg-white/90">
              <CardContent className="p-4">
                <h3 className="font-bold text-sm mb-3 text-center">🏅 Mes badges</h3>
                <div className="flex flex-wrap gap-2 justify-center">
                  {earnedBadges.map((eb) => {
                    const badge = badges.find((b) => b.id === eb.badge_id);
                    if (!badge) return null;
                    return (
                      <motion.div
                        key={eb.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex flex-col items-center gap-0.5 p-2 rounded-xl bg-primary/5 w-16"
                      >
                        <span className="text-2xl">{badge.emoji}</span>
                        <span className="text-[9px] font-medium text-center leading-tight">{badge.name}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Coloring shortcut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-4"
        >
          <Card
            className="border-0 shadow-md bg-gradient-to-r from-amber-50 to-pink-50 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate("/kids/coloriages")}
          >
            <CardContent className="p-4 flex items-center gap-3">
              <div className="text-3xl">🎨</div>
              <div className="flex-1">
                <div className="font-bold text-sm">40 coloriages</div>
                <div className="text-[10px] text-muted-foreground">Camping-cars, animaux, volcans…</div>
              </div>
              <div className="text-lg">→</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent completed */}
        {completed.length > 0 && (
          <Card className="mt-4 border-0 shadow-sm bg-white/80">
            <CardContent className="p-4">
              <h3 className="font-bold text-xs mb-2 text-muted-foreground uppercase tracking-wider">
                Dernières missions ✅
              </h3>
              <div className="space-y-1.5">
                {completed.slice(0, 4).map((c) => {
                  const mission = allMissions.find((m) => m.id === c.mission_id);
                  if (!mission) return null;
                  return (
                    <div key={c.id} className="flex items-center gap-2 text-sm">
                      <span>{mission.emoji}</span>
                      <span className="flex-1 truncate text-xs">{mission.title}</span>
                      <Badge variant="secondary" className="text-[10px] px-1.5">+{c.xp_earned}</Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
