import { Player, GamePhase } from "@/pages/kids/KidsGame";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, Star, Anchor, TreePine, Mountain } from "lucide-react";

interface TreasureMapBoardProps {
    player1Pos: number;
    player2Pos: number;
    p1ScratchPads: Record<number, string>;
    p2ScratchPads: Record<number, string>;
    totalSpaces: number;
    setP1ScratchPads: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    setP2ScratchPads: React.Dispatch<React.SetStateAction<Record<number, string>>>;
    phase: GamePhase;
}

const ACOLYTES = [
    { id: "tortue", icon: "🐢", color: "bg-green-700", label: "Speed" },
    { id: "cameleon", icon: "🦎", color: "bg-emerald-600", label: "Camoufleur" },
    { id: "pingouin", icon: "🐧", color: "bg-blue-900", label: "Glissade" },
    { id: "panda", icon: "🐾", color: "bg-orange-600", label: "Voleur" },
];

/** 
 * Beautiful winding coordinates tailored for an aspect-ratio square board.
 * Each player gets a unique organic path that snakes through their biomes perfectly.
 */
const J1_COORD = [
    { x: 8, y: 5 }, { x: 22, y: 8 }, { x: 35, y: 15 }, { x: 30, y: 25 }, { x: 18, y: 28 }, { x: 6, y: 35 },
    { x: 10, y: 45 }, { x: 22, y: 50 }, { x: 35, y: 55 }, { x: 30, y: 65 }, { x: 18, y: 68 }, { x: 6, y: 75 },
    { x: 15, y: 85 }, { x: 28, y: 88 }, { x: 40, y: 82 }, { x: 35, y: 92 }, { x: 25, y: 98 }, { x: 10, y: 95 },
    { x: 5, y: 85 }, { x: 8, y: 65 }, { x: 18, y: 58 }, { x: 25, y: 45 }, { x: 15, y: 35 }, { x: 25, y: 15 },
    { x: 38, y: 40 } // Treasure 24
];

const J2_COORD = [
    { x: 92, y: 95 }, { x: 78, y: 92 }, { x: 65, y: 85 }, { x: 70, y: 75 }, { x: 82, y: 72 }, { x: 94, y: 65 },
    { x: 90, y: 55 }, { x: 78, y: 50 }, { x: 65, y: 45 }, { x: 70, y: 35 }, { x: 82, y: 32 }, { x: 94, y: 25 },
    { x: 85, y: 15 }, { x: 72, y: 12 }, { x: 60, y: 18 }, { x: 65, y: 8 }, { x: 75, y: 2 }, { x: 90, y: 5 },
    { x: 95, y: 15 }, { x: 92, y: 35 }, { x: 82, y: 42 }, { x: 75, y: 55 }, { x: 85, y: 65 }, { x: 75, y: 85 },
    { x: 62, y: 60 } // Treasure 24
];

type BiomeType = 'mountain' | 'jungle' | 'desert' | 'sea';

const getBiome = (x: number, y: number): BiomeType => {
    if (x < 50 && y < 50) return 'mountain';
    if (x < 50 && y >= 50) return 'jungle';
    if (x >= 50 && y >= 50) return 'desert';
    return 'sea';
};

const getSpaceStyle = (biome: BiomeType, isTreasure: boolean) => {
    const base = "border-4 sm:border-8 rounded-[1rem] sm:rounded-[2rem] transition-all transform hover:scale-105 active:scale-95 flex flex-col items-center justify-center ";
    if (isTreasure) return base + "bg-gradient-to-br from-yellow-300 to-amber-500 border-amber-600 shadow-[0_6px_0_#b45309,0_15px_20px_rgba(0,0,0,0.4)] ring-4 ring-yellow-200 ring-offset-2";

    switch (biome) {
        case 'mountain': return base + "bg-gradient-to-br from-slate-100 to-slate-300 border-slate-400 shadow-[0_6px_0_#64748b,0_10px_15px_rgba(0,0,0,0.2)]";
        case 'jungle': return base + "bg-gradient-to-br from-green-300 to-green-500 border-green-600 shadow-[0_6px_0_#15803d,0_10px_15px_rgba(0,0,0,0.2)]";
        case 'desert': return base + "bg-gradient-to-br from-yellow-100 to-orange-300 border-orange-500 shadow-[0_6px_0_#c2410c,0_10px_15px_rgba(0,0,0,0.2)]";
        case 'sea': return base + "bg-gradient-to-br from-cyan-200 to-blue-400 border-blue-500 shadow-[0_6px_0_#1d4ed8,0_10px_15px_rgba(0,0,0,0.2)]";
    }
};

