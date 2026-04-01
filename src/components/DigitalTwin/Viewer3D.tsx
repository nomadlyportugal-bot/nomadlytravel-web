import React, { useEffect, useRef, useState } from 'react';
import '@google/model-viewer';

interface Viewer3DProps {
    modelUrl: string; // Should be a valid URL (blob or https) to .glb/.usdz
    jsonUrl?: string; // URL to the semantic topology JSON
}

const THEMES = [
    { id: 'modern', name: 'Moderne', floorColor: '#e0e0e0', wallColor: '#ffffff' },
    { id: 'industrial', name: 'Industriel', floorColor: '#5c5c5c', wallColor: '#a19f9f' },
    { id: 'scandinavian', name: 'Scandinave', floorColor: '#f4ede4', wallColor: '#faf8f5' },
    { id: 'classic', name: 'Classique', floorColor: '#8b5a2b', wallColor: '#f5f5dc' },
];

export const Viewer3D: React.FC<Viewer3DProps> = ({ modelUrl, jsonUrl }) => {
    const viewerRef = useRef<any>(null);
    const [activeTheme, setActiveTheme] = useState(THEMES[0].id);
    const [roomData, setRoomData] = useState<any>(null);

    useEffect(() => {
        if (jsonUrl) {
            fetch(jsonUrl)
                .then((res) => res.json())
                .then((data) => setRoomData(data))
                .catch((err) => console.error('Erreur chargement topo JSON:', err));
        }
    }, [jsonUrl]);

    const applyTheme = (themeId: string) => {
        setActiveTheme(themeId);
        const theme = THEMES.find((t) => t.id === themeId);
        if (!theme || !viewerRef.current) return;

        // Utilize modelViewer Scene Graph API
        const model = viewerRef.current.model;
        if (model && model.materials) {
            model.materials.forEach((material: any) => {
                const matName = material.name.toLowerCase();
                // Heuristic material replacement (floor/wall detection)
                if (matName.includes('floor') || matName.includes('sol') || matName.includes('parquet')) {
                    material.pbrMetallicRoughness.setBaseColorFactor(theme.floorColor);
                } else if (matName.includes('wall') || matName.includes('mur')) {
                    material.pbrMetallicRoughness.setBaseColorFactor(theme.wallColor);
                } else {
                    // Apply slight ambient tint to everything else
                    material.pbrMetallicRoughness.setBaseColorFactor(theme.wallColor);
                }
            });
        }
    };

    return (
        <div className="relative w-full h-[600px] bg-gray-100 rounded-xl overflow-hidden shadow-lg border border-gray-200">
            {/* Model Viewer Component */}
            {/* @ts-ignore */}
            <model-viewer
                ref={viewerRef}
                src={modelUrl}
                ios-src={modelUrl.endsWith('.usdz') ? modelUrl : undefined}
                alt="Jumeau Numérique 3D"
                camera-controls
                auto-rotate
                ar
                shadow-intensity="1"
                style={{ width: '100%', height: '100%' }}
            ></model-viewer>

            {/* Style Switcher UI */}
            <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-white/40 flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-gray-800 px-2 uppercase tracking-wide">DesignHome™</h3>
                <div className="flex flex-col gap-2">
                    {THEMES.map((theme) => (
                        <button
                            key={theme.id}
                            onClick={() => applyTheme(theme.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-3 ${activeTheme === theme.id
                                    ? 'bg-blue-600 text-white shadow-xl transform scale-105'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                }`}
                        >
                            <div
                                className={`w-5 h-5 rounded-full border border-gray-300 shadow-inner`}
                                style={{ background: `linear-gradient(135deg, ${theme.wallColor} 50%, ${theme.floorColor} 50%)` }}
                            />
                            {theme.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Surface Overlay (from JSON) */}
            {roomData && (
                <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md px-5 py-3 rounded-2xl text-white shadow-2xl border border-white/10">
                    <p className="text-xs text-blue-300 font-semibold uppercase tracking-widest mb-1">{roomData.category || 'Pièce'}</p>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black">{roomData.surfaceArea ? roomData.surfaceArea.toFixed(1) : '--'}</span>
                        <span className="text-lg text-gray-400 font-medium">m²</span>
                    </div>
                </div>
            )}
        </div>
    );
};
