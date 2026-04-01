import { useState, useEffect } from "react";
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
  getXpForNextLevel,
  useValidateMission,
} from "@/hooks/useKidsQuest";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { QuestMapPath } from "./QuestMapPath";
import { QuestHUD } from "./QuestHUD";
import { QuestBadgeModal } from "./QuestBadgeModal";
import { QuestDailyMission } from "./QuestDailyMission";

// Element scene configs — sky/cloud themes per element
export const elementScenes: Record<string, {
  skyTop: string; skyBottom: string; accent: string; accentGlow: string;
  particles: string[]; bannerBg: string; icon: string;
  themeName: string; textureOverlay: string;
}> = {
  "Vent": {
    skyTop: "#87CEEB", skyBottom: "#E0F4FF", accent: "#4ECB71", accentGlow: "#4ECB7155",
    particles: ["🍃", "🌿", "🦋", "🍂"], bannerBg: "#8B6914", icon: "🌬️",
    themeName: "Plaines du Vent", textureOverlay: "opacity-10",
  },
  "Eau": {
    skyTop: "#5DADE2", skyBottom: "#D6EAF8", accent: "#3B82F6", accentGlow: "#3B82F655",
    particles: ["💧", "🐚", "🐟", "🌊"], bannerBg: "#2E86C1", icon: "🌊",
    themeName: "Lagon Bleu", textureOverlay: "opacity-20",
  },
  "Pierre": {
    skyTop: "#F5CBA7", skyBottom: "#FEF5E7", accent: "#E67E22", accentGlow: "#E67E2255",
    particles: ["🪨", "💎", "⛏️", "🌋"], bannerBg: "#A04000", icon: "🪨",
    themeName: "Montagnes d'Or", textureOverlay: "opacity-15",
  },
  "Feu": {
    skyTop: "#F1948A", skyBottom: "#FDEDEC", accent: "#E74C3C", accentGlow: "#E74C3C55",
    particles: ["🔥", "✨", "💫", "⚡"], bannerBg: "#922B21", icon: "🔥",
    themeName: "Cratère Ardent", textureOverlay: "opacity-20",
  },
  "Étoiles": {
    skyTop: "#A893DB", skyBottom: "#EDE7F6", accent: "#8E44AD", accentGlow: "#8E44AD55",
    particles: ["⭐", "🌟", "🪐", "💜"], bannerBg: "#6C3483", icon: "⭐",
    themeName: "Ciel des Légendes", textureOverlay: "opacity-25",
  },
};

interface Props {
  kid: KidsProfile;
  onBack: () => void;
}

