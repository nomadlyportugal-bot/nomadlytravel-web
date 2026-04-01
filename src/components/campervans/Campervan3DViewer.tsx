import React, { useRef } from 'react';
import '@google/model-viewer';

interface Campervan3DViewerProps {
    modelUrl: string; // URL to .glb or .usdz
}

export const Campervan3DViewer: React.FC<Campervan3DViewerProps> = ({ modelUrl }) => {
    const viewerRef = useRef<any>(null);

    return (
        <div className="relative w-full h-[400px] md:h-[500px] bg-gray-100 rounded-xl overflow-hidden shadow-sm border border-border">
            {/* @ts-ignore */}
            <model-viewer
                ref={viewerRef}
                src={modelUrl}
                ios-src={modelUrl.endsWith('.usdz') ? modelUrl : undefined}
                alt="Visite 3D intérieure du camping-car"
                camera-controls
                auto-rotate
                ar
                shadow-intensity="1"
                style={{ width: '100%', height: '100%' }}
            ></model-viewer>
        </div>
    );
};
