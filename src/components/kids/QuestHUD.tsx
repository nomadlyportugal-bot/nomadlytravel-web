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
    className="sticky z-30 px-4 py-3 flex items-center justify-between transition-all duration-300"
    style={{
      top: "calc(2.5rem + env(safe-area-inset-top))",
      background: `linear-gradient(to bottom, ${scene.skyTop} 95%, ${scene.skyTop}00 100%)`,
    }}
  >
    <Button
      variant="ghost"
      size="sm"
      onClick={onBack}
      className="rounded-xl h-12 w-12 p-0 bg-[#A0722A] shadow-[0_4px_0_#7A5518] hover:translate-y-[2px] hover:shadow-[0_2px_0_#7A5518] active:translate-y-[4px] active:shadow-none text-white transition-all"
    >
      <ArrowLeft className="h-6 w-6 stroke-[3px]" />
    </Button>

    {/* Character Badge HUD */}
    <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#E6D5B8] shadow-lg border-b-4 border-black/10 relative overflow-hidden">
      {/* Parchment texture inside */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/parchment.png")' }} />

      <div className="relative">
        <img
          src={getAvatarSrc(kid.avatar_emoji) || undefined}
          alt={kid.name}
          className="w-10 h-10 rounded-full object-cover ring-4 ring-white shadow-md"
        />
        <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full w-5 h-5 flex items-center justify-center border-2 border-white shadow-sm">
          <span className="text-[9px] font-black text-white">🏆</span>
        </div>
      </div>

      <div className="relative z-10 flex flex-col justify-center">
        <span className="font-black text-sm text-[#4A3728] leading-tight uppercase tracking-tighter">{kid.name}</span>
        <div className="flex items-center gap-2 mt-0.5">
          <div className="h-2.5 w-20 rounded-full bg-black/10 overflow-hidden border border-black/5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1 }}
              className="h-full rounded-full bg-gradient-to-r from-green-400 to-green-500 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)]"
            />
          </div>
          <span className="text-[10px] font-black text-[#7A5518]">
            LV.{kid.current_level}
          </span>
        </div>
      </div>
    </div>

    {/* XP + Badges Loot */}
    <div className="flex items-center gap-2">
      <motion.div
        whileHover={{ scale: 1.05 }}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_3px_0_#b45309] border border-amber-200">
        <span className="text-lg drop-shadow-sm">⭐</span>
        <span className="text-sm font-black text-amber-900 drop-shadow-sm">{kid.total_xp}</span>
      </motion.div>

      <motion.button
        whileTap={{ scale: 0.9 }}
        whileHover={{ rotate: 10 }}
        onClick={onShowBadges}
        className="relative h-12 w-12 rounded-xl bg-[#E6D5B8] shadow-[0_4px_0_#C4B195] border border-white/40 flex items-center justify-center transition-all"
      >
        <span className="text-2xl filter drop-shadow">🏅</span>
        {earnedBadgesCount > 0 && (
          <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-[11px] font-black text-white flex items-center justify-center shadow-lg border-2 border-white">
            {earnedBadgesCount}
          </span>
        )}
      </motion.button>
    </div>
  </div >
);
