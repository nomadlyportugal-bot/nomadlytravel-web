import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { KIDS_COLORS, ELEMENT_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";
import { RotateCcw, Check, ArrowLeft, Download } from "lucide-react";
import { motion } from "framer-motion";

interface ColoringCanvasProps {
  page: ColoringPage;
  onBack: () => void;
}

const ColoringCanvas = ({ page, onBack }: ColoringCanvasProps) => {
  const [selectedColor, setSelectedColor] = useState(KIDS_COLORS[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalDataRef = useRef<ImageData | null>(null);
  const [isReady, setIsReady] = useState(false);

  const elInfo = ELEMENT_COLORS[page.element];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      originalDataRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setIsReady(true);
    };
    img.src = page.image;
  }, [page.image]);

  const floodFill = useCallback((startX: number, startY: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 1;
    tempCanvas.height = 1;
    const tempCtx = tempCanvas.getContext("2d")!;
    tempCtx.fillStyle = fillColor;
    tempCtx.fillRect(0, 0, 1, 1);
    const fillData = tempCtx.getImageData(0, 0, 1, 1).data;
    const fillR = fillData[0], fillG = fillData[1], fillB = fillData[2];

    const startIdx = (startY * width + startX) * 4;
    const startR = data[startIdx];
    const startG = data[startIdx + 1];
    const startB = data[startIdx + 2];

    if (startR < 80 && startG < 80 && startB < 80) return;
    if (startR === fillR && startG === fillG && startB === fillB) return;

    const tolerance = 40;
    const matchColor = (idx: number) => {
      return Math.abs(data[idx] - startR) <= tolerance &&
             Math.abs(data[idx + 1] - startG) <= tolerance &&
             Math.abs(data[idx + 2] - startB) <= tolerance;
    };

    const stack: [number, number][] = [[startX, startY]];
    const visited = new Set<number>();

    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const idx = (y * width + x) * 4;
      const key = y * width + x;

      if (x < 0 || x >= width || y < 0 || y >= height) continue;
      if (visited.has(key)) continue;
      if (!matchColor(idx)) continue;

      visited.add(key);
      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = 255;

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }

    ctx.putImageData(imageData, 0, 0);
  }, []);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;

    if ("touches" in e) {
      e.preventDefault();
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = Math.floor((clientX - rect.left) * scaleX);
    const y = Math.floor((clientY - rect.top) * scaleY);

    floodFill(x, y, selectedColor);
  }, [selectedColor, floodFill]);

  const handleReset = () => {
    const canvas = canvasRef.current;
    if (!canvas || !originalDataRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.putImageData(originalDataRef.current, 0, 0);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `coloriage-${page.title}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header with wooden banner */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-5"
      >
        <div className="flex items-center justify-between mb-3">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-sm text-sky-700 hover:text-sky-900 hover:bg-sky-100/50 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Retour
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="rounded-xl border-sky-200 text-sky-700 hover:bg-sky-50"
            >
              <Download className="w-4 h-4 mr-1" />
              Sauver
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="rounded-xl border-amber-200 text-amber-700 hover:bg-amber-50"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Effacer
            </Button>
          </div>
        </div>

        {/* Wooden title banner */}
        <div
          className="inline-block px-8 py-3 rounded-xl shadow-lg relative"
          style={{
            background: "linear-gradient(135deg, #A0722A, #C4943D, #A0722A)",
            border: "3px solid #7A5518",
          }}
        >
          <div className="absolute inset-0 rounded-xl overflow-hidden opacity-20">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-px bg-black/30" style={{ marginTop: `${5 + i * 9}px` }} />
            ))}
          </div>
          <span className="absolute -top-2 -left-3 text-xl rotate-[-30deg]">🌿</span>
          <span className="absolute -top-2 -right-3 text-xl rotate-[30deg]">🍃</span>
          <h2 className="text-lg sm:text-xl font-extrabold text-white drop-shadow-md relative z-10 flex items-center gap-2">
            <span className="text-2xl">{page.emoji}</span>
            {page.title}
          </h2>
        </div>

        {/* Element badge */}
        <div className="mt-2">
          <span
            className="inline-block text-xs px-3 py-1 rounded-full font-bold"
            style={{ background: elInfo.bg, color: elInfo.text }}
          >
            {elInfo.emoji} {elInfo.name}
          </span>
        </div>
      </motion.div>

      {/* Canvas */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl shadow-xl p-2 sm:p-3 mb-4 relative overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.9)",
          border: "3px solid hsl(40, 80%, 85%)",
          backdropFilter: "blur(10px)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-auto rounded-xl cursor-crosshair touch-none"
          style={{ maxHeight: "55vh", imageRendering: "auto" }}
          onClick={handleCanvasClick}
          onTouchStart={handleCanvasClick}
        />
        {!isReady && (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="text-3xl mr-3"
            >
              🎨
            </motion.div>
            Chargement du coloriage...
          </div>
        )}
      </motion.div>

      {/* Color Palette */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl shadow-lg p-4 relative overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.85)",
          border: "2px solid rgba(255,255,255,0.6)",
          backdropFilter: "blur(10px)",
        }}
      >
        <p className="text-sm font-bold text-gray-500 mb-3 text-center">
          🎨 Choisis ta couleur et clique sur une zone blanche !
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {KIDS_COLORS.map((color) => (
            <motion.button
              key={color}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-150"
              style={{
                backgroundColor: color,
                border: selectedColor === color ? "3px solid #333" : "2px solid rgba(0,0,0,0.1)",
                boxShadow: selectedColor === color
                  ? "0 0 0 3px rgba(255,255,255,0.8), 0 4px 12px rgba(0,0,0,0.2)"
                  : "0 2px 6px rgba(0,0,0,0.1)",
              }}
              onClick={() => setSelectedColor(color)}
              aria-label={`Couleur ${color}`}
            >
              {selectedColor === color && (
                <Check className="w-4 h-4" style={{ color: isLightColor(color) ? "#333" : "#fff" }} />
              )}
            </motion.button>
          ))}
        </div>

        {/* Current color indicator */}
        <div className="flex items-center justify-center gap-2 mt-3">
          <span className="text-xs text-gray-400 font-medium">Couleur active :</span>
          <div
            className="w-6 h-6 rounded-full border-2 border-gray-300 shadow-sm"
            style={{ backgroundColor: selectedColor }}
          />
        </div>
      </motion.div>
    </div>
  );
};

function isLightColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 0.299 + g * 0.587 + b * 0.114) > 186;
}

export default ColoringCanvas;
