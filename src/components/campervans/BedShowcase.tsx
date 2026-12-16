import React from "react";
import { motion } from "framer-motion";
import { Bed, ArrowUpCircle, Layout, Maximize2, Move } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface BedDetail {
  id?: string;
  label: string;
  type: "roof" | "dinette" | "fixed" | "overcab" | "bunk";
  dimensions: string;
}

interface BedShowcaseProps {
  beds: BedDetail[];
}

const getBedIcon = (type: BedDetail["type"]) => {
  switch (type) {
    case "roof": return <ArrowUpCircle className="w-5 h-5 text-indigo-600" />;
    case "dinette": return <Layout className="w-5 h-5 text-amber-600" />;
    case "fixed": return <Bed className="w-5 h-5 text-emerald-600" />;
    case "overcab": return <Maximize2 className="w-5 h-5 text-sky-600" />; // Better icon for "Capucine"
    case "bunk": return <div className="flex flex-col gap-0.5"><Bed className="w-3.5 h-3.5 text-rose-600" /><Bed className="w-3.5 h-3.5 text-rose-600" /></div>;
    default: return <Bed className="w-5 h-5 text-slate-500" />;
  }
};

const getBedLabel = (type: BedDetail["type"]) => {
  switch (type) {
    case "roof": return "Toit relevable";
    case "dinette": return "Salon convertible";
    case "fixed": return "Lit permanent";
    case "overcab": return "Capucine";
    case "bunk": return "Lits superposés";
    default: return "Couchage";
  }
};

export const BedShowcase: React.FC<BedShowcaseProps> = ({ beds }) => {
  if (!beds || beds.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Bed className="w-4 h-4 text-primary" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Configuration des couchages</h3>
      </div>
      
      <div className="relative group overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-6 md:p-10 flex flex-col items-center justify-center min-h-[350px] shadow-sm">
        {/* Architectural Background */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none flex items-center justify-center">
            <svg viewBox="0 0 800 400" className="w-[90%] h-auto stroke-slate-900 fill-none stroke-[1]" xmlns="http://www.w3.org/2000/svg">
                <rect x="100" y="50" width="600" height="300" rx="60" />
                <path d="M100 150h600M250 50v300M550 50v300M100 200h150M550 200h150" />
                <circle cx="175" cy="125" r="30" />
                <circle cx="175" cy="275" r="30" />
                <rect x="280" y="80" width="240" height="240" rx="20" strokeDasharray="10 5" />
            </svg>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full relative z-10">
          {beds.map((bed, index) => (
            <motion.div
              key={bed.id || index}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1, duration: 0.4 }}
            >
              <Card className="group/card relative overflow-hidden p-6 border-slate-100 shadow-md hover:shadow-2xl transition-all duration-500 bg-white/90 backdrop-blur-md hover:-translate-y-2 rounded-3xl">
                <div className="absolute -top-4 -right-4 p-8 opacity-[0.03] scale-[2.5] transform rotate-12 group-hover/card:opacity-[0.07] transition-all duration-700">
                  {getBedIcon(bed.type)}
                </div>
                
                <div className="flex flex-col gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover/card:bg-primary/5 group-hover/card:border-primary/20 transition-all duration-500">
                    {getBedIcon(bed.type)}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900 tracking-tight leading-none mb-1">
                        {bed.label}
                    </h4>
                    <p className="text-[10px] font-bold text-primary uppercase tracking-[0.15em] opacity-70">
                      {getBedLabel(bed.type)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full border border-slate-100">
                    <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs font-mono font-bold text-slate-700">{bed.dimensions}</span>
                  </div>
                  <Badge variant="outline" className="bg-primary/5 text-primary text-[9px] font-black py-0 h-5 border-primary/10 tracking-tighter">
                    NOMADLY PRO
                  </Badge>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
