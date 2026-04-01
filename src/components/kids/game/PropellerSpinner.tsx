import { Player } from "@/pages/kids/KidsGame";
import { useState, useRef } from "react";
import { motion } from "framer-motion";

interface PropellerSpinnerProps {
    onResult: (result: number) => void;
    disabled: boolean;
    turn: Player;
}

export default function PropellerSpinner({ onResult, disabled, turn }: PropellerSpinnerProps) {
    const [rotation, setRotation] = useState(0);
    const [isSpinning, setIsSpinning] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null); // Optional: add a ticking sound

    const spin = () => {
        if (disabled || isSpinning) return;
        setIsSpinning(true);

        // Calculate a random target segment (1, 2, or 3)
        const result = Math.floor(Math.random() * 3) + 1; // 1 to 3

        // Each segment is 120 degrees.
        // Segment 1: 0-120 (center ~60)
        // Segment 2: 120-240 (center ~180)
        // Segment 3: 240-360 (center ~300)
        // We want the propeller blade to point to the correct segment.

        let targetAngle = 0;
        if (result === 1) targetAngle = 360 - 60; // Assuming top-right is 1
        if (result === 2) targetAngle = 360 - 180; // Bottom
        if (result === 3) targetAngle = 360 - 300; // Top-left

        // Add extra full rotations (e.g., 5 to 10 spins)
        const extraRotations = (Math.floor(Math.random() * 5) + 5) * 360;
        const finalRotation = rotation + extraRotations + targetAngle;

        setRotation(finalRotation);

        // Wait for the animation to finish (e.g., 3 seconds)
        setTimeout(() => {
            setIsSpinning(false);
            onResult(result);
        }, 3000);
    };

    return (
        <div className="flex flex-col items-center w-full">
            <h3 className="text-xl font-bold font-comic text-amber-800 mb-4 drop-shadow-sm">
                Tourne l'hélice !
            </h3>

            <div className="relative w-48 h-48 cursor-pointer" onClick={spin}>
                {/* Base Wheel (Background with numbers) */}
                <div className="absolute inset-0 rounded-full border-8 border-[#8B4513] bg-[#DEB887] shadow-lg overflow-hidden flex items-center justify-center">
                    {/* Dividers */}
                    <div className="absolute w-[200%] h-1 bg-[#8B4513] rotate-[30deg]"></div>
                    <div className="absolute w-[200%] h-1 bg-[#8B4513] rotate-[150deg]"></div>
                    <div className="absolute w-[200%] h-1 bg-[#8B4513] rotate-[270deg]"></div>

                    {/* Numbers */}
                    <span className="absolute top-4 right-8 text-4xl font-extrabold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] z-10">1</span>
                    <span className="absolute bottom-4 text-4xl font-extrabold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] z-10">2</span>
                    <span className="absolute top-4 left-8 text-4xl font-extrabold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] z-10">3</span>
                </div>

                {/* The Propeller */}
                <motion.div
                    className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                    animate={{ rotate: rotation }}
                    transition={{ type: "spring", duration: 3, stiffness: 50, damping: 15 }}
                >
                    <div className="relative w-3 h-40 bg-gray-300 rounded-full shadow-md flex items-start justify-center">
                        {/* Arrow head / main blade indicator */}
                        <div className="absolute -top-2 w-0 h-0 border-l-[10px] border-r-[10px] border-b-[20px] border-l-transparent border-r-transparent border-b-red-600"></div>
                        {/* Center Hub */}
                        <div className="absolute top-[50%] -translate-y-1/2 w-8 h-8 rounded-full bg-gray-400 border-4 border-gray-600 shadow-inner z-30 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-black"></div>
                        </div>
                    </div>
                </motion.div>

                {/* Lock Overlay if Disabled */}
                {disabled && !isSpinning && (
                    <div className="absolute inset-0 z-40 bg-black/20 rounded-full flex items-center justify-center backdrop-blur-[1px]">
                        {/* Simple Scratch Pad Lock Visual */}
                        <div className="w-12 h-12 bg-gray-100/90 rounded-md rotate-12 shadow-md border-2 border-dashed border-gray-400 flex items-center justify-center">
                            <span className="text-xl">🔒</span>
                        </div>
                    </div>
                )}
            </div>

            <p className="mt-6 text-sm font-medium text-gray-700 text-center px-4 bg-white/50 py-2 rounded-xl">
                {!disabled ? "Clique sur l'hélice pour avancer !" : "Attends ton tour ou lance la partie !"}
            </p>
        </div>
    );
}
