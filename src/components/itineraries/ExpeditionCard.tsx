import { MapPin, Clock, Gauge, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

interface ExpeditionCardProps {
  title: string;
  duration: number;
  stops: number;
  difficulty: string;
  imageUrl: string;
}

export const ExpeditionCard = ({ title, duration, stops, difficulty, imageUrl }: ExpeditionCardProps) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["17.5deg", "-17.5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-17.5deg", "17.5deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div 
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className="group relative bg-white rounded-[3rem] overflow-hidden border border-slate-100 shadow-2xl shadow-slate-200/40 transition-all duration-500"
    >
      {/* Visual Header */}
      <div 
        style={{ transform: "translateZ(50px)", transformStyle: "preserve-3d" }}
        className="relative h-[400px] overflow-hidden"
      >
        <motion.img 
          src={imageUrl} 
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60" />
        
        {/* Floating Content over Image */}
        <div className="absolute inset-x-8 bottom-8 flex items-end justify-between">
           <div className="space-y-2">
              <span className="px-4 py-2 rounded-xl bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-white border border-white/20">
                {difficulty}
              </span>
              <h3 className="text-3xl font-black text-white leading-none tracking-tighter mask-reveal stagger-2">
                {title}
              </h3>
           </div>
           <div className="flex flex-col items-center gap-1">
              <Star className="w-6 h-6 fill-emerald-400 text-emerald-400" />
              <span className="text-sm font-black text-white">4.9</span>
           </div>
        </div>
      </div>

      {/* Stats Section */}
      <div 
        style={{ transform: "translateZ(30px)" }}
        className="p-10 space-y-10"
      >
        <div className="grid grid-cols-2 gap-8">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                <Clock className="w-6 h-6" />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Durée</p>
                <p className="text-xl font-black text-slate-900">{duration} Jours</p>
             </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                <Gauge className="w-6 h-6" />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Étapes</p>
                <p className="text-xl font-black text-slate-900">{stops} Arrêts</p>
             </div>
          </div>
        </div>

        <Button 
          className="w-full h-16 rounded-[1.5rem] bg-slate-900 hover:bg-emerald-500 text-white font-black text-xs uppercase tracking-[0.3em] transition-all duration-500 flex items-center justify-center gap-4 group/btn"
        >
          Détails de la mission
          <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform" />
        </Button>
      </div>

      {/* Shine Effect */}
      <motion.div 
        style={{
          background: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, transparent 50%)",
          opacity: 0,
        }}
        whileHover={{ opacity: 1 }}
        className="absolute inset-0 pointer-events-none"
      />
    </motion.div>
  );
};
