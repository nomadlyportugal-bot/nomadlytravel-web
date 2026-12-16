import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Shield, FileText, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/planner/AppShell";
import { AVATAR_OPTIONS, AvatarBadge } from "@/components/planner/NomaMascot";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import { TravelStyle } from "@/lib/trip-planner/types";
import { toast } from "sonner";

const TRAVEL_STYLES: { id: TravelStyle; label: string }[] = [
  { id: "solo", label: "Seul·e" },
  { id: "couple", label: "En couple" },
  { id: "family", label: "En famille" },
  { id: "friends", label: "Entre amis" },
];

export const FamilyPage: React.FC = () => {
  const { profile, updateProfile } = useTripPlannerStore();
  const [name, setName] = useState(profile.name || "Alex");
  const [avatarId, setAvatarId] = useState(profile.avatarId || "forest");
  const [travelStyle, setTravelStyle] = useState<TravelStyle>(profile.travelStyle || "family");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      ...profile,
      name: name.trim() || "Alex",
      avatarId,
      travelStyle,
      onboarded: true,
    });
    toast.success("Profil mis à jour !");
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Mon profil & famille</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tes préférences pour préparer chaque voyage ensemble.
          </p>
        </div>

        <form onSubmit={handleSave} className="rounded-3xl bg-white p-5 border border-border space-y-5">
          <div className="space-y-2.5">
            <label className="text-sm font-bold">Avatar</label>
            <div className="grid grid-cols-4 gap-3">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAvatarId(opt.id)}
                  className="flex justify-center"
                >
                  <AvatarBadge avatarId={opt.id} size="sm" selected={avatarId === opt.id} />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold">Prénom</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 rounded-2xl"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold">Je voyage surtout...</label>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((style) => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setTravelStyle(style.id)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold border ${
                    travelStyle === style.id
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-white border-border text-foreground"
                  }`}
                >
                  {style.label}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full h-12 rounded-2xl font-bold">
            Enregistrer
          </Button>
        </form>

        <div className="rounded-3xl bg-white p-4 border border-border divide-y divide-border">
          <Link to="/auth" className="flex items-center gap-3 py-3 text-sm font-semibold hover:text-primary">
            <LogIn className="w-4 h-4 text-primary" />
            <span>Connexion / Synchronisation compte</span>
          </Link>
          <Link to="/privacy" className="flex items-center gap-3 py-3 text-sm font-semibold hover:text-primary">
            <Shield className="w-4 h-4 text-primary" />
            <span>Confidentialité & données enfants</span>
          </Link>
          <Link to="/terms" className="flex items-center gap-3 py-3 text-sm font-semibold hover:text-primary">
            <FileText className="w-4 h-4 text-primary" />
            <span>Conditions d'utilisation</span>
          </Link>
        </div>
      </div>
    </AppShell>
  );
};

export default FamilyPage;
