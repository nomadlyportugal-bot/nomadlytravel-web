import React, { useState } from "react";
import { cn } from "@/lib/utils";
import { Camera, Check, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DamageSelectorProps {
  onSelectDamage: (damage: { part: string; type: string; note: string }) => void;
}

export default function DamageSelector({ onSelectDamage }: DamageSelectorProps) {
  // Liste des zones de la voiture et leurs coordonnées/dimensions SVG
  const VEHICLE_PARTS = [
    { id: "capot", name: "Capot Avant", path: "M 60,30 L 140,30 L 140,80 L 60,80 Z", color: "fill-sky-500/10 hover:fill-sky-500/30" },
    { id: "parebrise", name: "Pare-brise", path: "M 60,90 L 140,90 L 130,130 L 70,130 Z", color: "fill-teal-500/10 hover:fill-teal-500/30" },
    { id: "toit", name: "Toit", path: "M 70,140 L 130,140 L 130,220 L 70,220 Z", color: "fill-slate-500/10 hover:fill-slate-500/30" },
    { id: "coffre", name: "Coffre / Hayon", path: "M 60,230 L 140,230 L 140,270 L 60,270 Z", color: "fill-sky-500/10 hover:fill-sky-500/30" },
    
    // Côté Gauche
    { id: "aile_av_g", name: "Aile Avant Gauche", path: "M 20,40 L 50,40 L 50,90 L 20,90 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "porte_av_g", name: "Porte Avant Gauche", path: "M 20,100 L 50,100 L 50,160 L 20,160 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "porte_ar_g", name: "Porte Arrière Gauche", path: "M 20,170 L 50,170 L 50,220 L 20,220 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "aile_ar_g", name: "Aile Arrière Gauche", path: "M 20,230 L 50,230 L 50,260 L 20,260 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },

    // Côté Droit
    { id: "aile_av_d", name: "Aile Avant Droite", path: "M 150,40 L 180,40 L 180,90 L 150,90 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "porte_av_d", name: "Porte Avant Droite", path: "M 150,100 L 180,100 L 180,160 L 150,160 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "porte_ar_d", name: "Porte Arrière Droite", path: "M 150,170 L 180,170 L 180,220 L 150,220 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" },
    { id: "aile_ar_d", name: "Aile Arrière Droite", path: "M 150,230 L 180,230 L 180,260 L 150,260 Z", color: "fill-amber-500/10 hover:fill-amber-500/30" }
  ];

  const [selectedPart, setSelectedPart] = useState<typeof VEHICLE_PARTS[0] | null>(null);
  const [defectType, setDefectType] = useState<string>("Rayure");
  const [note, setNote] = useState<string>("");
  const [markedDamages, setMarkedDamages] = useState<Record<string, { type: string; note: string }>>({});

  const handleSelectPart = (part: typeof VEHICLE_PARTS[0]) => {
    setSelectedPart(part);
    // Charger le défaut s'il existe déjà
    if (markedDamages[part.id]) {
      setDefectType(markedDamages[part.id].type);
      setNote(markedDamages[part.id].note);
    } else {
      setDefectType("Rayure");
      setNote("");
    }
  };

  const handleSaveDefect = () => {
    if (!selectedPart) return;

    const newDamages = { ...markedDamages };
    newDamages[selectedPart.id] = { type: defectType, note };
    setMarkedDamages(newDamages);

    // Envoyer au wizard principal
    onSelectDamage({
      part: selectedPart.name,
      type: defectType,
      note
    });

    setSelectedPart(null);
  };

  return (
    <div className="flex flex-col items-center justify-center p-2">
      
      {/* SCHEMA VEHICULE SVG */}
      <div className="relative bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex justify-center w-full max-w-[280px] mx-auto aspect-[1/1.35]">
        <svg 
          viewBox="0 0 200 300" 
          className="w-full h-full text-slate-700"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Silouhette de fond de la voiture */}
          <rect x="50" y="20" width="100" height="260" rx="30" className="fill-slate-950 stroke-slate-800 stroke-[1.5]" />
          
          {/* Roues */}
          <rect x="12" y="50" width="16" height="36" rx="4" className="fill-slate-800" />
          <rect x="172" y="50" width="16" height="36" rx="4" className="fill-slate-800" />
          <rect x="12" y="210" width="16" height="36" rx="4" className="fill-slate-800" />
          <rect x="172" y="210" width="16" height="36" rx="4" className="fill-slate-800" />

          {/* Rétroviseurs */}
          <path d="M 46,92 L 32,96 L 32,104 L 46,102 Z" className="fill-slate-800" />
          <path d="M 154,92 L 168,96 L 168,104 L 154,102 Z" className="fill-slate-800" />

          {/* Tracés interactifs */}
          {VEHICLE_PARTS.map(part => {
            const hasDamage = !!markedDamages[part.id];
            const isEditing = selectedPart?.id === part.id;

            return (
              <path
                key={part.id}
                d={part.path}
                onClick={() => handleSelectPart(part)}
                className={cn(
                  "cursor-pointer stroke-[1] stroke-slate-800/80 transition-all duration-200 outline-none",
                  part.color,
                  hasDamage && "fill-red-500/30 stroke-red-500/80 hover:fill-red-500/40",
                  isEditing && "fill-sky-500/40 stroke-sky-400 stroke-[1.5]"
                )}
              />
            );
          })}

          {/* Points indicateurs de dégâts réels */}
          {Object.entries(markedDamages).map(([id, dmg]) => {
            const part = VEHICLE_PARTS.find(p => p.id === id);
            if (!part) return null;
            // Estimer le centre du tracé pour y poser le point
            let cx = 100, cy = 150;
            if (id === 'capot') { cx = 100; cy = 55; }
            else if (id === 'parebrise') { cx = 100; cy = 110; }
            else if (id === 'toit') { cx = 100; cy = 180; }
            else if (id === 'coffre') { cx = 100; cy = 250; }
            else if (id.includes('_g')) {
              cx = 35;
              if (id.includes('av')) cy = 65;
              else if (id.includes('porte_av')) cy = 130;
              else if (id.includes('porte_ar')) cy = 195;
              else cy = 245;
            } else if (id.includes('_d')) {
              cx = 165;
              if (id.includes('av')) cy = 65;
              else if (id.includes('porte_av')) cy = 130;
              else if (id.includes('porte_ar')) cy = 195;
              else cy = 245;
            }

            return (
              <g key={id} className="pointer-events-none">
                <circle cx={cx} cy={cy} r="6" className="fill-red-500 animate-pulse" />
                <circle cx={cx} cy={cy} r="3" className="fill-white" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* BOÎTE DE DIALOGUE DE SAISIE DE DÉGÂT */}
      {selectedPart && (
        <div className="w-full bg-slate-950 border border-slate-900 rounded-2xl p-4 mt-3 text-left shadow-2xl relative animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-sky-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Défaut sur : {selectedPart.name}
            </h4>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">Type de défaut</label>
              <div className="grid grid-cols-4 gap-1">
                {["Rayure", "Impact", "Choc", "Fissure"].map(type => (
                  <button
                    key={type}
                    onClick={() => setDefectType(type)}
                    className={cn(
                      "py-1 rounded-lg text-[10px] font-bold border transition-colors",
                      defectType === type ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' : 'bg-slate-900 border-slate-800 text-slate-500'
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">Note complémentaire</label>
              <Input 
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="ex: Rayure de 5 cm superficielle..."
                className="bg-slate-900 border-slate-800 text-[11px] h-8 rounded-lg text-white"
              />
            </div>

            <div className="flex gap-2 pt-1.5">
              <Button 
                onClick={() => setSelectedPart(null)}
                size="sm"
                variant="ghost"
                className="flex-1 text-slate-400 hover:text-white text-[11px]"
              >
                Annuler
              </Button>
              <Button 
                onClick={handleSaveDefect}
                size="sm"
                className="flex-1 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold rounded-lg border-0 shadow-md"
              >
                Enregistrer
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Résumé des dégâts relevés */}
      {Object.keys(markedDamages).length > 0 && !selectedPart && (
        <div className="w-full text-left mt-3 bg-slate-900/30 p-3 rounded-xl border border-slate-900">
          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">Défauts carrosserie ({Object.keys(markedDamages).length})</span>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(markedDamages).map(([id, dmg]) => {
              const part = VEHICLE_PARTS.find(p => p.id === id);
              return (
                <span key={id} className="inline-flex items-center gap-1 bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] px-2 py-0.5 rounded-full font-semibold">
                  {part?.name} : {dmg.type}
                </span>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