const getSpaceIcon = (biome: BiomeType, isTreasure: boolean) => {
    if (isTreasure) return <Star className="w-8 h-8 sm:w-12 sm:h-12 text-yellow-100 drop-shadow-md fill-current animate-pulse" />;
    const iconClass = "w-4 h-4 sm:w-6 sm:h-6 opacity-60 drop-shadow-sm";
    switch (biome) {
        case 'mountain': return <Mountain className={`${iconClass} text-slate-700`} />;
        case 'jungle': return <TreePine className={`${iconClass} text-green-900`} />;
        case 'desert': return <Star className={`${iconClass} text-orange-800`} />; // Cactus placeholder
        case 'sea': return <Anchor className={`${iconClass} text-blue-900`} />;
    }
};

export default function TreasureMapBoard({
    player1Pos,
    player2Pos,
    p1ScratchPads,
    p2ScratchPads,
    totalSpaces,
    setP1ScratchPads,
    setP2ScratchPads,
    phase
}: TreasureMapBoardProps) {

    const handleDragStart = (e: React.DragEvent, acolyteId: string, player: Player) => {
        e.dataTransfer.setData("acolyteId", acolyteId);
        e.dataTransfer.setData("player", player.toString());
    };

    const handleDrop = (e: React.DragEvent, spaceIndex: number, targetTrack: Player) => {
        e.preventDefault();
        if (phase !== "preparation") return;

        const acolyteId = e.dataTransfer.getData("acolyteId");
        const sourcePlayer = parseInt(e.dataTransfer.getData("player")) as Player;

        // Pads only on OPPONENT path
        if (sourcePlayer === targetTrack) return;

        if (sourcePlayer === 1) {
            setP1ScratchPads(prev => ({ ...prev, [spaceIndex]: acolyteId }));
        } else {
            setP2ScratchPads(prev => ({ ...prev, [spaceIndex]: acolyteId }));
        }
    };

    const renderPath = (player: Player, currentPos: number, pathCoords: { x: number, y: number }[], opponentPads: Record<number, string>) => {
        return pathCoords.map((coord, space) => {
            if (space > totalSpaces) return null;

            const isTreasure = space === totalSpaces;
            const biome = getBiome(coord.x, coord.y);
            const hasPlr = currentPos === space;
            const padOnSpace = opponentPads[space];
            const acolyteConf = ACOLYTES.find(a => a.id === padOnSpace);

            return (
                <motion.div
                    key={`p${player}-space-${space}`}
                    initial={{ scale: 1, opacity: 1, rotate: 0 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    transition={{ delay: space * 0.05, type: 'spring', stiffness: 200, damping: 12 }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, space, player)}
                    className={`absolute w-[8%] h-[8%] min-w-[40px] min-h-[40px] ${getSpaceStyle(biome, isTreasure)} ${phase === "preparation" && !isTreasure ? 'cursor-pointer hover:ring-4 hover:ring-white z-20' : 'z-10'}`}
                    style={{ left: `${coord.x}%`, top: `${coord.y}%`, transform: 'translate(-50%, -50%)' }}
                >
                    <span className="absolute top-[2px] left-[4px] text-[8px] sm:text-xs font-black opacity-30 font-comic mix-blend-color-burn">{space}</span>
                    {getSpaceIcon(biome, isTreasure)}

                    {/* Draggable Traps overlay */}
                    <AnimatePresence>
                        {padOnSpace && acolyteConf && (
                            <motion.div
                                initial={{ scale: 0, y: -20 }} animate={{ scale: 1, y: 0 }}
                                className={`absolute -top-3 -right-3 w-8 h-8 sm:w-12 sm:h-12 ${acolyteConf.color} rounded-lg border-2 border-white shadow-[0_4px_0_rgba(0,0,0,0.3)] flex items-center justify-center text-lg sm:text-2xl z-30 rotate-12 ring-2 ring-black/10`}
                            >
                                {acolyteConf.icon}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Player Tokens (Animated Jump) */}
                    <AnimatePresence>
                        {hasPlr && (
                            <motion.div
                                layoutId={`player-token-${player}`}
                                initial={{ scale: 0.5, y: -50, opacity: 0 }}
                                animate={{ scale: [1, 1.2, 1], y: [0, -30, -10], rotate: [0, 15, -15, 0] }}
                                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                                className={`absolute inset-[-10px] z-40 rounded-full border-4 sm:border-[6px] shadow-[0_10px_20px_rgba(0,0,0,0.4),inset_0_-4px_10px_rgba(0,0,0,0.2)] flex items-center justify-center text-2xl sm:text-4xl bg-gradient-to-br
                                ${player === 1 ? 'from-blue-300 to-blue-600 border-white text-white' : 'from-red-300 to-red-600 border-white text-white'}`}
                            >
                                <Plane className="fill-current drop-shadow-md w-6 h-6 sm:w-10 sm:h-10" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            );
        });
    };

    return (
        <div className="w-full h-full relative p-2 sm:p-6 overflow-hidden bg-[#e8dcb8]">
            {/* Painted Biome Backgrounds */}
            <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 opacity-60 mix-blend-multiply pointer-events-none filter blur-3xl scale-110">
                <div className="bg-slate-300"></div> {/* Top-Left: Mountain */}
                <div className="bg-cyan-200"></div>  {/* Top-Right: Sea */}
                <div className="bg-green-300"></div> {/* Bottom-Left: Jungle */}
                <div className="bg-orange-200"></div>{/* Bottom-Right: Desert */}
            </div>

            {/* Compass / Map Grid lines Overlay */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cartographer.png')] opacity-30 mix-blend-overlay pointer-events-none"></div>

            {/* Preparation Decks Floating at the top corners */}
            <AnimatePresence>
                {phase === "preparation" && (
                    <>
                        <motion.div initial={{ x: -100 }} animate={{ x: 0 }} exit={{ x: -100, opacity: 0 }} className="absolute top-4 left-4 z-50 bg-white/80 backdrop-blur-md p-3 rounded-2xl border-4 border-blue-300 flex flex-col gap-2 shadow-2xl">
                            <span className="text-xs font-black uppercase text-blue-800 tracking-wider">Pièges Bleu</span>
                            <div className="flex gap-2">
                                {ACOLYTES.map(a => Object.values(p2ScratchPads).includes(a.id) ? null : (
                                    <div key={a.id} draggable onDragStart={(e) => handleDragStart(e, a.id, 1)} className={`w-10 h-10 ${a.color} rounded-lg shadow-[0_4px_0_rgba(0,0,0,0.3)] border-2 border-white flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110`}>
                                        {a.icon}
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                        <motion.div initial={{ x: 100 }} animate={{ x: 0 }} exit={{ x: 100, opacity: 0 }} className="absolute top-4 right-4 z-50 bg-white/80 backdrop-blur-md p-3 rounded-2xl border-4 border-red-300 flex flex-col gap-2 shadow-2xl items-end">
                            <span className="text-xs font-black uppercase text-red-800 tracking-wider">Pièges Rouge</span>
                            <div className="flex gap-2">
                                {ACOLYTES.map(a => Object.values(p1ScratchPads).includes(a.id) ? null : (
                                    <div key={a.id} draggable onDragStart={(e) => handleDragStart(e, a.id, 2)} className={`w-10 h-10 ${a.color} rounded-lg shadow-[0_4px_0_rgba(0,0,0,0.3)] border-2 border-white flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110`}>
                                        {a.icon}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* The actual paths */}
            <div className="relative w-full h-full">
                {renderPath(1, player1Pos, J1_COORD, p2ScratchPads)}
                {renderPath(2, player2Pos, J2_COORD, p1ScratchPads)}
            </div>
        </div>
    );
}
