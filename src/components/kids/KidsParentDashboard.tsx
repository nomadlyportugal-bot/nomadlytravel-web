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

// Dark adventure Pixar palette — matches KidsLanding
const px = {
  bg: "hsl(30, 30%, 18%)",
  card: "hsl(35, 50%, 22%)",
  cardBorder: "hsl(35, 40%, 30%)",
  cardShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
  cardActive: "hsl(35, 55%, 26%)",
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
  missionBg: "hsl(35, 35%, 20%)",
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
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center pt-2 pb-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-lg">
          🏕️ Les P'tits Nomades
        </h1>
        <p className="text-xs mt-1" style={{ color: px.textMuted }}>
          Gérez les quêtes de vos explorateurs
        </p>
      </motion.div>

      {/* Kids avatars row */}
      <div className="flex gap-3 overflow-x-auto pb-2">
        {kids.map((kid, idx) => {
          const active = selectedKidId === kid.id;
          return (
            <motion.button
              key={kid.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.08, y: -4 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectKid(kid.id)}
              className="shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl min-w-[100px] transition-all relative"
              style={{
                background: active ? px.cardActive : px.card,
                border: active ? `2.5px solid ${px.amber}` : `1.5px solid ${px.cardBorder}`,
                boxShadow: active ? `0 0 25px hsla(35, 85%, 55%, 0.3), ${px.cardShadow}` : px.cardShadow,
              }}
            >
              {/* Glow ring when active */}
              {active && (
                <motion.div
                  animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0, 0.4] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -inset-1 rounded-2xl"
                  style={{ border: `2px solid ${px.amber}` }}
                />
              )}
              <div className="relative">
                <img
                  src={getAvatarSrc(kid.avatar_emoji) || undefined}
                  alt={kid.name}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-amber-700/50 shadow-lg"
                />
                {active && (
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="absolute -top-2 -right-2 text-lg"
                  >
                    ⭐
                  </motion.div>
                )}
              </div>
              <span className="font-bold text-xs truncate max-w-[80px]" style={{ color: px.text }}>{kid.name}</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold"
                style={{ background: px.badgeBg, color: px.badgeText }}>
                ⭐ {kid.total_xp}
              </span>
            </motion.button>
          );
        })}

        {/* Add button */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="shrink-0 flex flex-col items-center justify-center gap-2 p-3 rounded-2xl min-w-[100px] min-h-[130px]"
              style={{ border: `2.5px dashed hsl(35, 30%, 35%)`, color: px.textMuted }}
            >
              <Plus className="h-8 w-8" />
              <span className="text-[11px] font-bold">Ajouter</span>
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl border-0" style={{
            background: "hsl(30, 30%, 15%)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
            border: `1px solid ${px.cardBorder}`,
          }}>
            <DialogHeader>
              <DialogTitle style={{ color: px.gold }} className="text-xl font-extrabold">
                Nouveau P'tit Nomade 🏕️
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-3">
              <div>
                <label className="text-sm font-semibold mb-2 block" style={{ color: px.textSoft }}>Prénom</label>
                <Input
                  placeholder="Prénom de l'enfant"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="rounded-xl border-2 h-12 text-base bg-transparent text-white placeholder:text-stone-500"
                  style={{ borderColor: px.cardBorder }}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block" style={{ color: px.textSoft }}>Âge</label>
                <Select value={newAge} onValueChange={setNewAge}>
                  <SelectTrigger className="rounded-xl border-2 h-12 bg-transparent text-white" style={{ borderColor: px.cardBorder }}>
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
                    <motion.button
                      key={avatar.id}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setNewAvatar(avatar.id)}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all"
                      style={{
                        background: newAvatar === avatar.id ? "hsl(35, 50%, 25%)" : "transparent",
                        border: newAvatar === avatar.id ? `2px solid ${px.amber}` : "2px solid transparent",
                        boxShadow: newAvatar === avatar.id ? `0 0 15px hsla(35, 85%, 55%, 0.3)` : "none",
                      }}
                    >
                      <img src={avatar.src} alt={avatar.label} className="w-11 h-11 rounded-full object-cover" />
                      <span className="text-[9px] font-medium" style={{ color: px.textSoft }}>{avatar.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full h-12 text-base font-bold rounded-2xl text-white border-0 shadow-lg"
                disabled={createKid.isPending}
                style={{ background: px.amberGrad }}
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
        whileHover={{ scale: 1.02, y: -2 }}
        className="rounded-2xl p-5 flex items-center gap-4 cursor-pointer"
        style={{
          background: "linear-gradient(135deg, hsl(35, 50%, 25%), hsl(340, 30%, 25%), hsl(270, 25%, 25%))",
          border: `1.5px solid hsl(35, 40%, 32%)`,
          boxShadow: "0 8px 30px rgba(0, 0, 0, 0.3)",
        }}
        onClick={() => navigate("/kids/coloriages")}
      >
        <div className="text-4xl">🎨</div>
        <div className="flex-1">
          <h3 className="font-bold text-sm" style={{ color: px.gold }}>100 coloriages interactifs</h3>
          <p className="text-xs" style={{ color: px.textMuted }}>Camping-cars, animaux, volcans…</p>
        </div>
        <Button size="sm" className="shrink-0 gap-1.5 rounded-xl font-bold text-white border-0"
          style={{ background: px.amberGrad }}>
          <Palette className="h-4 w-4" /> Ouvrir
        </Button>
      </motion.div>

      {!selectedKid && kids.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10">
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-5xl mb-3"
          >
            👆
          </motion.div>
          <p className="text-sm font-medium" style={{ color: px.textMuted }}>
            Sélectionnez un P'tit Nomade pour gérer sa quête
          </p>
        </motion.div>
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
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Profile card */}
      <div className="rounded-2xl p-5" style={cardStyle}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img
              src={getAvatarSrc(kid.avatar_emoji) || undefined}
              alt={kid.name}
              className="w-16 h-16 rounded-full object-cover ring-2 ring-amber-600/50 shadow-lg"
            />
            <div>
              <h2 className="text-lg font-extrabold" style={{ color: px.text }}>{kid.name}</h2>
              <p className="text-xs font-medium" style={{ color: px.textSoft }}>
                {currentElement?.emoji} Nomade {currentElement?.name || "du Vent"} · {getLevelName(kid.current_level)}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={onSwitchToChildView}
              className="gap-1.5 rounded-xl font-bold text-white border-0 shadow-lg"
              style={{ background: px.amberGrad }}>
              <Eye className="h-3.5 w-3.5" /> Quête
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-900/20"
              onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* XP bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span style={{ color: px.gold }}>⭐ {kid.total_xp} XP</span>
            <span style={{ color: px.textMuted }}>→ {nextLevel} XP</span>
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
        </div>

        {/* Element pills */}
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
          {elements.map((el: any) => {
            const count = completed.filter(
              (c: any) => allMissions.find((m: any) => m.id === c.mission_id)?.element_id === el.id
            ).length;
            const isActive = el.id === kid.current_element_id;
            return (
              <div key={el.id}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold shrink-0"
                style={{
                  background: isActive ? "hsl(35, 50%, 28%)" : "hsl(35, 20%, 22%)",
                  color: isActive ? px.gold : px.textMuted,
                  border: isActive ? `2px solid ${px.amber}` : "2px solid transparent",
                }}>
                <span>{el.emoji}</span>
                <span>{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily mission */}
      <div className="rounded-2xl overflow-hidden" style={{
        background: "linear-gradient(135deg, hsl(35, 50%, 26%), hsl(25, 45%, 22%))",
        border: `2px solid hsl(35, 50%, 35%)`,
        boxShadow: "0 6px 24px rgba(0, 0, 0, 0.3)",
      }}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold flex items-center gap-2" style={{ color: px.gold }}>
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
              <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                className="inline-block text-3xl">🎉</motion.span>
              <p className="text-xs mt-1 font-medium" style={{ color: px.textSoft }}>Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-3">
              <p className="text-xs mb-2" style={{ color: px.textMuted }}>Pas encore de mission aujourd'hui</p>
              <Button size="sm" onClick={handleAssignDaily} className="rounded-xl font-bold text-white border-0"
                style={{ background: px.amberGrad }}>
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Available missions */}
      <div className="rounded-2xl" style={cardStyle}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold" style={{ color: px.gold }}>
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
              {availableMissions.slice(0, 5).map((mission: any, idx: number) => (
                <motion.div key={mission.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ x: 4, background: "hsl(35, 40%, 24%)" }}
                  className="flex items-center justify-between p-3 rounded-xl transition-colors cursor-default"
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
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-green-900/30"
                      onClick={() => handleValidate(mission.id, mission.xp_reward)}
                      disabled={validateMission.isPending}>✅</Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="rounded-2xl" style={cardStyle}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold" style={{ color: px.gold }}>
            🏅 Badges ({earnedBadges.length}/{badges.length})
          </h3>
        </div>
        <div className="px-4 pb-4">
          <div className="flex flex-wrap gap-2">
            {badges.map((badge: any) => {
              const earned = earnedBadges.some((e: any) => e.badge_id === badge.id);
              return (
                <motion.div key={badge.id}
                  whileHover={earned ? { scale: 1.1, rotate: 5 } : {}}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs transition-all"
                  style={{
                    background: earned ? "hsl(35, 50%, 28%)" : "hsl(30, 15%, 20%)",
                    color: earned ? px.badgeText : "hsl(30, 10%, 40%)",
                    fontWeight: earned ? 700 : 400,
                    opacity: earned ? 1 : 0.4,
                    border: earned ? `1px solid hsl(35, 50%, 38%)` : "1px solid transparent",
                  }}
                  title={badge.description}>
                  <span className="text-base">{badge.emoji}</span>
                  <span>{badge.name}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
