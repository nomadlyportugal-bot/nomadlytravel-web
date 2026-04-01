import { useRef, useEffect, useState, useCallback } from "react";

// ─── TYPES ───
interface GameObject {
  id: number;
  x: number;
  y: number;
  type: "barrier" | "star" | "heart";
  collected?: boolean;
}

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; color: string;
}

export type GameState = "title" | "playing" | "quiz" | "gameover";

const ASSETS = {
  car: "/game/sprites/final_car_user.jpg",
  sun: "/game/sprites/pixar_happy_sun_face_sprite_1774562352162.png",
  star: "/game/sprites/pixar_golden_star_sprite_hq.png",
  barrier: "/game/sprites/pixar_barrier_sprite_individual_1774562297371.png",
  bg_far: "/game/sprites/pixar_bg_far.png",
  bg_main: "/game/sprites/final_bg_panorama_v5.jpg",
  heart: "/game/sprites/pixar_heart.png"
};

export default function EndlessRunnerGame({ gameState, onGameOver, onScoreUpdate, onStateChange, onLivesUpdate, onExit }: any) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef(0);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 400 });
  const [images, setImages] = useState<Record<string, any>>({});

  const gameDataRef = useRef({
    targetY: 0, playerY: 0, vY: 0, isJumping: false,
    objects: [] as GameObject[],
    particles: [] as Particle[],
    score: 0, speed: 6, distance: 0, lives: 3, frame: 0, shake: 0
  });

  // Asset Loader (Chroma Key with softer edges)
  useEffect(() => {
    const loaded: Record<string, any> = {};
    const entries = Object.entries(ASSETS);
    let count = 0;
    const process = (img: HTMLImageElement, key: string) => {
      if (key.includes("bg")) return img;
      const off = document.createElement("canvas");
      off.width = img.width; off.height = img.height;
      const oCtx = off.getContext("2d");
      if (!oCtx) return img;
      oCtx.drawImage(img, 0, 0);
      const imgData = oCtx.getImageData(0, 0, img.width, img.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 230 && d[i+1] > 230 && d[i+2] > 230) d[i+3] = 0;
      }
      oCtx.putImageData(imgData, 0, 0);
      return off;
    };
    entries.forEach(([key, src]) => {
      const img = new Image(); img.src = src; img.crossOrigin = "anonymous";
      img.onload = () => { loaded[key] = process(img, key); count++; if (count === entries.length) setImages({ ...loaded }); };
      img.onerror = () => { count++; if (count === entries.length) setImages({ ...loaded }); };
    });
  }, []);

  useEffect(() => {
    const updateSize = () => {
      const container = canvasRef.current?.parentElement;
      if (container) setCanvasSize({ width: container.clientWidth, height: container.clientHeight });
    };
    updateSize(); setTimeout(updateSize, 100);
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      const d = gameDataRef.current;
      if ((e.key === " " || e.key === "ArrowUp" || e.key === "w") && !d.isJumping) {
        d.vY = -18; d.isJumping = true;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState]);

  // Main Loop
  useEffect(() => {
    if (gameState !== "playing") return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const gameLoop = () => {
      const data = gameDataRef.current;
      const { width, height } = canvasSize;
      const roadY = height * 0.85; // Road level matched to 30% height
      data.frame++;

      // Physics
      data.playerY += data.vY;
      data.vY += 0.8;
      if (data.playerY >= 0) { data.playerY = 0; data.vY = 0; data.isJumping = false; }
      if (data.shake > 0) data.shake *= 0.9;
      data.distance += data.speed;

      // Spawning
      if (data.frame % 90 === 0) {
        const r = Math.random();
        let type: "star" | "barrier" | "heart" = "star";
        if (r < 0.25) type = "barrier"; else if (r < 0.3) type = "heart";
        data.objects.push({ 
            id: Math.random(), 
            x: width + 100, 
            y: roadY - (type === "barrier" ? 40 : (Math.random() > 0.5 ? 60 : 160)), 
            type 
        });
      }

      data.objects.forEach(obj => {
        obj.x -= data.speed;
        const px = 150, py = roadY + data.playerY - 40;
        if (obj.x > px - 30 && obj.x < px + 90 && obj.y > py - 40 && obj.y < py + 80 && !obj.collected) {
            if (obj.type === "star") {
                data.score += 500; onScoreUpdate(data.score); obj.collected = true;
                for (let i=0; i<12; i++) data.particles.push({
                   x: obj.x, y: obj.y, vx: (Math.random()-0.5)*15, vy: (Math.random()-0.5)*15, life: 1, color: "#FFEB3B"
                });
            } else if (obj.type === "heart") {
                if (data.lives < 3) { data.lives++; onLivesUpdate?.(data.lives); }
                obj.collected = true;
            } else {
                data.lives--; onLivesUpdate?.(data.lives); data.shake = 25; obj.collected = true;
                if (data.lives <= 0) onGameOver(data.score);
            }
        }
      });
      data.objects = data.objects.filter(o => o.x > -150 && !o.collected);
      data.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.life -= 0.025; });
      data.particles = data.particles.filter(p => p.life > 0);

      // Drawing
      ctx.clearRect(0,0,width,height);
      ctx.save();
      if (data.shake > 1) ctx.translate((Math.random()-0.5)*data.shake, (Math.random()-0.5)*data.shake);

      // 1. Double Parallax Background
      if (images.bg_far) {
          const bgW = height * 3; const bgX = -(data.distance * 0.15) % bgW;
          ctx.drawImage(images.bg_far, bgX, 0, bgW, height);
          ctx.drawImage(images.bg_far, bgX + bgW, 0, bgW, height);
      }
      if (images.bg_main) {
          const bgW = width * 2.5; const bgX = -(data.distance * 1.0) % bgW;
          ctx.drawImage(images.bg_main, bgX, 0, bgW, height);
          ctx.drawImage(images.bg_main, bgX + bgW, 0, bgW, height);
      }

      if (images.sun) ctx.drawImage(images.sun, width * 0.8, 50, 90, 90);

      // 2. Objects
      data.objects.forEach(obj => {
          const img = obj.type === "heart" ? images.heart : (obj.type === "star" ? images.star : images.barrier);
          if (img) {
              if (obj.type === "barrier") {
                  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath();
                  ctx.ellipse(obj.x, roadY, 35, 10, 0, 0, Math.PI*2); ctx.fill();
                  ctx.drawImage(img, obj.x - 40, roadY - 60, 80, 70);
              } else {
                  ctx.drawImage(img, obj.x - 35, obj.y - 35, 70, 70);
              }
          }
      });

      // 3. Particles
      data.particles.forEach(p => {
          ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      // 4. Player (Green Branded Car - NO FLIP)
      if (images.car) {
          const carX = 100, carY = roadY + data.playerY - 80;
          const bounce = Math.sin(data.frame * 0.25) * 4;
          const stretch = 1 + Math.sin(data.frame * 0.15) * 0.05;
          ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath();
          ctx.ellipse(carX + 85, roadY, 75, 15, 0, 0, Math.PI*2); ctx.fill();
          const cw = 170 * (2 - stretch); const ch = 120 * stretch;
          ctx.drawImage(images.car, carX, carY + bounce, cw, ch);
      }
      ctx.restore();

      animFrameRef.current = requestAnimationFrame(gameLoop);
    };
    animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [gameState, images, canvasSize, onGameOver, onScoreUpdate, onLivesUpdate]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#81D4FA] overflow-hidden font-sans">
      <div className="relative w-full h-full bg-white shadow-2xl overflow-hidden">
        <canvas 
          ref={canvasRef} 
          width={canvasSize.width} 
          height={canvasSize.height} 
          className="block w-full h-full touch-none cursor-pointer"
          onPointerDown={(e) => {
            e.preventDefault();
            if (gameState === "playing") {
              const d = gameDataRef.current;
              if (!d.isJumping) {
                d.vY = -18; d.isJumping = true;
              }
            }
          }}
        />
        
        {(gameState === "title" || gameState === "gameover") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 backdrop-blur-xl z-50">
             <div className="bg-white/95 p-16 rounded-[4rem] shadow-2xl text-center border-[12px] border-orange-500 max-w-lg mx-4">
                <h1 className="text-6xl md:text-8xl font-black text-orange-600 mb-8 italic tracking-tighter uppercase drop-shadow-2xl">Noma Run</h1>
                <div className="flex flex-col gap-4">
                  <button onClick={() => {
                     gameDataRef.current = { ...gameDataRef.current, lives: 3, score: 0, objects: [], frame: 0 };
                     onLivesUpdate?.(3);
                     onStateChange?.("playing");
                  }}
                    className="px-12 py-6 bg-green-500 text-white rounded-full font-black text-3xl md:text-6xl shadow-2xl hover:scale-105 active:scale-95 transition-all border-b-[8px] border-green-700"
                  >JOUER !</button>
                  
                  {gameState === "gameover" && (
                    <button 
                      onClick={() => onExit ? onExit() : window.location.href = "/kids"}
                      className="px-8 py-4 bg-orange-100 text-orange-700 rounded-full font-bold text-xl hover:bg-orange-200 transition-all"
                    >
                      Retour au QG
                    </button>
                  )}
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
