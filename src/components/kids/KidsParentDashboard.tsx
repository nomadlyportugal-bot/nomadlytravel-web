import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Eye, Sparkles, Palette, ChevronRight } from "lucide-react";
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
      {/* Header — cinematic title */}
      <motion.div initial={{ opacity: 0, y: -15 }} animate={{ opacity: 1, y: 0 }} className="text-center pt-2 pb-1">
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-4xl mb-2"
        >
          🏕️
        </motion.div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
          style={{ textShadow: "0 3px 15px rgba(0,0,0,0.4)" }}>
          Les P'tits Nomades
        </h1>
        <p className="text-xs mt-1 text-white/40 font-medium">
          Choisissez un explorateur
        </p>
      </motion.div>

      {/* Character select — game style cards */}
      <div className="grid grid-cols-2 gap-3">
        {kids.map((kid, idx) => {
          const active = selectedKidId === kid.id;
          const currentElement = elements.find((e) => e.id === kid.current_element_id);
          const nextLevel = getXpForNextLevel(kid.current_level);
          const xpProgress = Math.min((kid.total_xp / nextLevel) * 100, 100);

          return (
            <motion.button
              key={kid.id}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: idx * 0.1, type: "spring", stiffness: 150 }}
              whileHover={{ scale: 1.03, y: -4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectKid(active ? null : kid.id)}
              className="relative rounded-3xl overflow-hidden text-left transition-all"
              style={{
                background: "rgba(0,0,0,0.35)",
                backdropFilter: "blur(16px)",
                border: active ? "2.5px solid rgba(255, 200, 50, 0.6)" : "2px solid rgba(255,255,255,0.08)",
                boxShadow: active
                  ? "0 0 30px rgba(255, 180, 0, 0.15), 0 8px 32px rgba(0,0,0,0.3)"
                  : "0 4px 20px rgba(0,0,0,0.2)",
              }}
            >
              {/* Active shimmer */}
              {active && (
                <motion.div
                  className="absolute inset-0 pointer-events-none"
                  animate={{ opacity: [0, 0.1, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  style={{ background: "rgba(255, 200, 50, 0.3)" }}
                />
              )}

              <div className="p-4 flex flex-col items-center gap-3 relative">
                {/* Avatar with glow */}
                <div className="relative">
                  {active && (
                    <motion.div
                      animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0, 0.4] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute -inset-2 rounded-full"
                      style={{ background: "rgba(255, 200, 50, 0.3)" }}
                    />
                  )}
                  <img
                    src={getAvatarSrc(kid.avatar_emoji) || undefined}
                    alt={kid.name}
                    className="w-20 h-20 rounded-full object-cover shadow-xl relative"
                    style={{
                      border: active ? "3px solid rgba(255, 200, 50, 0.7)" : "3px solid rgba(255,255,255,0.15)",
                    }}
                  />
                  {/* Level badge */}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold"
                    style={{
                      background: "linear-gradient(135deg, hsl(45, 100%, 55%), hsl(35, 100%, 45%))",
                      color: "hsl(25, 60%, 15%)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
                    }}>
                    Lv.{kid.current_level}
                  </div>
                </div>

                <div className="text-center w-full">
                  <h3 className="font-extrabold text-sm text-white truncate">{kid.name}</h3>
                  <p className="text-[10px] text-white/40 mt-0.5">
                    {currentElement?.emoji} {currentElement?.name || "Vent"}
                  </p>
                </div>

                {/* XP mini bar */}
                <div className="w-full">
                  <div className="flex justify-between text-[9px] font-bold mb-1">
                    <span className="text-amber-300">⭐ {kid.total_xp}</span>
                    <span className="text-white/30">{nextLevel}</span>
                  </div>
                  <div className="h-2 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${xpProgress}%` }}
                      transition={{ duration: 1.2, delay: idx * 0.15 }}
                      className="h-full rounded-full"
                      style={{ background: "linear-gradient(90deg, hsl(45, 100%, 60%), hsl(35, 100%, 50%))" }}
                    />
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}

        {/* Add new profile */}
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-3xl flex flex-col items-center justify-center gap-3 min-h-[220px]"
              style={{
                border: "2.5px dashed rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.03)",
                color: "rgba(255,255,255,0.3)",
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-14 h-14 rounded-full flex items-center justify-center"
                style={{ background: "rgba(255,255,255,0.06)", border: "2px solid rgba(255,255,255,0.1)" }}
              >
                <Plus className="h-6 w-6" />
              </motion.div>
              <span className="text-xs font-bold">Ajouter</span>
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-3xl border-0 max-w-sm"
            style={{
              background: "rgba(20, 18, 15, 0.97)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
            }}>
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold text-white text-center">
                Nouveau P'tit Nomade 🏕️
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-3">
              <div>
                <label className="text-sm font-semibold mb-2 block text-white/60">Prénom</label>
                <Input
                  placeholder="Prénom de l'enfant"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="rounded-2xl border-2 h-12 text-base bg-white/5 text-white placeholder:text-white/20 border-white/10 focus:border-amber-400/50"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-2 block text-white/60">Âge</label>
                <Select value={newAge} onValueChange={setNewAge}>
                  <SelectTrigger className="rounded-2xl border-2 h-12 bg-white/5 text-white border-white/10">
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
                <label className="text-sm font-semibold mb-2 block text-white/60">Avatar</label>
                <div className="grid grid-cols-4 gap-2">
                  {AVATAR_OPTIONS.map((avatar) => (
                    <motion.button
                      key={avatar.id}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setNewAvatar(avatar.id)}
                      className="flex flex-col items-center gap-1 p-1.5 rounded-2xl transition-all"
                      style={{
                        background: newAvatar === avatar.id ? "rgba(255, 200, 50, 0.15)" : "transparent",
                        border: newAvatar === avatar.id ? "2px solid rgba(255, 200, 50, 0.5)" : "2px solid transparent",
                      }}
                    >
                      <img src={avatar.src} alt={avatar.label} className="w-12 h-12 rounded-full object-cover" />
                      <span className="text-[9px] font-medium text-white/50">{avatar.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleCreate}
                className="w-full h-12 text-base font-bold rounded-2xl text-white border-0 shadow-lg"
                disabled={createKid.isPending}
                style={{ background: "linear-gradient(135deg, hsl(35, 85%, 55%), hsl(25, 90%, 50%))" }}
              >
                {createKid.isPending ? "Création..." : "Créer le profil 🎉"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Selected kid detail — game panel */}
      <AnimatePresence>
        {selectedKid && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 150 }}
          >
            <KidDetailPanel
              kid={selectedKid}
              elements={elements}
              allMissions={allMissions}
              badges={badges}
              userId={userId}
              onDelete={() => { deleteKid.mutate(selectedKid.id); onSelectKid(null); }}
              onSwitchToChildView={() => onSwitchToChildView(selectedKid.id)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Coloring shortcut */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="rounded-3xl p-5 flex items-center gap-4 cursor-pointer"
        style={{
          background: "linear-gradient(135deg, rgba(150, 50, 200, 0.2), rgba(255, 100, 100, 0.15), rgba(255, 200, 50, 0.15))",
          backdropFilter: "blur(16px)",
          border: "2px solid rgba(255,255,255,0.1)",
          boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
        }}
        onClick={() => navigate("/kids/coloriages")}
      >
        <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }} className="text-4xl">
          🎨
        </motion.div>
        <div className="flex-1">
          <h3 className="font-bold text-sm text-white">100 coloriages interactifs</h3>
          <p className="text-[10px] text-white/40">Camping-cars, animaux, volcans…</p>
        </div>
        <ChevronRight className="h-5 w-5 text-white/30" />
      </motion.div>

      {!selectedKid && kids.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-5xl mb-3">
            👆
          </motion.div>
          <p className="text-sm font-medium text-white/30">
            Sélectionnez un P'tit Nomade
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

  const glassCard = {
    background: "rgba(0,0,0,0.3)",
    backdropFilter: "blur(16px)",
    border: "1.5px solid rgba(255,255,255,0.08)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
  };

  return (
    <div className="space-y-4">
      {/* Action buttons */}
      <div className="flex gap-2">
        <Button onClick={onSwitchToChildView}
          className="flex-1 h-12 gap-2 rounded-2xl font-bold text-white border-0 text-sm shadow-lg"
          style={{ background: "linear-gradient(135deg, hsl(35, 85%, 55%), hsl(25, 90%, 50%))" }}>
          <Eye className="h-4 w-4" /> Voir la quête de {kid.name}
        </Button>
        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-red-400/60 hover:text-red-400 hover:bg-red-900/20"
          onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Daily mission */}
      <div className="rounded-3xl overflow-hidden" style={{
        ...glassCard,
        border: "2px solid rgba(255, 200, 50, 0.2)",
      }}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold flex items-center gap-2 text-amber-300">
            <Sparkles className="h-4 w-4" /> Mission du jour
          </h3>
        </div>
        <div className="px-4 pb-4">
          {todayMissionDetail && !todayDailyMission?.is_completed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <motion.span animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2 }}
                  className="text-3xl">{todayMissionDetail.emoji}</motion.span>
                <div>
                  <h4 className="font-bold text-sm text-white">{todayMissionDetail.title}</h4>
                  <p className="text-[10px] text-white/40">{todayMissionDetail.description}</p>
                </div>
              </div>
              <Button size="sm" onClick={() => handleValidate(todayMissionDetail.id, todayMissionDetail.xp_reward)}
                disabled={validateMission.isPending}
                className="rounded-xl font-bold text-white border-0 shadow-md"
                style={{ background: "hsl(140, 60%, 40%)" }}>
                ✅
              </Button>
            </div>
          ) : todayDailyMission?.is_completed ? (
            <div className="text-center py-3">
              <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                className="inline-block text-3xl">🎉</motion.span>
              <p className="text-xs mt-1 font-medium text-white/50">Mission du jour accomplie !</p>
            </div>
          ) : (
            <div className="text-center py-3">
              <p className="text-xs mb-2 text-white/30">Pas encore de mission aujourd'hui</p>
              <Button size="sm" onClick={handleAssignDaily} className="rounded-xl font-bold text-white border-0"
                style={{ background: "linear-gradient(135deg, hsl(35, 85%, 55%), hsl(25, 90%, 50%))" }}>
                🎲 Générer une mission
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Available missions */}
      <div className="rounded-3xl" style={glassCard}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            {currentElement?.emoji} Missions · {currentElement?.name}
          </h3>
        </div>
        <div className="px-4 pb-4">
          {availableMissions.length === 0 ? (
            <p className="text-xs text-center py-4 font-medium text-white/30">
              Toutes les missions terminées ! 🎉
            </p>
          ) : (
            <div className="space-y-1.5">
              {availableMissions.slice(0, 5).map((mission: any, idx: number) => (
                <motion.div key={mission.id}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between p-3 rounded-2xl"
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{mission.emoji}</span>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs truncate text-white">{mission.title}</h4>
                      <p className="text-[10px] truncate text-white/30">{mission.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold text-amber-300"
                      style={{ background: "rgba(255, 200, 0, 0.1)" }}>+{mission.xp_reward}</span>
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 rounded-xl hover:bg-green-900/30 text-white/40 hover:text-white"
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
      <div className="rounded-3xl" style={glassCard}>
        <div className="p-4 pb-2">
          <h3 className="text-sm font-extrabold text-white">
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
                    background: earned ? "rgba(255, 200, 0, 0.1)" : "rgba(255,255,255,0.03)",
                    color: earned ? "hsl(45, 100%, 75%)" : "rgba(255,255,255,0.2)",
                    fontWeight: earned ? 700 : 400,
                    opacity: earned ? 1 : 0.35,
                    border: earned ? "1px solid rgba(255, 200, 0, 0.3)" : "1px solid transparent",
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
    </div>
  );
}
