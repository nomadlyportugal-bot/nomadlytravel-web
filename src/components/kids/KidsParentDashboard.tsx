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
import { motion } from "framer-motion";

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
      {/* Kids list as quest avatars */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {kids.map((kid) => (
          <motion.button
            key={kid.id}
            layout
            onClick={() => onSelectKid(kid.id)}
            className={`shrink-0 flex flex-col items-center gap-1 p-3 rounded-2xl transition-all min-w-[80px] ${
              selectedKidId === kid.id
                ? "bg-white shadow-lg ring-2 ring-primary/40 scale-105"
                : "bg-white/60 hover:bg-white/80 shadow-sm"
            }`}
          >
            <div className="text-4xl">{kid.avatar_emoji}</div>
            <span className="font-bold text-xs truncate max-w-[70px]">{kid.name}</span>
            <Badge variant="secondary" className="text-[10px] px-1.5">
              ⭐ {kid.total_xp}
            </Badge>
          </motion.button>
        ))}

        {/* Add button */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <button className="shrink-0 flex flex-col items-center justify-center gap-1 p-3 rounded-2xl border-2 border-dashed border-muted-foreground/30 hover:border-primary/50 hover:bg-primary/5 transition-all min-w-[80px] min-h-[100px]">
              <Plus className="h-6 w-6 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">Ajouter</span>
            </button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nouveau P'tit Nomade 🏕️</DialogTitle>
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
        <CardContent className="p-4 flex items-center gap-4">
          <div className="text-3xl">🎨</div>
          <div className="flex-1">
            <h3 className="font-bold text-sm">40 coloriages interactifs</h3>
            <p className="text-xs text-muted-foreground">Camping-cars, animaux, volcans…</p>
          </div>
          <Button variant="outline" size="sm" className="shrink-0 gap-1">
            <Palette className="h-4 w-4" /> Ouvrir
          </Button>
        </CardContent>
      </Card>

      {!selectedKid && kids.length > 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <div className="text-4xl mb-3">👆</div>
          <p className="text-sm">Sélectionnez un P'tit Nomade pour gérer sa quête</p>
        </div>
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

  const currentElement = elements.find((e: any) => e.id === kid.current_element_id);
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);
  const completedIds = completed.map((c: any) => c.mission_id);

  const availableMissions = allMissions.filter(
    (m: any) => m.element_id === kid.current_element_id && !completedIds.includes(m.id)
  );

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m: any) => m.id === todayDailyMission.mission_id)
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
      {/* Header with quest actions */}
      <Card className="bg-white/90 border-0 shadow-md">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="text-4xl">{kid.avatar_emoji}</div>
              <div>
                <h2 className="text-lg font-bold">{kid.name}</h2>
                <p className="text-xs text-muted-foreground">
                  {currentElement?.emoji} Nomade {currentElement?.name || "du Vent"} · {getLevelName(kid.current_level)}
                </p>
              </div>
            </div>
            <div className="flex gap-1.5">
              <Button variant="default" size="sm" onClick={onSwitchToChildView} className="gap-1">
                <Eye className="h-3.5 w-3.5" /> Quête
              </Button>
              <Button variant="ghost" size="icon" className="text-destructive h-8 w-8" onClick={onDelete}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* XP */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="font-medium">⭐ {kid.total_xp} XP</span>
              <span className="text-muted-foreground">→ {nextLevel} XP</span>
            </div>
            <Progress value={progress} className="h-2.5" />
          </div>

          {/* Element pills */}
          <div className="flex gap-1.5 mt-3 overflow-x-auto pb-1">
            {elements.map((el: any) => {
              const count = completed.filter(
                (c: any) => allMissions.find((m: any) => m.id === c.mission_id)?.element_id === el.id
              ).length;
              const isActive = el.id === kid.current_element_id;
              return (
                <div
                  key={el.id}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0 ${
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
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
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
                  <h4 className="font-medium text-sm">{todayMissionDetail.title}</h4>
                  <p className="text-xs text-muted-foreground">{todayMissionDetail.description}</p>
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
              <p className="text-xs mt-1">Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-xs text-muted-foreground mb-2">Pas encore de mission aujourd'hui</p>
              <Button size="sm" variant="outline" onClick={handleAssignDaily}>
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available missions */}
      <Card className="bg-white/90 border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            Missions · {currentElement?.emoji} {currentElement?.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {availableMissions.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-3">
              Toutes les missions terminées ! 🎉
            </p>
          ) : (
            <div className="space-y-1.5">
              {availableMissions.slice(0, 5).map((mission: any) => (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0">{mission.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-medium text-xs truncate">{mission.title}</h4>
                      <p className="text-[10px] text-muted-foreground truncate">{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge variant="secondary" className="text-[10px] px-1.5">+{mission.xp_reward}</Badge>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0"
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
      <Card className="bg-white/90 border-0 shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">
            🏅 Badges ({earnedBadges.length}/{badges.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-1.5">
            {badges.map((badge: any) => {
              const earned = earnedBadges.some((e: any) => e.badge_id === badge.id);
              return (
                <div
                  key={badge.id}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs ${
                    earned
                      ? "bg-primary/10 text-primary font-medium"
                      : "bg-muted/50 text-muted-foreground opacity-40"
                  }`}
                  title={badge.description}
                >
                  <span className="text-base">{badge.emoji}</span>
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
