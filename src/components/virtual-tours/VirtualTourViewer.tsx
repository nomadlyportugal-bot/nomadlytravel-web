import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  Info,
  Navigation,
  X,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useHaptics } from '@/hooks/useCapacitor';
import type { VirtualTourWithScenes, VirtualTourScene, VirtualTourHotspot } from '@/hooks/useVirtualTours';

// Custom Play360 icon since lucide doesn't have it
const Play360Icon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
    <path d="M2 12h20"/>
  </svg>
);

interface VirtualTourViewerProps {
  tour: VirtualTourWithScenes;
  className?: string;
  onClose?: () => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export function VirtualTourViewer({
  tour,
  className,
  onClose,
  isFullscreen = false,
  onToggleFullscreen
}: VirtualTourViewerProps) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [showInfo, setShowInfo] = useState(false);
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const { impact } = useHaptics();

  const currentScene = tour.scenes[currentSceneIndex];
  const hasMultipleScenes = tour.scenes.length > 1;

  // Handle touch/mouse drag for 360 rotation
  const handleDragStart = useCallback((clientX: number, clientY: number) => {
    setIsDragging(true);
    setStartPos({ x: clientX, y: clientY });
  }, []);

  const handleDragMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging) return;

    const deltaX = clientX - startPos.x;
    const deltaY = clientY - startPos.y;

    setRotation(prev => ({
      x: Math.max(-30, Math.min(30, prev.x - deltaY * 0.2)),
      y: prev.y + deltaX * 0.2
    }));

    setStartPos({ x: clientX, y: clientY });
  }, [isDragging, startPos]);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    handleDragStart(e.clientX, e.clientY);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    handleDragMove(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    handleDragEnd();
  };

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleDragStart(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleDragMove(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => {
    handleDragEnd();
  };

  // Navigate between scenes
  const goToScene = async (index: number) => {
    await impact('light');
    setCurrentSceneIndex(index);
    setRotation({ x: 0, y: 0 });
  };

  const goToPreviousScene = () => {
    if (currentSceneIndex > 0) {
      goToScene(currentSceneIndex - 1);
    }
  };

  const goToNextScene = () => {
    if (currentSceneIndex < tour.scenes.length - 1) {
      goToScene(currentSceneIndex + 1);
    }
  };

  // Handle hotspot click
  const handleHotspotClick = async (hotspot: VirtualTourHotspot) => {
    await impact('medium');
    
    if (hotspot.hotspot_type === 'navigation' && hotspot.target_scene_id) {
      const targetIndex = tour.scenes.findIndex(s => s.id === hotspot.target_scene_id);
      if (targetIndex >= 0) {
        goToScene(targetIndex);
      }
    } else if (hotspot.hotspot_type === 'link' && hotspot.external_url) {
      window.open(hotspot.external_url, '_blank');
    } else if (hotspot.hotspot_type === 'info') {
      setShowInfo(true);
    }
  };

  // Reset view
  const resetView = async () => {
    await impact('light');
    setRotation({ x: 0, y: 0 });
    setZoom(1);
  };

  // Zoom controls
  const handleZoom = (delta: number) => {
    setZoom(prev => Math.max(0.5, Math.min(2, prev + delta)));
  };

  if (!currentScene) {
    return (
      <div className={cn("flex items-center justify-center bg-muted rounded-xl p-8", className)}>
        <p className="text-muted-foreground">Aucune scène disponible</p>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={cn(
        "relative overflow-hidden bg-black rounded-xl touch-manipulation",
        isFullscreen ? "fixed inset-0 z-50 rounded-none" : "aspect-[16/9]",
        className
      )}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
    >
      {/* 360 Image with rotation */}
      <motion.div
        className="absolute inset-0 w-full h-full"
        style={{
          transform: `scale(${zoom}) perspective(1000px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transformStyle: 'preserve-3d'
        }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <img
          src={currentScene.photo_url}
          alt={currentScene.title}
          className="w-full h-full object-cover select-none pointer-events-none"
          draggable={false}
        />
      </motion.div>

      {/* Hotspots */}
      {currentScene.hotspots.map((hotspot) => (
        <motion.button
          key={hotspot.id}
          className={cn(
            "absolute z-10 p-3 min-w-[44px] min-h-[44px] rounded-full backdrop-blur-sm transition-all touch-manipulation",
            hotspot.hotspot_type === 'navigation' && "bg-primary/80 text-primary-foreground hover:bg-primary",
            hotspot.hotspot_type === 'info' && "bg-accent/80 text-accent-foreground hover:bg-accent",
            hotspot.hotspot_type === 'link' && "bg-secondary/80 text-secondary-foreground hover:bg-secondary"
          )}
          style={{
            // Position hotspots based on pitch/yaw (simplified 2D positioning)
            left: `${50 + (hotspot.yaw / 180) * 40}%`,
            top: `${50 - (hotspot.pitch / 90) * 40}%`,
            transform: 'translate(-50%, -50%)'
          }}
          onClick={(e) => {
            e.stopPropagation();
            handleHotspotClick(hotspot);
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          {hotspot.hotspot_type === 'navigation' && <Navigation className="h-5 w-5" />}
          {hotspot.hotspot_type === 'info' && <Info className="h-5 w-5" />}
          {hotspot.title && (
            <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs bg-black/60 px-2 py-1 rounded">
              {hotspot.title}
            </span>
          )}
        </motion.button>
      ))}

      {/* Controls overlay */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
        {/* Scene title */}
        <div className="text-white text-center mb-4">
          <h3 className="font-semibold">{currentScene.title}</h3>
          {currentScene.description && (
            <p className="text-sm text-white/80">{currentScene.description}</p>
          )}
        </div>

        {/* Scene navigation */}
        {hasMultipleScenes && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 bg-white/10 text-white hover:bg-white/20"
              onClick={goToPreviousScene}
              disabled={currentSceneIndex === 0}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>

            {/* Scene dots */}
            <div className="flex gap-2 px-4">
              {tour.scenes.map((scene, index) => (
                <button
                  key={scene.id}
                  className={cn(
                    "w-3 h-3 rounded-full transition-all touch-manipulation",
                    index === currentSceneIndex 
                      ? "bg-white scale-110" 
                      : "bg-white/40 hover:bg-white/60"
                  )}
                  onClick={() => goToScene(index)}
                  aria-label={`Go to ${scene.title}`}
                />
              ))}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 bg-white/10 text-white hover:bg-white/20"
              onClick={goToNextScene}
              disabled={currentSceneIndex === tour.scenes.length - 1}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Scene counter */}
        <p className="text-center text-white/60 text-sm">
          {currentSceneIndex + 1} / {tour.scenes.length}
        </p>
      </div>

      {/* Top controls */}
      <div className="absolute top-4 right-4 flex gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-11 w-11 bg-black/40 text-white hover:bg-black/60"
          onClick={resetView}
        >
          <RotateCcw className="h-5 w-5" />
        </Button>

        {onToggleFullscreen && (
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 bg-black/40 text-white hover:bg-black/60"
            onClick={onToggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </Button>
        )}

        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 bg-black/40 text-white hover:bg-black/60"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* 360 indicator */}
      <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-black/40 rounded-full text-white text-sm">
        <Play360Icon />
        <span>360°</span>
      </div>
    </div>
  );
}
