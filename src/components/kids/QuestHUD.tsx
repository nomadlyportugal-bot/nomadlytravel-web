import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { KidsProfile, getAvatarSrc } from "@/hooks/useKidsQuest";
import { motion } from "framer-motion";

interface Props {
  kid: KidsProfile;
  scene: { accent: string; skyTop: string };
  progress: number;
  earnedBadgesCount: number;
  onBack: () => void;
  onShowBadges: () => void;
}

export const QuestHUD = ({ kid, scene, progress, earnedBadgesCount, onBack, onShowBadges }: Props) => (
  <div
    className="sticky top-16 z-20 px-3 py-3 flex items-center justify-between"
    style={{ background: `${scene.skyTop}dd`, backdropFilter: "blur(12px)" }}
  >
    <Button
      variant="ghost"
      size="sm"
      onClick={onBack}
      className="rounded-full h-10 w-10 p-0 bg-white/90 shadow-md hover:shadow-lg text-gray-600"
    >
      <ArrowLeft className="h-5 w-5" />
    </Button>

    {/* Character HUD */}
    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 shadow-md backdrop-blur">
      <img
        src={getAvatarSrc(kid.avatar_emoji) || undefined}
        alt={kid.name}
        className="w-8 h-8 rounded-full object-cover ring-2"
        style={{ borderColor: scene.accent }}
      />
      <div>
        <span className="font-bold text-xs text-gray-800">{kid.name}</span>
        <div className="flex items-center gap-1">
          <div className="h-2 w-16 rounded-full bg-gray-200 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1 }}
              className="h-full rounded-full"
              style={{ background: `linear-gradient(90deg, ${scene.accent}, #fbbf24)` }}
            />
          </div>
          <span className="text-[10px] font-extrabold" style={{ color: scene.accent }}>
            Lv.{kid.current_level}
          </span>
        </div>
      </div>
    </div>

    {/* XP + Badges */}
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50/90 shadow-sm border border-amber-300">
        <span className="text-xs">⭐</span>
        <span className="text-xs font-extrabold text-amber-600">{kid.total_xp}</span>
      </div>
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onShowBadges}
        className="relative h-9 w-9 rounded-full bg-white/90 shadow-md flex items-center justify-center"
      >
        <span className="text-base">🏅</span>
        {earnedBadgesCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-[9px] font-bold text-white flex items-center justify-center">
            {earnedBadgesCount}
          </span>
        )}
      </motion.button>
    </div>
  </div>
);
