import React, { useEffect, useRef, useState } from 'react';

interface Plan2DProps {
    jsonUrl: string;
}

export const Plan2D: React.FC<Plan2DProps> = ({ jsonUrl }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [roomData, setRoomData] = useState<any>(null);

    useEffect(() => {
        fetch(jsonUrl)
            .then(res => res.json())
            .then(data => {
                setRoomData(data);
                drawPlan(data);
            })
            .catch(err => console.error("Erreur Plan2D", err));
    }, [jsonUrl]);

    const drawPlan = (data: any) => {
        const canvas = canvasRef.current;
        if (!canvas || !data.walls) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Reset
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Auto-scale logic based on bounding box
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        data.walls.forEach((wall: any) => {
            const transform = wall.transform;
            // translation is transform[12], transform[13], transform[14] in 1D array column-major
            // x = transform[12], y = transform[13], z = transform[14]
            const tx = transform[12];
            const tz = transform[14];
            minX = Math.min(minX, tx);
            maxX = Math.max(maxX, tx);
            minZ = Math.min(minZ, tz);
            maxZ = Math.max(maxZ, tz);
        });

        const padding = 60;
        const cw = canvas.width - padding * 2;
        const ch = canvas.height - padding * 2;

        const rangeX = (maxX - minX) || 1;
        const rangeZ = (maxZ - minZ) || 1;
        const scale = Math.min(cw / rangeX, ch / rangeZ);

        const centerX = (minX + maxX) / 2;
        const centerZ = (minZ + maxZ) / 2;

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);

        // Draw Floor if available
        if (data.floors) {
            ctx.fillStyle = '#f8fafc'; // very light slate
            data.floors.forEach((floor: any) => {
                const tx = floor.transform[12] - centerX;
                const tz = floor.transform[14] - centerZ;
                const w = floor.dimensions.width * scale;
                const d = floor.dimensions.depth * scale;
                ctx.fillRect(tx * scale - w / 2, tz * scale - d / 2, w, d);
            });
        }

        // Draw Walls
        ctx.strokeStyle = '#334155'; // slate-700
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        data.walls.forEach((wall: any) => {
            const tx = wall.transform[12] - centerX;
            const tz = wall.transform[14] - centerZ;
            const w = wall.dimensions.width;

            // Calculate rotation from transform matrix (Y axis rotation)
            const r11 = wall.transform[0];
            const r13 = wall.transform[2];
            const rotation = Math.atan2(r11, r13);

            ctx.save();
            ctx.translate(tx * scale, tz * scale);
            ctx.rotate(rotation);
            ctx.beginPath();
            ctx.moveTo(- (w * scale) / 2, 0);
            ctx.lineTo((w * scale) / 2, 0);
            ctx.stroke();
            ctx.restore();
        });

        // Draw Surface Text
        if (data.surfaceArea) {
            ctx.fillStyle = '#0f172a'; // slate-900
            ctx.font = 'bold 24px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${data.category || 'Pièce'} · ${data.surfaceArea.toFixed(1)} m²`, 0, 0);
        }

        ctx.restore();
    };

    return (
        <div className="w-full flex justify-center items-center bg-transparent p-4">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={800}
                    className="w-full aspect-square bg-[#fafafa]"
                />
                <div className="absolute top-6 left-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center gap-2 tracking-wide uppercase">
                    <svg className="w-5 h-5 text-white/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                    </svg>
                    Génération LiDAR dynamique
                </div>
            </div>
        </div>
    );
};
