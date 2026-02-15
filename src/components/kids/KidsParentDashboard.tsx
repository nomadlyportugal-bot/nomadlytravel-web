import { useState } from "react";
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

// Pixar color palette — warm & luminous
const pixar = {
  cardBg: "hsl(35, 40%, 32%)",
  cardBorder: "hsl(35, 35%, 42%)",
  cardBgLight: "hsl(35, 42%, 38%)",
  textPrimary: "hsl(45, 100%, 95%)",
  textSecondary: "hsl(40, 60%, 78%)",
  textMuted: "hsl(40, 35%, 65%)",
  accent: "hsl(35, 85%, 55%)",
  accentGlow: "hsl(35, 95%, 65%)",
  badgeBg: "hsl(35, 50%, 38%)",
  progressBg: "hsl(35, 25%, 25%)",
  inputBg: "hsl(30, 30%, 22%)",
};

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
            className="shrink-0 flex flex-col items-center gap-1 p-3 rounded-2xl transition-all min-w-[80px]"
            style={{
              background: selectedKidId === kid.id
                ? `linear-gradient(135deg, ${pixar.cardBgLight}, ${pixar.cardBg})`
                : "hsla(35, 40%, 25%, 0.5)",
              border: selectedKidId === kid.id
                ? `2px solid ${pixar.accentGlow}`
                : `1px solid ${pixar.cardBorder}`,
              boxShadow: selectedKidId === kid.id
                ? `0 0 20px hsla(35, 80%, 50%, 0.3)`
                : "none",
              transform: selectedKidId === kid.id ? "scale(1.05)" : "scale(1)",
            }}
          >
            <div className="text-4xl drop-shadow-lg">{kid.avatar_emoji}</div>
            <span className="font-bold text-xs truncate max-w-[70px]" style={{ color: pixar.textPrimary }}>
              {kid.name}
            </span>
            <span
              className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
              style={{ background: pixar.badgeBg, color: pixar.accentGlow }}
            >
              ⭐ {kid.total_xp}
            </span>
          </motion.button>
        ))}

        {/* Add button */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <button
              className="shrink-0 flex flex-col items-center justify-center gap-1 p-3 rounded-2xl transition-all min-w-[80px] min-h-[100px] hover:scale-105"
              style={{
                border: `2px dashed ${pixar.textMuted}`,
                color: pixar.textMuted,
              }}
            >
              <Plus className="h-6 w-6" />
              <span className="text-[10px]">Ajouter</span>
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "hsl(30, 30%, 15%)", border: `1px solid ${pixar.cardBorder}` }}>
            <DialogHeader>
              <DialogTitle style={{ color: pixar.textPrimary }}>Nouveau P'tit Nomade 🏕️</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <label className="text-sm font-medium mb-2 block" style={{ color: pixar.textSecondary }}>Prénom</label>
                <Input
                  placeholder="Prénom de l'enfant"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{ background: pixar.inputBg, borderColor: pixar.cardBorder, color: pixar.textPrimary }}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block" style={{ color: pixar.textSecondary }}>Âge</label>
                <Select value={newAge} onValueChange={setNewAge}>
                  <SelectTrigger style={{ background: pixar.inputBg, borderColor: pixar.cardBorder, color: pixar.textPrimary }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 11 }, (_, i) => i + 3).map((age) => (
                      <SelectItem key={age} value={String(age)}>{age} ans</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block" style={{ color: pixar.textSecondary }}>Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => setNewAvatar(emoji)}
                      className="text-3xl p-2 rounded-lg transition-all"
                      style={{
                        background: newAvatar === emoji ? "hsla(35, 80%, 50%, 0.3)" : "transparent",
                        border: newAvatar === emoji ? `2px solid ${pixar.accent}` : "2px solid transparent",
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full font-bold text-white border-0"
                disabled={createKid.isPending}
                style={{ background: `linear-gradient(135deg, hsl(35, 80%, 45%), hsl(25, 80%, 45%))` }}
              >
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
      <div
        className="rounded-2xl p-4 flex items-center gap-4 cursor-pointer transition-all hover:scale-[1.02]"
        style={{
          background: "linear-gradient(135deg, hsl(35, 60%, 25%), hsl(340, 30%, 25%))",
          border: `1px solid ${pixar.cardBorder}`,
          boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
        }}
        onClick={() => navigate("/kids/coloriages")}
      >
        <div className="text-3xl">🎨</div>
        <div className="flex-1">
          <h3 className="font-bold text-sm" style={{ color: pixar.textPrimary }}>100 coloriages interactifs</h3>
          <p className="text-xs" style={{ color: pixar.textMuted }}>Camping-cars, animaux, volcans…</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 gap-1 border-amber-600/50 hover:bg-amber-600/20"
          style={{ color: pixar.accentGlow }}
        >
          <Palette className="h-4 w-4" /> Ouvrir
        </Button>
      </div>

      {!selectedKid && kids.length > 0 && (
        <div className="text-center py-8">
          <div className="text-4xl mb-3">👆</div>
          <p className="text-sm" style={{ color: pixar.textMuted }}>Sélectionnez un P'tit Nomade pour gérer sa quête</p>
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
      {/* Header card */}
      <div
        className="rounded-2xl p-4"
        style={{
          background: `linear-gradient(135deg, ${pixar.cardBgLight}, ${pixar.cardBg})`,
          border: `1px solid ${pixar.cardBorder}`,
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="text-4xl drop-shadow-lg">{kid.avatar_emoji}</div>
            <div>
              <h2 className="text-lg font-bold" style={{ color: pixar.textPrimary }}>{kid.name}</h2>
              <p className="text-xs" style={{ color: pixar.textSecondary }}>
                {currentElement?.emoji} Nomade {currentElement?.name || "du Vent"} · {getLevelName(kid.current_level)}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5">
            <Button
              size="sm"
              onClick={onSwitchToChildView}
              className="gap-1 font-bold text-white border-0"
              style={{ background: `linear-gradient(135deg, ${pixar.accent}, hsl(25, 80%, 45%))` }}
            >
              <Eye className="h-3.5 w-3.5" /> Quête
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={onDelete}
              style={{ color: "hsl(0, 60%, 60%)" }}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* XP */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="font-medium" style={{ color: pixar.accentGlow }}>⭐ {kid.total_xp} XP</span>
            <span style={{ color: pixar.textMuted }}>→ {nextLevel} XP</span>
          </div>
          <div className="h-2.5 rounded-full overflow-hidden" style={{ background: pixar.progressBg }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${pixar.accent}, ${pixar.accentGlow})` }}
            />
          </div>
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
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium shrink-0"
                style={{
                  background: isActive ? "hsla(35, 80%, 50%, 0.2)" : "hsla(35, 30%, 30%, 0.5)",
                  color: isActive ? pixar.accentGlow : pixar.textMuted,
                  border: isActive ? `1px solid ${pixar.accent}` : "1px solid transparent",
                }}
              >
                <span>{el.emoji}</span>
                <span>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily mission */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: `linear-gradient(135deg, hsla(35, 60%, 30%, 0.8), hsla(25, 50%, 25%, 0.8))`,
          border: `1px solid hsla(35, 80%, 50%, 0.3)`,
          boxShadow: "0 0 20px hsla(35, 80%, 50%, 0.1)",
        }}
      >
        <div className="p-3 pb-1">
          <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: pixar.accentGlow }}>
            <Sparkles className="h-4 w-4" />
            Mission du jour
          </h3>
        </div>
        <div className="px-3 pb-3">
          {todayMissionDetail && !todayDailyMission?.is_completed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{todayMissionDetail.emoji}</span>
                <div>
                  <h4 className="font-medium text-sm" style={{ color: pixar.textPrimary }}>{todayMissionDetail.title}</h4>
                  <p className="text-xs" style={{ color: pixar.textMuted }}>{todayMissionDetail.description}</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={() => handleValidate(todayMissionDetail.id, todayMissionDetail.xp_reward)}
                disabled={validateMission.isPending}
                className="text-white border-0 font-bold"
                style={{ background: `linear-gradient(135deg, hsl(120, 50%, 35%), hsl(140, 50%, 30%))` }}
              >
                ✅ Valider
              </Button>
            </div>
          ) : todayDailyMission?.is_completed ? (
            <div className="text-center py-2">
              <span className="text-2xl">🎉</span>
              <p className="text-xs mt-1" style={{ color: pixar.textMuted }}>Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-2">
              <p className="text-xs mb-2" style={{ color: pixar.textMuted }}>Pas encore de mission aujourd'hui</p>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAssignDaily}
                style={{ borderColor: pixar.accent, color: pixar.accentGlow }}
              >
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Available missions */}
      <div
        className="rounded-2xl"
        style={{
          background: pixar.cardBg,
          border: `1px solid ${pixar.cardBorder}`,
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        }}
      >
        <div className="p-3 pb-2">
          <h3 className="text-sm font-bold" style={{ color: pixar.textPrimary }}>
            Missions · {currentElement?.emoji} {currentElement?.name}
          </h3>
        </div>
        <div className="px-3 pb-3">
          {availableMissions.length === 0 ? (
            <p className="text-xs text-center py-3" style={{ color: pixar.textMuted }}>
              Toutes les missions terminées ! 🎉
            </p>
          ) : (
            <div className="space-y-1.5">
              {availableMissions.slice(0, 5).map((mission: any) => (
                <div
                  key={mission.id}
                  className="flex items-center justify-between p-2.5 rounded-xl transition-colors"
                  style={{
                    background: "hsla(35, 30%, 30%, 0.5)",
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0">{mission.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-medium text-xs truncate" style={{ color: pixar.textPrimary }}>{mission.title}</h4>
                      <p className="text-[10px] truncate" style={{ color: pixar.textMuted }}>{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                      style={{ background: pixar.badgeBg, color: pixar.accentGlow }}
                    >
                      +{mission.xp_reward}
                    </span>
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
        </div>
      </div>

      {/* Badges */}
      <div
        className="rounded-2xl"
        style={{
          background: pixar.cardBg,
          border: `1px solid ${pixar.cardBorder}`,
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
        }}
      >
        <div className="p-3 pb-2">
          <h3 className="text-sm font-bold" style={{ color: pixar.textPrimary }}>
            🏅 Badges ({earnedBadges.length}/{badges.length})
          </h3>
        </div>
        <div className="px-3 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {badges.map((badge: any) => {
              const earned = earnedBadges.some((e: any) => e.badge_id === badge.id);
              return (
                <div
                  key={badge.id}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs"
                  style={{
                    background: earned ? "hsla(35, 80%, 50%, 0.15)" : "hsla(35, 20%, 25%, 0.5)",
                    color: earned ? pixar.accentGlow : pixar.textMuted,
                    opacity: earned ? 1 : 0.4,
                    fontWeight: earned ? 600 : 400,
                  }}
                  title={badge.description}
                >
                  <span className="text-base">{badge.emoji}</span>
                  <span>{badge.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
