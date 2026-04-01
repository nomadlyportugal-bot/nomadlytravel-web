import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── TYPES ───
interface GameObject {
  id: number;
  x: number;
  y: number;
  type: string;
  itemType?: number; // 0, 1, 2
  collected: boolean;
}

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; color: string;
}

export type GameState = "title" | "playing" | "gameover";

const ASSETS = {
  child: "/game/sprites/topdown/child.png",
  bottle: "/game/sprites/topdown/bottle_v2.png",
  can: "/game/sprites/topdown/can_v2.png",
  greenBin: "/game/sprites/topdown/green_bin_v2.png",
  yellowBin: "/game/sprites/topdown/yellow_bin_v2.png",
  bg: "/game/sprites/topdown/beach_bg.png",
};

// ─── SOUND ENGINE (Web Audio API) ───
const playSound = (type: 'pop' | 'tada' | 'error') => {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  const now = ctx.currentTime;

  if (type === 'pop') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === 'tada') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
    osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc.start(now);
    osc.stop(now + 0.5);
  } else if (type === 'error') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.2);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
  }
};

export default function EcoNomaEngine({ gameState, onGameOver, onScoreUpdate, onStateChange, onExit }: any) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef(0);
  const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
  const [images, setImages] = useState<Record<string, any>>({});
  const [trashCount, setTrashCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [won, setWon] = useState(false);
  const [popups, setPopups] = useState<any[]>([]);
  const [combo, setCombo] = useState(0);
  const [cleanProgress, setCleanProgress] = useState(0);

  const gameDataRef = useRef({
    px: 400, py: 300, 
    keys: {} as Record<string, boolean>,
    objects: [] as GameObject[],
    particles: [] as Particle[],
    stack: [] as { type: number, x: number, y: number, scale: number, angle: number }[],
    floatingTexts: [] as { x: number, y: number, text: string, life: number, color: string }[],
    animals: [] as { x: number, y: number, type: string, frame: number, scale: number }[],
    score: 0, 
    trashCollected: 0,
    totalTrash: 15,
    combo: 0, lastPickTime: 0,
    speed: 5, frame: 0, 
  });

  const initGame = (w: number, h: number) => {
      const data = gameDataRef.current;
      data.trashCollected = 0;
      data.totalTrash = 15;
      data.px = w / 2;
      data.py = h / 2;
      data.particles = [];
      data.stack = [];
      data.floatingTexts = [];
      data.animals = [];
      data.score = 0;
      data.combo = 0;
      data.lastPickTime = 0;
      setIsDone(false); setWon(false); setTrashCount(0); setCleanProgress(0); setCombo(0);
      
      // Fixed set of trash (more for impact)
      data.objects = Array.from({ length: 15 }, (_, i) => ({
          id: i,
          x: w * 0.15 + Math.random() * (w * 0.7),
          y: (h * 0.35) + Math.random() * (h * 0.5),
          type: "trash",
          itemType: Math.floor(Math.random() * 2), // 0: Bottle (Yellow), 1: Can (Green)
          collected: false
      }));

      // Bins
      data.objects.push({ id: 1000, x: w * 0.25, y: h * 0.22, type: "obstacle", itemType: 1, collected: false }); // Green Bin for Can
      data.objects.push({ id: 1001, x: w * 0.75, y: h * 0.22, type: "obstacle", itemType: 0, collected: false }); // Yellow Bin for Bottle
  };

  // Asset Loader
  useEffect(() => {
    const loaded: Record<string, any> = {};
    const entries = Object.entries(ASSETS);
    let count = 0;
    const process = (img: HTMLImageElement, key: string) => {
      if (key === "bg") return img;
      const off = document.createElement("canvas");
      off.width = img.width; off.height = img.height;
      const oCtx = off.getContext("2d");
      if (!oCtx) return img;
      oCtx.drawImage(img, 0, 0);
      const imgData = oCtx.getImageData(0, 0, img.width, img.height);
      const d = imgData.data;
      // Precision chroma keying for AI generated images
      for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i+1], b = d[i+2];
          if (r > 230 && g > 230 && b > 230) d[i+3] = 0;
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
    updateSize(); window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Controls
  useEffect(() => {
    const handleDown = (e: KeyboardEvent) => { gameDataRef.current.keys[e.key.toLowerCase()] = true; };
    const handleUp = (e: KeyboardEvent) => { gameDataRef.current.keys[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", handleDown);
    window.addEventListener("keyup", handleUp);
    return () => { window.removeEventListener("keydown", handleDown); window.removeEventListener("keyup", handleUp); };
  }, []);

  // Main Loop
  useEffect(() => {
    if (gameState !== "playing" || !canvasSize.width || Object.keys(images).length < 6) return;
    initGame(canvasSize.width, canvasSize.height);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const gameLoop = () => {
      if (!ctx) return;
      const data = gameDataRef.current;
      const { width, height } = canvasSize;
      data.frame++;

      // 1. Movement
      let dx = 0, dy = 0;
      if (data.keys["w"] || data.keys["arrowup"]) dy -= 1;
      if (data.keys["s"] || data.keys["arrowdown"]) dy += 1;
      if (data.keys["a"] || data.keys["arrowleft"]) dx -= 1;
      if (data.keys["d"] || data.keys["arrowright"]) dx += 1;

      if (dx !== 0 || dy !== 0) {
        const angle = Math.atan2(dy, dx);
        data.px += Math.cos(angle) * data.speed;
        data.py += Math.sin(angle) * data.speed;
      }
      data.px = Math.max(50, Math.min(width - 50, data.px));
      data.py = Math.max(height * 0.25, Math.min(height - 50, data.py));

      // 2. Logic: collectTrash()
      const collectTrash = (obj: GameObject) => {
          obj.collected = true;
          // POP effect in stack
          data.stack.push({ type: obj.itemType!, x: obj.x, y: obj.y, scale: 1.5, angle: Math.random() * Math.PI });
          
          // Particles
          const colors = ["#FFF", "#FFD700", "#FFF9C4", "#4FC3F7"];
          for (let i=0; i<15; i++) data.particles.push({
              x: obj.x, y: obj.y, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, life: 1, color: colors[Math.floor(Math.random()*colors.length)]
          });

          data.floatingTexts.push({ x: obj.x, y: obj.y - 40, text: "POP!", color: "#4CAF50", life: 1 });
          playSound('pop');
      };

      const deliverTrash = (bin: GameObject) => {
          const idx = data.stack.findIndex(t => t.type === bin.itemType);
          if (idx !== -1) {
              const item = data.stack.splice(idx, 1)[0];
              data.trashCollected++;
              setTrashCount(data.trashCollected);
              setCleanProgress(Math.floor((data.trashCollected / data.totalTrash) * 100));
              
              // Combo logic
              const now = Date.now();
              if (now - data.lastPickTime < 2500) data.combo++;
              else data.combo = 1;
              data.lastPickTime = now;
              setCombo(data.combo);

              const points = 100 * data.combo;
              data.score += points;
              onScoreUpdate(data.score);

              // Floating feedbacks
              data.floatingTexts.push({ x: bin.x, y: bin.y - 60, text: `+${points}`, color: "#FFD700", life: 1.2 });
              if (data.combo > 1) {
                  data.floatingTexts.push({ x: bin.x, y: bin.y - 90, text: `COMBO x${data.combo}!`, color: "#FF5722", life: 1.5 });
              }
              playSound('tada');

              // Satisfying particles (confetti + stars)
              const binColor = bin.itemType === 0 ? "#FFD54F" : "#4CAF50";
              for (let i=0; i<50; i++) data.particles.push({
                  x: bin.x, y: bin.y, 
                  vx: (Math.random()-0.5)*20, 
                  vy: (Math.random()-1.8)*20, 
                  life: 1 + Math.random(), 
                  color: ["#FFD700", "#FFF", binColor, "#64FFDA"][Math.floor(Math.random()*4)]
              });

              // Return Animals!
              if (data.trashCollected % 3 === 0) {
                  const animalTypes = ["🐢", "🦀", "🐬", "🕊️"];
                  data.animals.push({
                      type: animalTypes[Math.floor(Math.random()*animalTypes.length)],
                      x: 50 + Math.random() * (width - 100),
                      y: (height * 0.4) + Math.random() * (height * 0.4),
                      frame: 0, scale: 0
                  });
              }

              if (data.trashCollected >= data.totalTrash) setWon(true);
          }
      };

      data.objects.forEach(obj => {
          if (obj.collected) return;
          const dist = Math.sqrt((obj.x - data.px)**2 + (obj.y - data.py)**2);
          if (dist < 45) {
              if (obj.type === "trash") collectTrash(obj);
              else if (obj.type === "obstacle") deliverTrash(obj);
          }
      });

      // Stack following logic with lerp and POP scale down
      data.stack.forEach((item, i) => {
          const targetX = data.px;
          const targetY = data.py - 50 - (i * 25);
          item.x += (targetX - item.x) * 0.15;
          item.y += (targetY - item.y) * 0.15;
          if (item.scale > 1) item.scale -= 0.05;
          item.angle += 0.02;
      });

      // Animals logic
      data.animals.forEach(a => {
          if (a.scale < 1) a.scale += 0.02;
          a.frame += 0.05;
          a.x += Math.sin(a.frame) * 0.5;
          a.y += Math.cos(a.frame) * 0.3;
      });

      data.floatingTexts.forEach(t => { t.y -= 1; t.life -= 0.02; });
      data.floatingTexts = data.floatingTexts.filter(t => t.life > 0);
      data.particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life -= 0.02; });
      data.particles = data.particles.filter(p => p.life > 0);

      // 4. Drawing
      ctx.clearRect(0,0,width,height);
      
      // World Transformation (Dramatic)
      const cleanFactor = data.trashCollected / data.totalTrash;
      ctx.filter = `brightness(${1 + cleanFactor * 0.3}) saturate(${1 + cleanFactor * 0.5}) contrast(${1 + cleanFactor * 0.2})`;

      if (images.bg) {
          const bgW = images.bg.width, bgH = images.bg.height;
          for(let x=0; x<width; x+=bgW) for(let y=0; y<height; y+=bgH) ctx.drawImage(images.bg, x, y, bgW, bgH);
      } else { ctx.fillStyle = "#FFE082"; ctx.fillRect(0,0,width,height); }

      // Animals
      data.animals.forEach(a => {
          ctx.font = `${30 * a.scale}px sans-serif`; ctx.textAlign = "center";
          ctx.fillText(a.type, a.x, a.y);
      });

      // Bins (Using individual HD assets)
      data.objects.filter(o => o.type === "obstacle").forEach(obj => {
          const img = obj.itemType === 0 ? images.yellowBin : images.greenBin;
          if (!img) return;
          const size = 110 + Math.sin(data.frame*0.1)*5;
          ctx.drawImage(img, obj.x - size/2, obj.y - size/2, size, size);
          
          ctx.fillStyle = "white"; ctx.font = "bold 14px sans-serif"; ctx.textAlign = "center";
          ctx.shadowBlur = 4; ctx.shadowColor = "rgba(0,0,0,0.5)";
          ctx.fillText(obj.itemType === 0 ? "PLASTIQUE" : "MÉTAL", obj.x, obj.y + size/2 + 20);
          ctx.shadowBlur = 0;
      });

      // Trash on ground (Using individual HD assets)
      data.objects.filter(o => o.type === "trash" && !o.collected).forEach(obj => {
          const img = obj.itemType === 0 ? images.bottle : images.can;
          if (!img) return;
          ctx.drawImage(img, obj.x - 25, obj.y - 25, 50, 50);
      });

      ctx.filter = "none";

      // Stack
      data.stack.forEach((item, i) => {
          const img = item.type === 0 ? images.bottle : images.can;
          if (!img) return;
          const size = 45 * item.scale;
          ctx.save();
          ctx.translate(item.x, item.y);
          ctx.rotate(item.angle);
          ctx.drawImage(img, -size/2, -size/2, size, size);
          ctx.restore();
      });

      // Character
      if (images.child) {
          const charSize = 90;
          ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.beginPath(); ctx.ellipse(data.px, data.py + 35, 30, 12, 0, 0, Math.PI*2); ctx.fill();
          ctx.drawImage(images.child, data.px - charSize/2, data.py - charSize/2 + Math.sin(data.frame*0.2)*4, charSize, charSize);
      }

      // Particles & Floating Texts
      data.particles.forEach(p => {
          ctx.globalAlpha = p.life; ctx.fillStyle = p.color;
          ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2); ctx.fill();
      });
      ctx.globalAlpha = 1;

      data.floatingTexts.forEach(t => {
          ctx.globalAlpha = t.life; ctx.fillStyle = t.color; ctx.font = "black 20px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(t.text, t.x, t.y);
      });
      ctx.globalAlpha = 1;

      if (!won) animFrameRef.current = requestAnimationFrame(gameLoop);
      else onGameOver(data.score);
    };
    animFrameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [gameState, images, canvasSize]);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-[#81D4FA] overflow-hidden font-sans select-none">
      <div className="relative w-full h-full bg-white shadow-2xl overflow-hidden">
        <canvas ref={canvasRef} width={canvasSize.width} height={canvasSize.height} className="block w-full h-full touch-none" />
        
        {/* Progress Bar (Mission Focus) */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-80 z-20">
           <div className="flex justify-between items-end mb-1 px-2">
              <span className="text-xs font-black text-[#2E7D32] uppercase tracking-tighter bg-white/80 px-2 rounded">Plage Propre</span>
              <span className="text-lg font-black text-[#2E7D32]">{cleanProgress}%</span>
           </div>
           <div className="h-4 bg-white/50 backdrop-blur-md rounded-full border-2 border-white overflow-hidden shadow-inner">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${cleanProgress}%` }}
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full shadow-[0_0_10px_rgba(76,175,80,0.5)]"
              />
           </div>
        </div>

        {/* Combo HUD */}
        <AnimatePresence>
          {combo > 1 && (
            <motion.div 
              initial={{ scale: 0, x: -100 }}
              animate={{ scale: 1, x: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute top-20 right-8 bg-orange-500 text-white p-4 rounded-3xl border-4 border-white shadow-xl rotate-12 z-20"
            >
              <div className="text-xs font-bold uppercase tracking-widest text-orange-100">Combo !</div>
              <div className="text-4xl font-black italic">x{combo}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Win Message */}
        {won && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#4CAF50]/60 backdrop-blur-sm z-[150] p-6">
                <motion.div 
                   initial={{ scale: 0, rotate: -20 }}
                   animate={{ scale: 1, rotate: 0 }}
                   className="bg-white p-12 rounded-[4rem] shadow-2xl text-center border-8 border-white max-w-sm pointer-events-auto"
                >
                    <span className="text-9xl block mb-6">🏆</span>
                    <h2 className="text-5xl font-black text-[#2E7D32] uppercase tracking-tighter leading-none mb-4">INCROYABLE !</h2>
                    <p className="text-xl text-gray-600 font-bold mb-8">La plage est magnifique grâce à toi ! 🐢🦀🐚</p>
                    <button 
                      onClick={() => {
                        console.log("Exiting game...");
                        if (onExit) onExit();
                        else window.location.href = "/kids";
                      }} 
                      className="w-full py-5 bg-[#4CAF50] text-white rounded-3xl font-black text-2xl shadow-xl hover:scale-105 active:scale-95 transition-all border-b-8 border-[#388E3C]"
                    >
                       MISSION ACCOMPLIE !
                    </button>
                </motion.div>
            </div>
        )}

        {/* Virtual D-Pad for Mobile */}
        {gameState === "playing" && (
          <div className="absolute bottom-6 left-6 flex flex-col items-center gap-1 md:hidden select-none touch-none z-30 opacity-80">
             <button 
               onPointerDown={(e) => { e.preventDefault(); gameDataRef.current.keys["w"] = true; }} 
               onPointerUp={(e) => { e.preventDefault(); gameDataRef.current.keys["w"] = false; }}
               onPointerLeave={() => gameDataRef.current.keys["w"] = false}
               className="w-12 h-12 bg-white/70 backdrop-blur-md rounded-full shadow-xl border-2 border-white/80 flex items-center justify-center text-xl active:scale-90 transition-transform"
             >⬆️</button>
             <div className="flex gap-8 w-full justify-between items-center">
                <button 
                  onPointerDown={(e) => { e.preventDefault(); gameDataRef.current.keys["a"] = true; }} 
                  onPointerUp={(e) => { e.preventDefault(); gameDataRef.current.keys["a"] = false; }}
                  onPointerLeave={() => gameDataRef.current.keys["a"] = false}
                  className="w-12 h-12 bg-white/70 backdrop-blur-md rounded-full shadow-xl border-2 border-white/80 flex items-center justify-center text-xl active:scale-90 transition-transform"
                >⬅️</button>
                <button 
                  onPointerDown={(e) => { e.preventDefault(); gameDataRef.current.keys["d"] = true; }} 
                  onPointerUp={(e) => { e.preventDefault(); gameDataRef.current.keys["d"] = false; }}
                  onPointerLeave={() => gameDataRef.current.keys["d"] = false}
                  className="w-12 h-12 bg-white/70 backdrop-blur-md rounded-full shadow-xl border-2 border-white/80 flex items-center justify-center text-xl active:scale-90 transition-transform"
                >➡️</button>
             </div>
             <button 
               onPointerDown={(e) => { e.preventDefault(); gameDataRef.current.keys["s"] = true; }} 
               onPointerUp={(e) => { e.preventDefault(); gameDataRef.current.keys["s"] = false; }}
               onPointerLeave={() => gameDataRef.current.keys["s"] = false}
               className="w-12 h-12 bg-white/70 backdrop-blur-md rounded-full shadow-xl border-2 border-white/80 flex items-center justify-center text-xl active:scale-90 transition-transform"
             >⬇️</button>
          </div>
        )}

        {(gameState === "title" || gameState === "gameover") && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-md z-40">
             <div className="bg-white p-12 rounded-[3rem] shadow-2xl text-center border-8 border-[#4CAF50] max-w-md">
                <h1 className="text-6xl font-black text-[#2E7D32] mb-6 tracking-tight uppercase">Eco Noma</h1>
                <p className="text-gray-600 mb-8 font-bold text-xl leading-snug">Nettoie la plage et trie les déchets ! <br/><span className="text-sm">Bouteille → Plastique | Canette → Métal</span></p>
                <button onClick={() => onStateChange?.("playing")}
                  className="px-16 py-8 bg-[#4CAF50] text-white rounded-2xl font-black text-4xl shadow-xl hover:scale-105 active:scale-95 transition-all border-b-8 border-[#1B5E20]"
                >JOUER !</button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
