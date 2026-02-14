import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { KIDS_COLORS, type ColoringPage } from "@/lib/coloring-pages-data";
import { RotateCcw, Check } from "lucide-react";

interface ColoringCanvasProps {
  page: ColoringPage;
  onBack: () => void;
}

const ColoringCanvas = ({ page, onBack }: ColoringCanvasProps) => {
  const [selectedColor, setSelectedColor] = useState(KIDS_COLORS[0]);
  const [filledRegions, setFilledRegions] = useState<Record<string, string>>({});

  const handleRegionClick = useCallback((regionId: string) => {
    setFilledRegions(prev => ({
      ...prev,
      [regionId]: selectedColor,
    }));
  }, [selectedColor]);

  const handleReset = () => setFilledRegions({});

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

      {/* SVG Canvas */}
      <div className="bg-white rounded-2xl shadow-lg p-4 mb-4 border-4"
        style={{ borderColor: "hsl(40, 80%, 85%)" }}
      >
        <svg
          viewBox={page.viewBox}
          className="w-full h-auto"
          style={{ maxHeight: "60vh" }}
        >
          {page.regions.map((region) => (
            <path
              key={region.id}
              d={region.d}
              fill={filledRegions[region.id] || region.defaultFill || "#FFFFFF"}
              stroke="#333333"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="cursor-pointer transition-colors duration-150 hover:opacity-80"
              onClick={() => handleRegionClick(region.id)}
            >
              <title>{region.label}</title>
            </path>
          ))}
        </svg>
      </div>

      {/* Color Palette */}
      <div className="bg-white rounded-2xl shadow-md p-4 border-2"
        style={{ borderColor: "hsl(40, 80%, 88%)" }}
      >
        <p className="text-sm font-medium text-muted-foreground mb-3 text-center">
          🎨 Choisis ta couleur et clique sur une zone !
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
