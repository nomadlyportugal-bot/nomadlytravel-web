import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Eye, Sparkles, Palette } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  KidsProfile,
  useCreateKidProfile,
  useDeleteKidProfile,
  useKidsElements,
  useKidsCompletedMissions,
  useKidsEarnedBadges,
  useKidsBadges,
  useAllKidsMissions,
  useKidsDailyMissions,
  useValidateMission,
  useAssignDailyMission,
  getLevelName,
  getXpForNextLevel,
  AVATAR_OPTIONS,
} from "@/hooks/useKidsQuest";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  userId: string;
  kids: KidsProfile[];
  selectedKidId: string | null;
  onSelectKid: (id: string | null) => void;
  onSwitchToChildView: (kidId: string) => void;
}

export const KidsParentDashboard = ({ userId, kids, selectedKidId, onSelectKid, onSwitchToChildView }: Props) => {
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAge, setNewAge] = useState("7");
  const [newAvatar, setNewAvatar] = useState("🧒");

  const { data: elements = [] } = useKidsElements();
  const { data: allMissions = [] } = useAllKidsMissions();
  const { data: badges = [] } = useKidsBadges();
  const createKid = useCreateKidProfile();
  const deleteKid = useDeleteKidProfile();

  const selectedKid = kids.find((k) => k.id === selectedKidId);

  const handleCreate = () => {
    if (!newName.trim()) return;
    createKid.mutate(
      { parent_id: userId, name: newName.trim(), age: parseInt(newAge), avatar_emoji: newAvatar },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setNewName("");
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Kids list */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {kids.map((kid) => (
          <motion.div key={kid.id} layout>
            <Card
              className={`cursor-pointer transition-all ${
                selectedKidId === kid.id ? "ring-2 ring-primary shadow-lg" : "hover:shadow-md"
              }`}
              onClick={() => onSelectKid(kid.id)}
            >
              <CardContent className="p-4 text-center">
                <div className="text-4xl mb-2">{kid.avatar_emoji}</div>
                <h3 className="font-bold text-sm truncate">{kid.name}</h3>
                <p className="text-xs text-muted-foreground">{kid.age} ans</p>
                <Badge variant="secondary" className="mt-2 text-xs">
                  {kid.total_xp} XP
                </Badge>
              </CardContent>
            </Card>
          </motion.div>
        ))}

        {/* Add button */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Card className="cursor-pointer border-dashed hover:border-primary hover:bg-primary/5 transition-all">
              <CardContent className="p-4 flex flex-col items-center justify-center h-full min-h-[140px]">
                <Plus className="h-8 w-8 text-muted-foreground mb-2" />
                <span className="text-sm text-muted-foreground">Ajouter</span>
              </CardContent>
            </Card>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau P'tit Nomade</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Prénom</label>
                <Input
                  placeholder="Prénom de l'enfant"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Âge</label>
                <Select value={newAge} onValueChange={setNewAge}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 11 }, (_, i) => i + 3).map((age) => (
                      <SelectItem key={age} value={String(age)}>{age} ans</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setNewAvatar(emoji)}
                      className={`text-3xl p-2 rounded-lg transition-all ${
                        newAvatar === emoji ? "bg-primary/20 ring-2 ring-primary" : "hover:bg-muted"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleCreate} className="w-full" disabled={createKid.isPending}>
                {createKid.isPending ? "Création..." : "Créer le profil 🎉"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected kid details */}
      {selectedKid && (
        <KidDetailPanel
          kid={selectedKid}
          elements={elements}
          allMissions={allMissions}
          badges={badges}
          userId={userId}
          onDelete={() => {
            deleteKid.mutate(selectedKid.id);
            onSelectKid(null);
          }}
          onSwitchToChildView={() => onSwitchToChildView(selectedKid.id)}
        />
      )}

      {/* Coloring shortcut */}
      <Card className="bg-gradient-to-r from-amber-50 to-pink-50 border-0 shadow-md cursor-pointer hover:shadow-lg transition-shadow"
        onClick={() => navigate("/kids/coloriages")}
      >
        <CardContent className="p-4 sm:p-6 flex items-center gap-4">
          <div className="text-4xl">🎨</div>
          <div className="flex-1">
            <h3 className="font-bold">40 coloriages interactifs</h3>
            <p className="text-sm text-muted-foreground">Camping-cars, animaux, volcans… à colorier sur l'écran !</p>
          </div>
          <Button variant="outline" size="sm" className="shrink-0 gap-1">
            <Palette className="h-4 w-4" /> Ouvrir
          </Button>
        </CardContent>
      </Card>

      {!selectedKid && kids.length > 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-muted-foreground">
            <div className="text-4xl mb-3">👆</div>
            <p>Sélectionnez un P'tit Nomade pour voir sa progression</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// Sub-component for kid detail
function KidDetailPanel({
  kid,
  elements,
  allMissions,
  badges,
  userId,
  onDelete,
  onSwitchToChildView,
}: {
  kid: KidsProfile;
  elements: any[];
  allMissions: any[];
  badges: any[];
  userId: string;
  onDelete: () => void;
  onSwitchToChildView: () => void;
}) {
  const { data: completed = [] } = useKidsCompletedMissions(kid.id);
  const { data: earnedBadges = [] } = useKidsEarnedBadges(kid.id);
  const { data: dailyMissions = [] } = useKidsDailyMissions(kid.id);
  const validateMission = useValidateMission();
  const assignDaily = useAssignDailyMission();

  const currentElement = elements.find((e) => e.id === kid.current_element_id);
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);

  // Get completed mission IDs
  const completedIds = completed.map((c) => c.mission_id);

  // Missions for current element, not yet completed
  const availableMissions = allMissions.filter(
    (m) => m.element_id === kid.current_element_id && !completedIds.includes(m.id)
  );

  // Today's daily mission details
  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  const handleAssignDaily = () => {
    if (kid.current_element_id) {
      assignDaily.mutate({ kidId: kid.id, elementId: kid.current_element_id });
    }
  };

  const handleValidate = (missionId: string, xpReward: number) => {
    validateMission.mutate({ kidId: kid.id, missionId, parentId: userId, xpReward });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Progress overview */}
      <Card>
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">{kid.avatar_emoji}</div>
              <div>
                <h2 className="text-xl font-bold">{kid.name}</h2>
                <p className="text-sm text-muted-foreground">
                  {currentElement?.emoji} Nomade {currentElement?.name || "du Vent"} · {getLevelName(kid.current_level)}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onSwitchToChildView}>
                <Eye className="h-4 w-4 mr-1" /> Vue enfant
              </Button>
              <Button variant="ghost" size="icon" className="text-destructive" onClick={onDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* XP Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{kid.total_xp} XP</span>
              <span className="text-muted-foreground">Prochain niveau : {nextLevel} XP</span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>

          {/* Element progress */}
          <div className="flex gap-2 mt-4 overflow-x-auto pb-1">
            {elements.map((el) => {
              const count = completed.filter(
                (c) => allMissions.find((m) => m.id === c.mission_id)?.element_id === el.id
              ).length;
              const isActive = el.id === kid.current_element_id;
              return (
                <div
                  key={el.id}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium shrink-0 ${
                    isActive ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <span>{el.emoji}</span>
                  <span>{count}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Daily mission */}
      <Card className="bg-gradient-to-r from-primary/5 to-accent/5 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            Mission du jour
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayMissionDetail && !todayDailyMission?.is_completed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{todayMissionDetail.emoji}</span>
                <div>
                  <h4 className="font-medium">{todayMissionDetail.title}</h4>
                  <p className="text-sm text-muted-foreground">{todayMissionDetail.description}</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleValidate(todayMissionDetail.id, todayMissionDetail.xp_reward)}
                disabled={validateMission.isPending}
              >
                ✅ Valider
              </Button>
            </div>
          ) : todayDailyMission?.is_completed ? (
            <div className="text-center py-2 text-muted-foreground">
              <span className="text-2xl">🎉</span>
              <p className="text-sm mt-1">Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-sm text-muted-foreground mb-3">Pas encore de mission aujourd'hui</p>
              <Button size="sm" variant="outline" onClick={handleAssignDaily}>
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available missions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Missions disponibles · {currentElement?.emoji} {currentElement?.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {availableMissions.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Toutes les missions de cet élément sont terminées ! 🎉
            </p>
          ) : (
            <div className="space-y-2">
              {availableMissions.slice(0, 5).map((mission) => (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{mission.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-medium text-sm truncate">{mission.title}</h4>
                      <p className="text-xs text-muted-foreground truncate">{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary" className="text-xs">+{mission.xp_reward} XP</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleValidate(mission.id, mission.xp_reward)}
                      disabled={validateMission.isPending}
                    >
                      ✅
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Badges */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Badges ({earnedBadges.length}/{badges.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {badges.map((badge) => {
              const earned = earnedBadges.some((e) => e.badge_id === badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs ${
                    earned
                      ? "bg-primary/10 text-primary font-medium"
                      : "bg-muted/50 text-muted-foreground opacity-50"
                  }`}
                  title={badge.description}
                >
                  <span className="text-lg">{badge.emoji}</span>
                  <span>{badge.name}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
