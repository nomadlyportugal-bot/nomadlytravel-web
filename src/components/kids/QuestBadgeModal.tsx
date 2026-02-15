import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

interface Badge {
  id: string;
  name: string;
  emoji: string;
}

interface EarnedBadge {
  badge_id: string;
}

interface Props {
  show: boolean;
  onClose: () => void;
  badges: Badge[];
  earnedBadges: EarnedBadge[];
  accent: string;
}

export const QuestBadgeModal = ({ show, onClose, badges, earnedBadges, accent }: Props) => (
  <AnimatePresence>
    {show && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.4)", backdropFilter: "blur(6px)" }}
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.8 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-sm rounded-3xl p-6 bg-white shadow-2xl"
        >
          <h3 className="text-lg font-extrabold text-gray-800 text-center mb-4">🏅 Mes Badges</h3>
          <div className="grid grid-cols-3 gap-3">
            {badges.map((badge) => {
              const earned = earnedBadges.some((e) => e.badge_id === badge.id);
              return (
                <motion.div
                  key={badge.id}
                  whileHover={earned ? { scale: 1.1 } : {}}
                  className="flex flex-col items-center gap-1 p-3 rounded-2xl text-center"
                  style={{
                    background: earned ? "#fffbeb" : "#f9fafb",
                    border: earned ? "2px solid #fbbf24" : "2px solid #f3f4f6",
                    opacity: earned ? 1 : 0.35,
                  }}
                >
                  <span className="text-3xl">{badge.emoji}</span>
                  <span className="text-[9px] font-bold text-gray-600 leading-tight">{badge.name}</span>
                </motion.div>
              );
            })}
          </div>
          <Button
            onClick={onClose}
            className="w-full mt-4 rounded-2xl font-bold"
            style={{ background: accent, color: "white" }}
          >
            Fermer
          </Button>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);
