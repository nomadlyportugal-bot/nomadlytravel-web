import { motion } from "framer-motion";

interface MissionDetail {
  emoji: string;
  title: string;
  description: string;
  xp_reward: number;
}

interface DailyMission {
  is_completed: boolean;
}

interface Props {
  todayMissionDetail: MissionDetail | null | undefined;
  todayDailyMission: DailyMission | null | undefined;
  scene: { accent: string };
}

export const QuestDailyMission = ({ todayMissionDetail, todayDailyMission, scene }: Props) => {
  if (todayDailyMission?.is_completed) {
    return (
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        className="mb-6 rounded-2xl p-5 text-center bg-green-50/80 backdrop-blur border-2 border-green-300 shadow-md"
      >
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 2 }} className="text-5xl mb-2">
          🎉
        </motion.div>
        <p className="font-extrabold text-green-700 text-sm">Mission du jour terminée !</p>
        <p className="text-xs text-green-500 mt-1">Reviens demain pour une nouvelle aventure</p>
      </motion.div>
    );
  }

  if (!todayMissionDetail || !todayDailyMission) return null;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="mb-6 rounded-2xl overflow-hidden shadow-lg border-2 bg-white/90 backdrop-blur"
      style={{ borderColor: scene.accent }}
    >
      <div className="px-4 py-2 flex items-center gap-2" style={{ background: `${scene.accent}22` }}>
        <span className="text-sm">🎯</span>
        <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: scene.accent }}>
          Mission du jour
        </span>
      </div>
      <div className="p-4 text-center">
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 5, -5, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          className="text-5xl mb-2 inline-block"
        >
          {todayMissionDetail.emoji}
        </motion.div>
        <h3 className="font-extrabold text-base text-gray-800">{todayMissionDetail.title}</h3>
        <p className="text-xs text-gray-500 mt-1">{todayMissionDetail.description}</p>
        <div className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 border border-amber-300">
          <span className="text-sm">⭐</span>
          <span className="text-sm font-extrabold text-amber-600">+{todayMissionDetail.xp_reward} XP</span>
        </div>
      </div>
    </motion.div>
  );
};
