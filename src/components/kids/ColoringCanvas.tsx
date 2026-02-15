import { useState, useRef, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { KIDS_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";
import { RotateCcw, Check } from "lucide-react";

interface ColoringCanvasProps {
  page: ColoringPage;
  onBack: () => void;
}

const ColoringCanvas = ({ page, onBack }: ColoringCanvasProps) => {
  const [selectedColor, setSelectedColor] = useState(KIDS_COLORS[0]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const originalDataRef = useRef<ImageData | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Load the image onto the canvas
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

  // Flood fill algorithm
  const floodFill = useCallback((startX: number, startY: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const width = canvas.width;
    const height = canvas.height;

    // Parse fill color
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = 1;
    tempCanvas.height = 1;
    const tempCtx = tempCanvas.getContext("2d")!;
    tempCtx.fillStyle = fillColor;
    tempCtx.fillRect(0, 0, 1, 1);
    const fillData = tempCtx.getImageData(0, 0, 1, 1).data;
    const fillR = fillData[0], fillG = fillData[1], fillB = fillData[2];

    // Get the color at the starting point
    const startIdx = (startY * width + startX) * 4;
    const startR = data[startIdx];
    const startG = data[startIdx + 1];
    const startB = data[startIdx + 2];

    // Don't fill if clicking on a dark line (outlines)
    if (startR < 80 && startG < 80 && startB < 80) return;

    // Don't fill if same color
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

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" onClick={onBack} className="text-sm">
          ← Retour
        </Button>
        <h2 className="text-xl font-bold flex items-center gap-2">
          <span className="text-2xl">{page.emoji}</span>
          {page.title}
        </h2>
        <Button variant="outline" size="sm" onClick={handleReset}>
          <RotateCcw className="w-4 h-4 mr-1" />
          Effacer
        </Button>
      </div>

      {/* Canvas */}
      <div className="bg-white rounded-2xl shadow-lg p-2 sm:p-4 mb-4 border-4"
        style={{ borderColor: "hsl(40, 80%, 85%)" }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-auto rounded-xl cursor-crosshair touch-none"
          style={{ maxHeight: "60vh", imageRendering: "auto" }}
          onClick={handleCanvasClick}
          onTouchStart={handleCanvasClick}
        />
        {!isReady && (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            Chargement du coloriage...
          </div>
        )}
      </div>

      {/* Color Palette */}
      <div className="bg-white rounded-2xl shadow-md p-4 border-2"
        style={{ borderColor: "hsl(40, 80%, 88%)" }}
      >
        <p className="text-sm font-medium text-muted-foreground mb-3 text-center">
          🎨 Choisis ta couleur et clique sur une zone blanche !
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {KIDS_COLORS.map((color) => (
            <button
              key={color}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 transition-transform duration-150 flex items-center justify-center"
              style={{
                backgroundColor: color,
                borderColor: selectedColor === color ? "#333" : "#ddd",
                transform: selectedColor === color ? "scale(1.2)" : "scale(1)",
                boxShadow: selectedColor === color ? "0 2px 8px rgba(0,0,0,0.2)" : "none",
              }}
              onClick={() => setSelectedColor(color)}
              aria-label={`Couleur ${color}`}
            >
              {selectedColor === color && (
                <Check className="w-4 h-4" style={{ color: isLightColor(color) ? "#333" : "#fff" }} />
              )}
            </button>
          ))}
        </div>
      </div>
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
