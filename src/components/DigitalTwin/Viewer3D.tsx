import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Camera, Video, Play, Save, Settings, Layers, Box, Info, Target, Share2, Crop, MapPin, Zap } from 'lucide-react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        src?: string;
        'ios-src'?: string;
        alt?: string;
        'auto-rotate'?: boolean;
        'camera-controls'?: boolean;
        ar?: boolean;
        'shadow-intensity'?: string;
        'environment-image'?: string;
        exposure?: string;
        'touch-action'?: string;
        style?: React.CSSProperties;
      }, HTMLElement>;
    }
  }
}

interface Viewer3DProps {
    modelUrl: string;
    config?: any;
}

/**
 * Creative Frontend Engineering - Phase Esthétique Finale
 * Intègre les patterns 'UI-UX Pro Max'
 */
export const Viewer3D: React.FC<Viewer3DProps> = ({ modelUrl }) => {
    const [isDirectorMode, setIsDirectorMode] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Mouse Tracking for Magic Card Effect
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const { left, top } = containerRef.current.getBoundingClientRect();
        mouseX.set(e.clientX - left);
        mouseY.set(e.clientY - top);
    };

    useEffect(() => {
        // Load the 3D model viewer dynamically to prevent any SSR or build time issues
        import('@google/model-viewer')
            .then(() => {
                console.log('Model Viewer loaded successfully');
            })
            .catch((err) => {
                console.error('Failed to load Model Viewer', err);
            });

        // Simulate loading sequence
        const timer = setTimeout(() => setIsLoaded(true), 800);
        return () => clearTimeout(timer);
    }, []);

    return (
        <motion.div 
            ref={containerRef}
            onMouseMove={handleMouseMove}
            initial={{ filter: 'blur(20px)', opacity: 0, scale: 0.95 }}
            animate={isLoaded ? { filter: 'blur(0px)', opacity: 1, scale: 1 } : {}}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full h-[750px] bg-[#050506] rounded-[2.5rem] overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.8)] border border-white/5 group flex items-center justify-center"
        >
            {/* --- PATTERN: BORDER BEAM --- */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute inset-0 opacity-40 group-hover:opacity-100 transition-opacity duration-1000">
                    <div className="absolute inset-[-2px] rounded-[2.5rem] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_90deg,#3b82f6_180deg,transparent_270deg)] animate-[spin_4s_linear_infinite]" />
                </div>
                <div className="absolute inset-[1px] bg-[#050506] rounded-[2.5rem]" />
            </div>

            {/* --- 3D ENGINE --- */}
            <div className="relative z-10 w-full h-full">
                <model-viewer
                    src={modelUrl || 'https://modelviewer.dev/shared-assets/models/Astronaut.glb'}
                    alt="Visite Virtuelle 3D interactive"
                    auto-rotate
                    camera-controls
                    ar
                    shadow-intensity="1.5"
                    environment-image="neutral"
                    exposure="1.0"
                    touch-action="pan-y"
                    style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                />
            </div>

            {/* --- PATTERN: MAGIC CARD POIs --- */}
            <AnimatePresence>
                {isLoaded && (
                    <>
                        <MagicPOI x={30} y={40} title="Salon Principal" mouseX={mouseX} mouseY={mouseY} />
                        <MagicPOI x={65} y={55} title="Cuisine Ouverte" mouseX={mouseX} mouseY={mouseY} />
                    </>
                )}
            </AnimatePresence>

            {/* --- TOP ACTIONS: PUBLISH WITH SHIMMER --- */}
            <div className="absolute top-8 left-8 right-8 z-50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-xl border border-white/10 flex items-center justify-center overflow-hidden">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping" />
                    </div>
                    <span className="text-white/80 font-bold text-xs tracking-widest uppercase">Live Spatial Reconstruction</span>
                </div>

                <button className="relative group/btn overflow-hidden px-8 py-3 rounded-2xl bg-white text-black font-black text-xs tracking-tighter uppercase transition-transform active:scale-95 shadow-[0_0_40px_rgba(255,255,255,0.2)]">
                    <span className="relative z-10">Publier la Visite</span>
                    {/* SHIMMER EFFECT */}
                    <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                </button>
            </div>

            {/* --- PATTERN: INTELLIGENT DOCK --- */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50">
                <div className="flex items-center gap-4 px-6 py-4 bg-black/40 backdrop-blur-[40px] rounded-[2.5rem] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                    <DockIcon icon={<Target size={22} />} label="POI" />
                    <DockIcon icon={<Crop size={22} />} label="Crop" />
                    <div className="w-[1px] h-8 bg-white/10 mx-2" />
                    
                    {/* MAGNETIC CAPTURE BUTTON */}
                    <MagneticButton isRecording={isRecording} onClick={() => setIsRecording(!isRecording)} />
                    
                    <div className="w-[1px] h-8 bg-white/10 mx-2" />
                    <DockIcon icon={<Settings size={22} />} label="Config" />
                    <DockIcon icon={<Share2 size={22} />} label="Share" />
                </div>
            </div>

            {/* Director Mode HUD */}
            {isDirectorMode && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 border-[20px] border-red-500/10 pointer-events-none z-20"
                />
            )}

            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes shimmer { 
                    0% { transform: translateX(-100%) skewX(-20deg); } 
                    100% { transform: translateX(200%) skewX(-20deg); } 
                }
            `}</style>
        </motion.div>
    );
};

// --- SUB-COMPONENTS ---

const MagicPOI = ({ x, y, title, mouseX, mouseY }: any) => {
    // Reveal halo when mouse is near
    const haloOpacity = useSpring(0);
    
    return (
        <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            style={{ left: `${x}%`, top: `${y}%` }}
            className="absolute z-30 group/poi cursor-pointer"
        >
            {/* Halo Effect */}
            <motion.div 
                className="absolute inset-[-40px] rounded-full bg-blue-500/10 blur-2xl opacity-0 group-hover/poi:opacity-100 transition-opacity duration-500"
            />
            
            <div className="relative w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-[0_0_20px_rgba(59,130,246,0.8)]" />
            
            <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-xl px-4 py-2 rounded-xl border border-white/20 whitespace-nowrap opacity-0 group-hover/poi:opacity-100 transition-all duration-300 translate-y-2 group-hover/poi:translate-y-0">
                <span className="text-[10px] text-white font-black uppercase tracking-widest">{title}</span>
            </div>
        </motion.div>
    );
};

const DockIcon = ({ icon, label }: any) => (
    <motion.button 
        whileHover={{ scale: 1.2, y: -10 }}
        whileTap={{ scale: 0.9 }}
        className="p-4 rounded-2xl bg-white/5 text-white/60 hover:text-white hover:bg-white/10 transition-colors flex flex-col items-center gap-1 group/dock"
    >
        {icon}
        <span className="absolute -top-10 opacity-0 group-hover/dock:opacity-100 bg-white text-black text-[10px] font-black px-2 py-1 rounded-md transition-all duration-300 translate-y-2 group-hover/dock:translate-y-0 uppercase tracking-tighter">
            {label}
        </span>
    </motion.button>
);

const MagneticButton = ({ isRecording, onClick }: any) => {
    const ref = useRef<HTMLButtonElement>(null);
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { stiffness: 150, damping: 15 });
    const springY = useSpring(y, { stiffness: 150, damping: 15 });

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        const distanceX = e.clientX - centerX;
        const distanceY = e.clientY - centerY;
        
        // Attraction effect (Magnetic)
        x.set(distanceX * 0.4);
        y.set(distanceY * 0.4);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.button
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ x: springX, y: springY }}
            onClick={onClick}
            className="relative w-20 h-20 flex items-center justify-center group/rec"
        >
            <div className="absolute inset-0 rounded-full border-2 border-white/20 group-hover/rec:border-white/50 transition-colors" />
            
            {/* Gooey Effect Container */}
            <motion.div 
                animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
                className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-colors duration-500 ${isRecording ? 'bg-red-600 shadow-[0_0_40px_rgba(220,38,38,0.5)]' : 'bg-white shadow-[0_0_40px_rgba(255,255,255,0.3)]'}`}
            >
                {isRecording ? <div className="w-5 h-5 bg-white rounded-md" /> : <div className="w-5 h-5 bg-black rounded-full" />}
            </motion.div>
        </motion.button>
    );
};
