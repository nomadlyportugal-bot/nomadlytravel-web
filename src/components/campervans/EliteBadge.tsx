import { ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface EliteBadgeProps {
    className?: string;
    showText?: boolean;
}

export const EliteBadge = ({ className = "", showText = true }: EliteBadgeProps) => {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-white shadow-lg shadow-amber-200/50 cursor-help transition-all hover:scale-105 active:scale-95 group ${className}`}>
                        <div className="relative">
                            <ShieldCheck className="w-4 h-4" />
                            <Sparkles className="absolute -top-1 -right-1 w-2 h-2 animate-pulse" />
                        </div>
                        {showText && (
                            <span className="text-[10px] font-black uppercase tracking-[0.1em]">Hôte Élite</span>
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent className="bg-slate-900 border-slate-800 text-white p-4 max-w-xs rounded-2xl shadow-2xl">
                    <div className="space-y-2">
                        <p className="font-bold text-amber-400 flex items-center gap-2 text-sm">
                            <Sparkles className="w-4 h-4" />
                            Confiance Certifiée Nomadly
                        </p>
                        <p className="text-[11px] leading-relaxed text-slate-300">
                            Ce loueur a été sélectionné pour son sérieux exemplaire, ses avis irréprochables et sa fiabilité totale.
                        </p>
                    </div>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};