export const KidsChildView = ({ kid, onBack }: Props) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: elements = [] } = useKidsElements();
  const { data: completed = [] } = useKidsCompletedMissions(kid.id);
  const { data: earnedBadges = [] } = useKidsEarnedBadges(kid.id);
  const { data: badges = [] } = useKidsBadges();
  const { data: dailyMissions = [] } = useKidsDailyMissions(kid.id);
  const { data: allMissions = [] } = useAllKidsMissions();
  const { user } = useAuth();
  const validateMission = useValidateMission();
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [selectedMission, setSelectedMission] = useState<string | null>(null);
  const [showWorldComplete, setShowWorldComplete] = useState(false);

  const currentElement = elements.find((e) => e.id === kid.current_element_id);
  const scene = currentElement ? elementScenes[currentElement.name] || elementScenes["Vent"] : elementScenes["Vent"];
  const nextLevel = getXpForNextLevel(kid.current_level);
  const progress = Math.min((kid.total_xp / nextLevel) * 100, 100);
  const completedIds = new Set<string>(completed.map((c) => c.mission_id));
  const currentElementIndex = elements.findIndex((e) => e.id === kid.current_element_id);

  // Get missions for current element
  const currentMissions = currentElement
    ? allMissions.filter((m) => m.element_id === currentElement.id)
    : [];

  // Auto-detect stuck state: all current missions done but not advanced
  const allCurrentDone = currentMissions.length > 0 && currentMissions.every((m) => completedIds.has(m.id));
  const nextElement = currentElementIndex >= 0 ? elements[currentElementIndex + 1] : null;

  useEffect(() => {
    if (allCurrentDone && nextElement && !showWorldComplete) {
      // Auto-advance in DB
      import("@/integrations/supabase/client").then(({ supabase }) => {
        supabase
          .from("kids_profiles")
          .update({ current_element_id: nextElement.id })
          .eq("id", kid.id)
          .then(() => {
            setShowWorldComplete(true);
          });
      });
    }
  }, [allCurrentDone, nextElement?.id, kid.id]);

  const todayDailyMission = dailyMissions[0];
  const todayMissionDetail = todayDailyMission
    ? allMissions.find((m) => m.id === todayDailyMission.mission_id)
    : null;

  return (
    <div
      className="min-h-screen relative overflow-hidden font-sans"
      style={{
        paddingTop: "calc(2.5rem + env(safe-area-inset-top))",
        background: `linear-gradient(180deg, ${scene.skyTop} 0%, ${scene.skyBottom} 60%, #ffffff 100%)`,
      }}
    >
      {/* GLOBAL PARCHMENT OVERLAY */}
      <div className="absolute inset-0 pointer-events-none opacity-40 mix-blend-multiply"
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/parchment.png")' }} />

      {/* MAP TEXTURE OVERLAY (WORLD SPECIFIC) */}
      <div className={`absolute inset-0 pointer-events-none ${scene.textureOverlay} mix-blend-overlay`}
        style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/old-map.png")' }} />

      {/* Floating clouds */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-white/30 select-none"
            style={{
              fontSize: `${60 + i * 20}px`,
              top: `${5 + i * 12}%`,
              left: `${-10 + (i % 3) * 35}%`,
            }}
            animate={{ x: [0, 80, 0] }}
            transition={{ duration: 20 + i * 5, repeat: Infinity, ease: "linear" }}
          >
            ☁️
          </motion.div>
        ))}
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {scene.particles.map((p, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl select-none"
            style={{ left: `${15 + i * 20}%`, top: `${10 + i * 18}%` }}
            animate={{
              y: [0, -30, 0],
              x: [0, 15, -15, 0],
              rotate: [0, 20, -20, 0],
              opacity: [0.4, 0.8, 0.4],
            }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.8 }}
          >
            {p}
          </motion.div>
        ))}
      </div>

      {/* Top HUD */}
      <QuestHUD
        kid={kid}
        scene={scene}
        progress={progress}
        earnedBadgesCount={earnedBadges.length}
        onBack={onBack}
        onShowBadges={() => setShowBadgeModal(true)}
      />

      <div className="relative z-10 max-w-lg mx-auto px-4 pb-8 pt-[calc(6rem+env(safe-area-inset-top,0px))] md:pt-[calc(7rem+env(safe-area-inset-top,0px))]">
        {/* Wooden banner title */}
        <motion.div
          className="text-center mb-6"
        >
          <div
            className="inline-block px-8 py-3 rounded-xl shadow-lg relative"
            style={{
              background: `linear-gradient(135deg, #A0722A, #C4943D, #A0722A)`,
              border: "3px solid #7A5518",
            }}
          >
            {/* Wood grain texture lines */}
            <div className="absolute inset-0 rounded-xl overflow-hidden opacity-30">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-px bg-yellow-900/40" style={{ marginTop: `${4 + i * 6}px`, transform: `skewX(${i % 2 === 0 ? 5 : -5}deg)` }} />
              ))}
            </div>
            {/* Leaf decorations */}
            <span className="absolute -top-3 -left-4 text-3xl rotate-[-30deg] filter drop-shadow">🌿</span>
            <span className="absolute -top-3 -right-4 text-3xl rotate-[30deg] filter drop-shadow">🍃</span>
            {/* Rope decorations */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-16 h-8 border-t-4 border-l-4 border-r-4 border-amber-800/40 rounded-t-full pointer-events-none" />

            <h1 className="text-2xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] relative z-10 uppercase tracking-wide">
              {scene.themeName}
            </h1>
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-sm text-amber-900/70 mt-3 font-bold italic px-6 leading-tight">
            "{currentElement?.description}"
          </motion.p>
        </motion.div>

        {/* Daily mission */}
        <QuestDailyMission
          todayMissionDetail={todayMissionDetail}
          todayDailyMission={todayDailyMission}
          scene={scene}
        />

        {/* Quest Map — serpentine path with mission nodes */}
        <QuestMapPath
          missions={currentMissions}
          completedIds={completedIds}
          scene={scene}
          selectedMission={selectedMission}
          onSelectMission={setSelectedMission}
          onValidateMission={(missionId, xpReward) => {
            if (user) {
              validateMission.mutate(
                { kidId: kid.id, missionId, parentId: user.id, xpReward },
                {
                  onSuccess: (data) => {
                    setSelectedMission(null);
                    if (data.advancedToNext) {
                      setShowWorldComplete(true);
                    }
                  },
                }
              );
            }
          }}
          isValidating={validateMission.isPending}
        />

        {/* Element selector (other worlds) */}
        <div className="mt-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 text-center">
            Tous les mondes
          </h3>
          <div className="flex justify-center gap-2 flex-wrap">
            {elements.map((el, i) => {
              const isActive = el.id === kid.current_element_id;
              const isPast = i < currentElementIndex;
              const isFuture = i > currentElementIndex;
              const elScene = elementScenes[el.name] || elementScenes["Vent"];
              const elMissions = allMissions.filter((m) => m.element_id === el.id);
              const elDone = elMissions.filter((m) => completedIds.has(m.id)).length;

              return (
                <motion.div
                  key={el.id}
                  whileHover={!isFuture ? { scale: 1.1, y: -4 } : {}}
                  whileTap={!isFuture ? { scale: 0.95 } : {}}
                  className="flex flex-col items-center gap-1 cursor-pointer"
                  style={{ opacity: isFuture ? 0.35 : 1 }}
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-md"
                    style={{
                      background: isActive
                        ? `radial-gradient(circle, ${elScene.accent}, ${elScene.skyTop})`
                        : isPast ? "#dcfce7" : "#f1f5f9",
                      border: isActive ? `3px solid ${elScene.accent}` : "3px solid #e2e8f0",
                      boxShadow: isActive ? `0 0 20px ${elScene.accentGlow}` : "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  >
                    {isFuture ? "🔒" : el.emoji}
                  </div>
                  <span className="text-[10px] font-bold text-gray-600">{el.name}</span>
                  {!isFuture && (
                    <span className="text-[9px] text-gray-400">{elDone}/{elMissions.length}</span>
                  )}
                  {isActive && (
                    <motion.div
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: elScene.accent }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Trophy */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8"
        >
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-block"
          >
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto shadow-xl"
              style={{
                background:
                  completed.length >= allMissions.length && allMissions.length > 0
                    ? "linear-gradient(135deg, #fbbf24, #f59e0b)"
                    : "linear-gradient(135deg, #f1f5f9, #e2e8f0)",
                border: "4px solid #fbbf24",
                opacity:
                  completed.length >= allMissions.length && allMissions.length > 0 ? 1 : 0.4,
              }}
            >
              🏆
            </div>
          </motion.div>
          <div
            className="mt-2 inline-block px-6 py-1.5 rounded-full text-sm font-extrabold shadow-md"
            style={{
              background: "linear-gradient(135deg, #fbbf24, #f59e0b)",
              color: "#7c2d12",
              opacity: completed.length >= allMissions.length && allMissions.length > 0 ? 1 : 0.5,
            }}
          >
            Maître Nomade
          </div>
        </motion.div>

        {/* Noma Run shortcut */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-6 rounded-2xl p-4 flex items-center gap-4 cursor-pointer bg-amber-50 shadow-lg border-2 border-amber-300"
          onClick={() => navigate("/kids/game?game=noma-run")}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="text-3xl"
          >
            🚐
          </motion.div>
          <div className="flex-1">
            <div className="font-bold text-sm text-amber-900">Noma Run</div>
            <div className="text-[11px] text-amber-700/80">Endless runner en camping-car !</div>
          </div>
          <span className="text-xl text-amber-500">→</span>
        </motion.div>

        {/* Eco Noma shortcut */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-4 rounded-2xl p-4 flex items-center gap-4 cursor-pointer bg-green-50 shadow-lg border-2 border-green-300"
          onClick={() => navigate("/kids/game?game=eco-noma")}
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-3xl"
          >
            ♻️
          </motion.div>
          <div className="flex-1">
            <div className="font-bold text-sm text-green-900">Eco Noma</div>
            <div className="text-[11px] text-green-700/80">Nettoie la plage et sauve la planète !</div>
          </div>
          <span className="text-xl text-green-500">→</span>
        </motion.div>

        {/* Coloring link */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mt-4 rounded-2xl p-4 flex items-center gap-4 cursor-pointer bg-white/80 backdrop-blur shadow-lg border-2 border-purple-200"
          onClick={() => navigate("/kids/coloriages")}
        >
          <motion.div
            animate={{ rotate: [0, 15, -15, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="text-3xl"
          >
            🎨
          </motion.div>
          <div className="flex-1">
            <div className="font-bold text-sm text-gray-800">100 coloriages</div>
            <div className="text-[11px] text-gray-500">Camping-cars, animaux, volcans…</div>
          </div>
          <span className="text-xl text-gray-300">→</span>
        </motion.div>
      </div>

      {/* Badge modal */}
      <QuestBadgeModal
        show={showBadgeModal}
        onClose={() => setShowBadgeModal(false)}
        badges={badges}
        earnedBadges={earnedBadges}
        accent={scene.accent}
      />

      {/* World complete celebration overlay */}
      <AnimatePresence>
        {showWorldComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(8px)" }}
          >
            <motion.div
              initial={{ scale: 0.3, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.3, opacity: 0 }}
              transition={{ type: "spring", stiffness: 150, damping: 15 }}
              className="w-full max-w-xs rounded-3xl p-8 bg-white shadow-2xl text-center relative overflow-hidden"
            >
              {/* Confetti particles */}
              {["🎉", "⭐", "🌟", "🎊", "✨", "🏅", "💫", "🥳"].map((emoji, i) => (
                <motion.div
                  key={i}
                  className="absolute text-2xl"
                  initial={{ opacity: 0, y: 0, x: 0 }}
                  animate={{
                    opacity: [0, 1, 0],
                    y: [-20, -80 - i * 15],
                    x: [(i % 2 === 0 ? -1 : 1) * (20 + i * 10)],
                    rotate: [0, 360],
                  }}
                  transition={{ duration: 1.5, delay: i * 0.1, repeat: 2 }}
                  style={{ left: "45%", top: "40%" }}
                >
                  {emoji}
                </motion.div>
              ))}

              <motion.div
                animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 1, repeat: 2 }}
                className="text-7xl mb-4"
              >
                🎉
              </motion.div>
              <h2 className="text-2xl font-extrabold text-gray-800">Monde terminé !</h2>
              <p className="text-gray-500 mt-2 text-sm">
                Bravo, tu as complété toutes les missions !
              </p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-3 text-base font-bold text-gray-600"
              >
                Tu passes au monde suivant ! 🚀
              </motion.div>
              <Button
                onClick={() => {
                  setShowWorldComplete(false);
                  queryClient.invalidateQueries({ queryKey: ["kids-profiles"] });
                  queryClient.invalidateQueries({ queryKey: ["kids-completed-missions"] });
                }}
                className="mt-6 w-full h-12 rounded-2xl font-bold text-white text-base border-0 shadow-lg"
                style={{ background: `linear-gradient(135deg, ${scene.accent}, #fbbf24)` }}
              >
                Continuer l'aventure ! 🗺️
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
