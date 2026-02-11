import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft } from "lucide-react";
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
  const { data: elements = [] } = useKidsElements();
  const { data: completed = [] } = useKidsCompletedMissions(kid.id);
  const { data: earnedBadges = [] } = useKidsEarnedBadges(kid.id);
  const { data: badges = [] } = useKidsBadges();
  const { data: dailyMissions = [] } = useKidsDailyMissions(kid.id);
  const { data: allMissions = [] } = useAllKidsMissions();

  const currentElement = elements.find((e) => e.id === kid.current_element_id);
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Back */}
      <Button variant="ghost" size="sm" onClick={onBack}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Retour
      </Button>

      {/* Avatar & Name - big for kids */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <div className="text-7xl mb-3">{kid.avatar_emoji}</div>
        <h1 className="text-2xl font-extrabold">{kid.name}</h1>
        <p className="text-lg mt-1">
          {currentElement?.emoji} Nomade {currentElement?.name}
        </p>
        <Badge className="mt-2 text-sm px-3 py-1">
          {getLevelName(kid.current_level)}
        </Badge>
      </motion.div>

      {/* XP bar - visual for kids */}
      <Card className="bg-gradient-to-r from-primary/10 to-accent/10 border-0">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold">⭐ {kid.total_xp} XP</span>
            <span className="text-xs text-muted-foreground">→ {nextLevel} XP</span>
          </div>
          <Progress value={progress} className="h-4 rounded-full" />
        </CardContent>
      </Card>

      {/* Daily mission */}
      {todayMissionDetail && !todayDailyMission?.is_completed && (
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-transparent">
            <CardContent className="p-5 text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-primary mb-2">
                🎯 Mission du jour
              </div>
              <div className="text-4xl mb-3">{todayMissionDetail.emoji}</div>
              <h3 className="text-lg font-bold mb-1">{todayMissionDetail.title}</h3>
              <p className="text-sm text-muted-foreground">{todayMissionDetail.description}</p>
              <Badge variant="secondary" className="mt-3">
                +{todayMissionDetail.xp_reward} XP
              </Badge>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {todayDailyMission?.is_completed && (
        <Card className="border-2 border-primary/30">
          <CardContent className="p-5 text-center">
            <div className="text-4xl mb-2">🎉</div>
            <h3 className="font-bold">Bravo !</h3>
            <p className="text-sm text-muted-foreground">Mission du jour terminée !</p>
          </CardContent>
        </Card>
      )}

      {/* Element progress */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-bold text-sm mb-3">Mon parcours</h3>
          <div className="space-y-3">
            {elements.map((el, i) => {
              const count = completed.filter(
                (c) => allMissions.find((m) => m.id === c.mission_id)?.element_id === el.id
              ).length;
              const isActive = el.id === kid.current_element_id;
              const total = allMissions.filter((m) => m.element_id === el.id).length;
              const pct = total > 0 ? (count / total) * 100 : 0;

              return (
                <motion.div
                  key={el.id}
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className={`p-3 rounded-xl ${isActive ? "bg-primary/10 ring-1 ring-primary/30" : "bg-muted/50"}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{el.emoji}</span>
                      <span className="font-medium text-sm">{el.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{count}/{total}</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Badges earned */}
      {earnedBadges.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold text-sm mb-3">Mes badges 🏅</h3>
            <div className="flex flex-wrap gap-3 justify-center">
              {earnedBadges.map((eb) => {
                const badge = badges.find((b) => b.id === eb.badge_id);
                if (!badge) return null;
                return (
                  <motion.div
                    key={eb.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex flex-col items-center gap-1 p-3 rounded-xl bg-primary/5"
                  >
                    <span className="text-3xl">{badge.emoji}</span>
                    <span className="text-xs font-medium text-center">{badge.name}</span>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent completed */}
      {completed.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-bold text-sm mb-3">Dernières missions ✅</h3>
            <div className="space-y-2">
              {completed.slice(0, 5).map((c) => {
                const mission = allMissions.find((m) => m.id === c.mission_id);
                if (!mission) return null;
                return (
                  <div key={c.id} className="flex items-center gap-2 text-sm">
                    <span>{mission.emoji}</span>
                    <span className="flex-1 truncate">{mission.title}</span>
                    <Badge variant="secondary" className="text-xs">+{c.xp_earned}</Badge>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
