import { Campervan } from "@/hooks/useCampervans";
import { motion } from "framer-motion";
import { Image as ImageIcon } from "lucide-react";
import CampervanCard from "@/components/CampervanCard";

interface LivePreviewProps {
  campervan: Campervan & { photo_count?: number };
}

export const LivePreview = ({ campervan }: LivePreviewProps) => {
  return (
    <div className="w-full max-w-sm mx-auto relative group">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="shadow-[0_40px_100px_-20px_rgba(0,0,0,0.15)] rounded-3xl overflow-hidden relative"
      >
        <CampervanCard
          campervan={campervan}
          index={0}
        />
        
        {/* Photo Count Badge (Float on top of card) */}
        {campervan.photo_count && campervan.photo_count > 1 && (
          <div className="absolute bottom-24 right-4 z-50 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-xl border border-white/20 text-white text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2">
            <ImageIcon className="w-3 h-3" />
            <span>+{campervan.photo_count - 1} {campervan.photo_count === 2 ? 'photo' : 'photos'}</span>
          </div>
        )}
      </motion.div>
      
      {/* Decorative elements to make it feel like a pro preview */}
      <div className="mt-8 flex justify-center gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-2 h-2 rounded-full bg-primary/20 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
};
