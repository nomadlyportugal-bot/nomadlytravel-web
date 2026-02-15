import { useState } from "react";
import { Button } from "@/components/ui/button";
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
  getAvatarSrc,
} from "@/hooks/useKidsQuest";
import { motion } from "framer-motion";

// Bright Pixar palette
const px = {
  card: "rgba(255, 255, 255, 0.75)",
  cardHover: "rgba(255, 255, 255, 0.9)",
  cardBorder: "rgba(255, 255, 255, 0.6)",
  cardShadow: "0 8px 32px rgba(180, 120, 60, 0.12)",
  cardShadowHover: "0 12px 40px rgba(180, 120, 60, 0.2)",
  orange: "hsl(25, 90%, 55%)",
  orangeLight: "hsl(30, 95%, 62%)",
  orangeGrad: "linear-gradient(135deg, hsl(25, 90%, 55%), hsl(35, 95%, 55%))",
  text: "hsl(25, 50%, 25%)",
  textSoft: "hsl(25, 30%, 45%)",
  textMuted: "hsl(25, 20%, 55%)",
  accent: "hsl(35, 95%, 55%)",
  xpBg: "hsl(35, 60%, 90%)",
  xpFill: "linear-gradient(90deg, hsl(35, 95%, 55%), hsl(25, 90%, 55%))",
  badgeBg: "hsl(35, 80%, 90%)",
  badgeText: "hsl(25, 70%, 40%)",
  green: "hsl(140, 60%, 45%)",
  missionBg: "hsl(35, 50%, 95%)",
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
  const [newAvatar, setNewAvatar] = useState("girl");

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
      { onSuccess: () => { setCreateOpen(false); setNewName(""); } }
    );
  };

  return (
    <div className="space-y-5">
      {/* Kids avatars row */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {kids.map((kid) => {
          const active = selectedKidId === kid.id;
          return (
            <motion.button
              key={kid.id}
              layout
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectKid(kid.id)}
              className="shrink-0 flex flex-col items-center gap-1.5 p-4 rounded-3xl min-w-[90px] backdrop-blur-md transition-all"
              style={{
                background: active ? px.cardHover : px.card,
                border: active ? `2.5px solid ${px.orange}` : `1.5px solid ${px.cardBorder}`,
                boxShadow: active ? px.cardShadowHover : px.cardShadow,
              }}
            >
              <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt={kid.name} className="w-14 h-14 rounded-full object-cover drop-shadow-sm" />
              <span className="font-bold text-xs truncate max-w-[75px]" style={{ color: px.text }}>{kid.name}</span>
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                style={{ background: px.badgeBg, color: px.badgeText }}
              >
                ⭐ {kid.total_xp}
              </span>
            </motion.button>
          );
        })}

        {/* Add */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="shrink-0 flex flex-col items-center justify-center gap-1.5 p-4 rounded-3xl min-w-[90px] min-h-[120px] transition-all"
              style={{
                border: `2.5px dashed hsl(25, 30%, 75%)`,
                color: px.textMuted,
              }}
            >
              <Plus className="h-7 w-7" />
              <span className="text-[11px] font-medium">Ajouter</span>
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl border-0" style={{ background: "hsl(40, 100%, 97%)", boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
            <DialogHeader>
              <DialogTitle style={{ color: px.text }} className="text-xl">Nouveau P'tit Nomade 🏕️</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-3">
              <div>
                <label className="text-sm font-semibold mb-2 block" style={{ color: px.textSoft }}>Prénom</label>
                <Input
                  placeholder="Prénom de l'enfant"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="rounded-xl border-2 h-12 text-base"
                  style={{ borderColor: "hsl(35, 60%, 80%)" }}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block" style={{ color: px.textSoft }}>Âge</label>
                <Select value={newAge} onValueChange={setNewAge}>
                  <SelectTrigger className="rounded-xl border-2 h-12" style={{ borderColor: "hsl(35, 60%, 80%)" }}>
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
                <label className="text-sm font-semibold mb-2 block" style={{ color: px.textSoft }}>Avatar</label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((avatar) => (
                    <button
                      key={avatar.id}
                      onClick={() => setNewAvatar(avatar.id)}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all"
                      style={{
                        background: newAvatar === avatar.id ? "hsl(35, 90%, 88%)" : "transparent",
                        border: newAvatar === avatar.id ? `2px solid ${px.orange}` : "2px solid transparent",
                      }}
                    >
                      <img src={avatar.src} alt={avatar.label} className="w-12 h-12 rounded-full object-cover" />
                      <span className="text-[9px] font-medium" style={{ color: px.textSoft }}>{avatar.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full h-12 text-base font-bold rounded-2xl text-white border-0"
                disabled={createKid.isPending}
                style={{ background: px.orangeGrad }}
              >
                {createKid.isPending ? "Création..." : "Créer le profil 🎉"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected kid detail */}
      {selectedKid && (
        <KidDetailPanel
          kid={selectedKid}
          elements={elements}
          allMissions={allMissions}
          badges={badges}
          userId={userId}
          onDelete={() => { deleteKid.mutate(selectedKid.id); onSelectKid(null); }}
          onSwitchToChildView={() => onSwitchToChildView(selectedKid.id)}
        />
      )}

      {/* Coloring shortcut */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="rounded-3xl p-5 flex items-center gap-4 cursor-pointer backdrop-blur-md"
        style={{
          background: "linear-gradient(135deg, hsl(35, 90%, 88%), hsl(340, 60%, 90%), hsl(270, 50%, 92%))",
          border: `1.5px solid rgba(255,255,255,0.7)`,
          boxShadow: "0 8px 30px rgba(180, 100, 80, 0.12)",
        }}
        onClick={() => navigate("/kids/coloriages")}
      >
        <div className="text-4xl">🎨</div>
        <div className="flex-1">
          <h3 className="font-bold text-sm" style={{ color: px.text }}>100 coloriages interactifs</h3>
          <p className="text-xs" style={{ color: px.textMuted }}>Camping-cars, animaux, volcans…</p>
        </div>
        <Button
          size="sm"
          className="shrink-0 gap-1.5 rounded-xl font-bold text-white border-0"
          style={{ background: px.orangeGrad }}
        >
          <Palette className="h-4 w-4" /> Ouvrir
        </Button>
      </motion.div>

      {!selectedKid && kids.length > 0 && (
        <div className="text-center py-10">
          <div className="text-5xl mb-3">👆</div>
          <p className="text-sm font-medium" style={{ color: px.textMuted }}>Sélectionnez un P'tit Nomade pour gérer sa quête</p>
        </div>
      )}
    </div>
  );
};

// ── Kid detail panel ──
function KidDetailPanel({
  kid, elements, allMissions, badges, userId, onDelete, onSwitchToChildView,
}: {
  kid: KidsProfile; elements: any[]; allMissions: any[]; badges: any[];
  userId: string; onDelete: () => void; onSwitchToChildView: () => void;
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
    if (kid.current_element_id) assignDaily.mutate({ kidId: kid.id, elementId: kid.current_element_id });
  };
  const handleValidate = (missionId: string, xpReward: number) => {
    validateMission.mutate({ kidId: kid.id, missionId, parentId: userId, xpReward });
  };

  const cardStyle = {
    background: px.card,
    border: `1.5px solid ${px.cardBorder}`,
    boxShadow: px.cardShadow,
    backdropFilter: "blur(12px)",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Profile card */}
      <div className="rounded-3xl p-5" style={cardStyle}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img src={getAvatarSrc(kid.avatar_emoji) || undefined} alt={kid.name} className="w-14 h-14 rounded-full object-cover drop-shadow-sm" />
            <div>
              <h2 className="text-lg font-black" style={{ color: px.text }}>{kid.name}</h2>
              <p className="text-xs font-medium" style={{ color: px.textSoft }}>
                {currentElement?.emoji} Nomade {currentElement?.name || "du Vent"} · {getLevelName(kid.current_level)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={onSwitchToChildView}
              className="gap-1.5 rounded-xl font-bold text-white border-0 shadow-md"
              style={{ background: px.orangeGrad }}
            >
              <Eye className="h-3.5 w-3.5" /> Quête
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={onDelete}
              style={{ color: "hsl(0, 60%, 55%)" }}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* XP bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span style={{ color: px.orange }}>⭐ {kid.total_xp} XP</span>
            <span style={{ color: px.textMuted }}>→ {nextLevel} XP</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: px.xpBg }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full"
              style={{ background: px.xpFill }}
            />
          </div>
        </div>

        {/* Element pills */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {elements.map((el: any) => {
            const count = completed.filter(
              (c: any) => allMissions.find((m: any) => m.id === c.mission_id)?.element_id === el.id
            ).length;
            const isActive = el.id === kid.current_element_id;
            return (
              <div
                key={el.id}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold shrink-0"
                style={{
                  background: isActive ? "hsl(35, 90%, 88%)" : "hsl(35, 30%, 93%)",
                  color: isActive ? px.orange : px.textMuted,
                  border: isActive ? `2px solid ${px.orange}` : "2px solid transparent",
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
      <div className="rounded-3xl overflow-hidden" style={{
        background: "linear-gradient(135deg, hsl(35, 95%, 90%), hsl(25, 90%, 88%))",
        border: `2px solid hsl(35, 80%, 82%)`,
        boxShadow: "0 6px 24px rgba(200, 130, 50, 0.12)",
      }}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-black flex items-center gap-2" style={{ color: px.orange }}>
            <Sparkles className="h-4 w-4" /> Mission du jour
          </h3>
        </div>
        <div className="px-4 pb-4">
          {todayMissionDetail && !todayDailyMission?.is_completed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{todayMissionDetail.emoji}</span>
                <div>
                  <h4 className="font-bold text-sm" style={{ color: px.text }}>{todayMissionDetail.title}</h4>
                  <p className="text-xs" style={{ color: px.textMuted }}>{todayMissionDetail.description}</p>
                </div>
              </div>
              <Button size="sm" onClick={() => handleValidate(todayMissionDetail.id, todayMissionDetail.xp_reward)}
                disabled={validateMission.isPending}
                className="rounded-xl font-bold text-white border-0" style={{ background: px.green }}>
                ✅ Valider
              </Button>
            </div>
          ) : todayDailyMission?.is_completed ? (
            <div className="text-center py-3">
              <span className="text-3xl">🎉</span>
              <p className="text-xs mt-1 font-medium" style={{ color: px.textSoft }}>Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-3">
              <p className="text-xs mb-2" style={{ color: px.textMuted }}>Pas encore de mission aujourd'hui</p>
              <Button size="sm" onClick={handleAssignDaily} className="rounded-xl font-bold text-white border-0"
                style={{ background: px.orangeGrad }}>
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Available missions */}
      <div className="rounded-3xl" style={cardStyle}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-black" style={{ color: px.text }}>
            Missions · {currentElement?.emoji} {currentElement?.name}
          </h3>
        </div>
        <div className="px-4 pb-4">
          {availableMissions.length === 0 ? (
            <p className="text-xs text-center py-4 font-medium" style={{ color: px.textMuted }}>
              Toutes les missions terminées ! 🎉
            </p>
          ) : (
            <div className="space-y-2">
              {availableMissions.slice(0, 5).map((mission: any) => (
                <div key={mission.id}
                  className="flex items-center justify-between p-3 rounded-2xl transition-colors"
                  style={{ background: px.missionBg }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{mission.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs truncate" style={{ color: px.text }}>{mission.title}</h4>
                      <p className="text-[10px] truncate" style={{ color: px.textMuted }}>{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                      style={{ background: px.badgeBg, color: px.badgeText }}>+{mission.xp_reward}</span>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-xl"
                      onClick={() => handleValidate(mission.id, mission.xp_reward)}
                      disabled={validateMission.isPending}>✅</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="rounded-3xl" style={cardStyle}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-black" style={{ color: px.text }}>
            🏅 Badges ({earnedBadges.length}/{badges.length})
          </h3>
        </div>
        <div className="px-4 pb-4">
          <div className="flex flex-wrap gap-2">
            {badges.map((badge: any) => {
              const earned = earnedBadges.some((e: any) => e.badge_id === badge.id);
              return (
                <div key={badge.id}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-all"
                  style={{
                    background: earned ? "hsl(35, 90%, 88%)" : "hsl(0, 0%, 95%)",
                    color: earned ? px.badgeText : "hsl(0, 0%, 70%)",
                    fontWeight: earned ? 700 : 400,
                    opacity: earned ? 1 : 0.5,
                  }}
                  title={badge.description}>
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
