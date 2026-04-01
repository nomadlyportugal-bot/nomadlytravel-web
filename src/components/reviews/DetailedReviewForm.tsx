import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Star, Loader2, Info, ThumbsUp, ShieldCheck, Sparkles } from "lucide-react";
import { useSubmitEvaluation } from "@/hooks/useHostEvaluation";
import { Badge } from "@/components/ui/badge";

interface DetailedReviewFormProps {
    bookingId: string;
    campervanId: string;
    hostId: string;
    onSuccess?: () => void;
}

interface RatingCategory {
    id: keyof Omit<any, "publicComment" | "privateNote" | "bookingId" | "campervanId" | "hostId">;
    label: string;
    description: string;
}

const CATEGORIES: RatingCategory[] = [
    { id: "cleanlinessRating", label: "Propreté", description: "Le van était-il impeccable ?" },
    { id: "communicationRating", label: "Communication", description: "L'hôte a-t-il été réactif ?" },
    { id: "accuracyRating", label: "Exactitude", description: "Conformité avec l'annonce" },
    { id: "locationRating", label: "Localisation", description: "Facilité d'accès et quartier" },
    { id: "checkInRating", label: "Check-in", description: "L'accueil et l'état des lieux" },
    { id: "valueRating", label: "Qualité/Prix", description: "En vaut-il la peine ?" },
];

export const DetailedReviewForm = ({ bookingId, campervanId, hostId, onSuccess }: DetailedReviewFormProps) => {
    const [ratings, setRatings] = useState<Record<string, number>>({
        cleanlinessRating: 0,
        communicationRating: 0,
        accuracyRating: 0,
        locationRating: 0,
        checkInRating: 0,
        valueRating: 0,
    });
    const [publicComment, setPublicComment] = useState("");
    const [privateNote, setPrivateNote] = useState("");
    const { mutate: submitEval, isPending } = useSubmitEvaluation();

    const isFormValid = Object.values(ratings).every(r => r > 0);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormValid) return;

        submitEval(
            {
                bookingId,
                campervanId,
                hostId,
                cleanlinessRating: ratings.cleanlinessRating,
                communicationRating: ratings.communicationRating,
                accuracyRating: ratings.accuracyRating,
                locationRating: ratings.locationRating,
                checkInRating: ratings.checkInRating,
                valueRating: ratings.valueRating,
                publicComment,
                privateNote
            },
            { onSuccess: () => onSuccess?.() }
        );
    };

    return (
        <Card className="border-none shadow-2xl bg-white overflow-hidden rounded-[2rem]">
            <div className="bg-slate-900 p-8 text-white relative">
                <div className="absolute top-0 right-0 p-8 opacity-10">
                    <Sparkles className="w-24 h-24" />
                </div>
                <div className="relative z-10 flex items-center gap-4 mb-4">
                    <Badge className="bg-amber-500 text-slate-900 font-bold px-3 py-1">ÉVALUATION ÉLITE</Badge>
                    <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Confiance Nomadly</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-black italic tracking-tight font-serif relative z-10">
                    Votre avis compte pour la <span className="text-amber-400">Communauté</span>
                </h2>
                <p className="text-slate-400 mt-2 text-sm leading-relaxed max-w-md">
                    Aidez-nous à certifier les meilleurs loueurs. Vos notes granularisées sont la clé d'une plateforme de confiance.
                </p>
            </div>

            <CardContent className="p-8 md:p-12">
                <form onSubmit={handleSubmit} className="space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {CATEGORIES.map((cat) => (
                            <div key={cat.label} className="space-y-3 group">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h4 className="font-bold text-slate-900 text-lg group-hover:text-amber-600 transition-colors">{cat.label}</h4>
                                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">{cat.description}</p>
                                    </div>
                                    <span className="text-slate-300 font-black text-xl italic">{ratings[cat.id as string] || "—"}</span>
                                </div>
                                <div className="flex gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-slate-100/50">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setRatings(prev => ({ ...prev, [cat.id as string]: star }))}
                                            className="p-1 transition-all hover:scale-125 focus:outline-none"
                                        >
                                            <Star
                                                className={`h-6 w-6 transition-all ${star <= (ratings[cat.id as string])
                                                    ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]"
                                                    : "text-slate-200"
                                                    }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6 pt-6 border-t border-slate-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                    Commentaire Public
                                    <ThumbsUp className="w-4 h-4 text-emerald-500" />
                                </label>
                                <Textarea
                                    placeholder="Qu'est-ce qui a rendu ce voyage spécial ?"
                                    value={publicComment}
                                    onChange={(e) => setPublicComment(e.target.value)}
                                    rows={4}
                                    className="rounded-2xl border-slate-200 focus:border-amber-400 focus:ring-amber-400 transition-all resize-none"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                    Note Privée (Hôte uniquement)
                                    <ShieldCheck className="w-4 h-4 text-blue-500" />
                                </label>
                                <Textarea
                                    placeholder="Conseils pour s'améliorer..."
                                    value={privateNote}
                                    onChange={(e) => setPrivateNote(e.target.value)}
                                    rows={4}
                                    className="rounded-2xl border-slate-200 focus:border-blue-400 focus:ring-blue-400 transition-all resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6">
                        <Button
                            type="submit"
                            disabled={!isFormValid || isPending}
                            className={`w-full h-16 rounded-2xl text-lg font-bold transition-all shadow-xl ${isFormValid ? "bg-slate-900 hover:bg-black shadow-slate-200" : "bg-slate-100 text-slate-400"
                                }`}
                        >
                            {isPending ? (
                                <>
                                    <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                    Certification en cours...
                                </>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5" />
                                    Envoyer mon évaluation Élite
                                </div>
                            )}
                        </Button>
                        <p className="text-center text-[10px] text-slate-400 mt-4 uppercase tracking-[0.2em] font-medium">
                            Votre évaluation aide Nomadly à certifier la confiance.
                        </p>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

const CheckCircle2 = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" /><path d="m9 12 2 2 4-4" /></svg>
);
