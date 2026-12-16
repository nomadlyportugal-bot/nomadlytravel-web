import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Compass, Users, Sparkles } from "lucide-react";
import { useInView } from "react-intersection-observer";

const AdventureConfigurator = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [companions, setCompanions] = useState("");
  const [style, setStyle] = useState("");

  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true,
  });

  const destinations = [
    { value: "portugal", label: "Portugal", flag: "🇵🇹", filter: "Portugal" },
    { value: "espagne", label: "Espagne", flag: "🇪🇸", filter: "Espagne" },
    { value: "france", label: "France", flag: "🇫🇷", filter: "France" },
    { value: "italie", label: "Italie", flag: "🇮🇹", filter: "Italie" },
  ];

  const companionOptions = [
    { value: "solo", label: "Solo", icon: <Users className="w-6 h-6" />, capacity: 1 },
    { value: "couple", label: "Couple", icon: <Users className="w-6 h-6" />, capacity: 2 },
    { value: "famille", label: "Famille", icon: <Users className="w-6 h-6" />, capacity: 4 },
    { value: "amis", label: "Amis", icon: <Users className="w-6 h-6" />, capacity: 4 },
  ];

  const styles = [
    { value: "aventure", label: "Aventure", icon: "🏔️", desc: "Nature sauvage & spots secrets" },
    { value: "nature", label: "Détente", icon: "🌿", desc: "Calme, sérénité & slow life" },
    { value: "culture", label: "Culture", icon: "🍷", desc: "Patrimoine & gastronomie" },
  ];

  const handleViewSelection = () => {
    const params = new URLSearchParams();
    const selectedDestination = destinations.find(d => d.value === destination);
    if (selectedDestination) params.append("location", selectedDestination.filter);
    const selectedCompanion = companionOptions.find(c => c.value === companions);
    if (selectedCompanion) params.append("capacity", selectedCompanion.capacity.toString());
    navigate(`/itineraries/create?${params.toString()}`);
  };

  const completedSteps = [destination, companions, style].filter(Boolean).length;

  return (
    <div ref={ref} className="relative">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-3 text-emerald-600 font-black tracking-widest uppercase text-[10px]">
                 <Compass className="w-3 h-3" />
                 Le Configurateur
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tighter leading-none">
                 DESSINEZ <br /> VOTRE AVENTURE.
              </h2>
            </div>
            <div className="flex gap-2">
              {[1, 2, 3].map((step) => (
                <div 
                  key={step}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${completedSteps >= step ? 'bg-slate-950 border-slate-950 text-white' : 'border-slate-100 text-slate-300'}`}
                >
                  {completedSteps >= step ? <Check className="w-4 h-4" /> : <span className="text-xs font-black">{step}</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Steps Column */}
            <div className="lg:col-span-8 space-y-10">
              
              {/* Step 1: Destination */}
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-xl font-black flex items-center gap-4">
                   <span className="text-emerald-500 italic">01.</span> OÙ RÊVEZ-VOUS D'ALLER ?
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {destinations.map((dest) => (
                    <button
                      key={dest.value}
                      onClick={() => setDestination(dest.value)}
                      className={`group relative h-28 rounded-[1.5rem] overflow-hidden border-2 transition-all duration-500 ${destination === dest.value ? 'border-slate-950 bg-white shadow-xl' : 'border-slate-100 bg-white/50 backdrop-blur-sm hover:border-slate-200'}`}
                    >
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <span className="text-3xl group-hover:scale-110 transition-transform">{dest.flag}</span>
                        <span className="font-black text-[9px] uppercase tracking-[0.2em]">{dest.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Companions */}
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-xl font-black flex items-center gap-4">
                   <span className="text-emerald-500 italic">02.</span> AVEC QUI PARTEZ-VOUS ?
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {companionOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setCompanions(option.value)}
                      className={`group relative h-28 rounded-[1.5rem] overflow-hidden border-2 transition-all duration-500 ${companions === option.value ? 'border-slate-950 bg-white shadow-xl' : 'border-slate-100 bg-white/50 backdrop-blur-sm hover:border-slate-200'}`}
                    >
                      <div className="flex flex-col items-center justify-center h-full gap-2">
                        <div className={`p-2 rounded-xl transition-colors ${companions === option.value ? 'bg-slate-950 text-white' : 'bg-white text-slate-400 group-hover:text-slate-950'}`}>
                           {option.icon}
                        </div>
                        <span className="font-black text-[9px] uppercase tracking-[0.2em]">{option.label}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3: Style */}
              <div className="space-y-4 animate-fade-in">
                <h3 className="text-xl font-black flex items-center gap-4">
                   <span className="text-emerald-500 italic">03.</span> QUEL EST VOTRE STYLE ?
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {styles.map((styleOption) => (
                    <button
                      key={styleOption.value}
                      onClick={() => setStyle(styleOption.value)}
                      className={`group relative p-5 rounded-[2rem] border-2 text-left transition-all duration-500 ${style === styleOption.value ? 'border-slate-950 bg-white shadow-lg' : 'border-slate-100 bg-white/50 backdrop-blur-sm hover:border-slate-200'}`}
                    >
                      <div className="text-3xl mb-3 group-hover:scale-110 transition-transform origin-left">{styleOption.icon}</div>
                      <div className="space-y-1">
                        <div className="font-black text-base uppercase tracking-tight">{styleOption.label}</div>
                        <p className="text-[9px] text-slate-500 font-medium leading-relaxed uppercase tracking-wider">{styleOption.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Summary Column */}
            <div className="lg:col-span-4">
               <div className="sticky top-10 space-y-6">
                  <div className="p-10 rounded-[3rem] bg-slate-950 text-white space-y-10 shadow-3xl relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[100px]" />
                     
                     <div className="space-y-8">
                        <div className="flex items-center gap-4 border-b border-white/10 pb-6">
                           <Sparkles className="text-emerald-400 w-8 h-8" />
                           <h4 className="text-2xl font-black tracking-tight">VOTRE VOYAGE</h4>
                        </div>
                        
                        <div className="space-y-6">
                           <div className="flex justify-between items-center group">
                              <span className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Destination</span>
                              <span className="font-black text-emerald-400">{destination ? (destinations.find(d => d.value === destination)?.label || '...') : '...'}</span>
                           </div>
                           <div className="flex justify-between items-center group">
                              <span className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Voyageurs</span>
                              <span className="font-black text-emerald-400">{companions ? (companionOptions.find(c => c.value === companions)?.label || '...') : '...'}</span>
                           </div>
                           <div className="flex justify-between items-center group">
                              <span className="text-slate-500 font-black text-[10px] uppercase tracking-widest">Style</span>
                              <span className="font-black text-emerald-400">{style ? (styles.find(s => s.value === style)?.label || '...') : '...'}</span>
                           </div>
                        </div>

                        <Button 
                           disabled={completedSteps < 3}
                           onClick={handleViewSelection}
                           className="w-full h-20 rounded-[1.8rem] bg-emerald-500 hover:bg-emerald-400 text-white text-xl font-black shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                        >
                           VOIR LA SÉLECTION
                           <ArrowRight className="ml-3 w-6 h-6" />
                        </Button>
                     </div>

                     {completedSteps < 3 && (
                        <p className="text-[10px] text-center font-black uppercase tracking-[0.2em] text-slate-500 animate-pulse">
                           Complétez les 3 étapes
                        </p>
                     )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdventureConfigurator;
