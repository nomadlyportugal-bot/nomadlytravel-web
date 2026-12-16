import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Camera, ChevronLeft, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AVATAR_OPTIONS, AvatarBadge, NomaMascot } from "@/components/planner/NomaMascot";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import { TravelStyle } from "@/lib/trip-planner/types";

const TRAVEL_STYLES: { id: TravelStyle; label: string }[] = [
  { id: "solo", label: "Seul·e" },
  { id: "couple", label: "En couple" },
  { id: "family", label: "En famille" },
  { id: "friends", label: "Entre amis" },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile } = useTripPlannerStore();
  const [step, setStep] = useState<"splash" | "profile">("splash");
  const [name, setName] = useState(profile.name || "Alex");
  const [avatarId, setAvatarId] = useState(profile.avatarId || "forest");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>(profile.travelStyle || "family");

  const handleFinishProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profile,
      name: name.trim() || "Alex",
      avatarId,
      travelStyle,
      onboarded: true,
    });
    navigate("/");
  };

  if (step === "splash") {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between overflow-hidden">
        {/* Sky scene — Nomadly emerald & sky gradient */}
        <div className="relative flex-1 bg-gradient-to-b from-emerald-50 via-sky-50 to-white flex flex-col items-center justify-end pt-14 px-6">
          {/* Sun & clouds */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-12 right-12 w-14 h-14 rounded-full bg-amber-300/90 shadow-lg shadow-amber-200/50"
          />
          <div className="absolute top-20 left-10 w-24 h-8 rounded-full bg-white/90" />
          <div className="absolute top-32 right-6 w-20 h-7 rounded-full bg-white/85" />

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="pb-2"
          >
            <NomaMascot withMom size="lg" className="w-64 h-44" />
          </motion.div>
        </div>

        {/* Bottom sheet */}
        <div className="bg-white border-t border-slate-100 rounded-t-[2.5rem] shadow-2xl shadow-slate-200/60 px-6 pt-8 pb-12 max-w-md mx-auto w-full text-center space-y-5">
          <div className="text-2xl font-black text-primary tracking-tighter">Nomadly</div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 leading-tight">
            Prépare, vis et garde tes voyages, en famille.
          </h1>
          <p className="text-base text-slate-500 leading-relaxed">
            Noma et sa maman t'accompagnent à chaque étape.
          </p>

          <div className="pt-2 space-y-3">
            <Button
              size="lg"
              onClick={() => setStep("profile")}
              className="w-full h-14 rounded-2xl text-base font-bold shadow-md"
            >
              Commencer
            </Button>
            <button
              type="button"
              onClick={() => navigate("/auth")}
              className="w-full py-2 text-sm font-bold text-primary hover:underline"
            >
              J'ai déjà un compte
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-6 pt-[calc(1.5rem+env(safe-area-inset-top,0px))]">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep("splash")}
            className="w-10 h-10 rounded-full bg-white border border-border flex items-center justify-center"
            aria-label="Retour"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
            <Sun className="w-3.5 h-3.5 text-amber-600" />
            <span>28°</span>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Créons ton profil</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Une photo ou un avatar : c'est ce que verront tes compagnons de voyage.
          </p>
        </div>

        <form onSubmit={handleFinishProfile} className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Camera className="w-6 h-6" />
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-white border border-border text-sm font-semibold text-foreground">
              Avatar personnalisé prêt
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-bold text-foreground">Ou choisis un avatar</p>
            <div className="grid grid-cols-4 gap-3">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAvatarId(opt.id)}
                  className="flex justify-center"
                >
                  <AvatarBadge avatarId={opt.id} selected={avatarId === opt.id} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Prénom</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ton prénom"
              className="h-12 rounded-2xl bg-white border-border text-base font-medium"
              required
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold text-foreground">Je voyage surtout...</p>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((style) => {
                const active = travelStyle === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setTravelStyle(style.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                      active
                        ? "bg-white border-primary text-primary ring-1 ring-primary"
                        : "bg-white border-border text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    {style.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full h-14 rounded-2xl text-base font-bold bg-primary hover:bg-primary/90"
          >
            C'est parti
          </Button>
        </form>
      </div>
    </div>
  );
};

export default OnboardingPage;
