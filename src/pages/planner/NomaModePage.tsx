import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BookOpen, Check, Droplet, Flashlight, Shirt, Star, Sun, Waves, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/planner/AppShell";
import { NomaMascot } from "@/components/planner/NomaMascot";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import { NOMA_MISSION_ITEMS } from "@/lib/trip-planner/packing-generator";
import { toast } from "sonner";

const ICON_MAP: Record<string, React.ReactNode> = {
  droplet: <Droplet className="w-7 h-7" />,
  sun: <Sun className="w-7 h-7" />,
  flashlight: <Flashlight className="w-7 h-7" />,
  waves: <Waves className="w-7 h-7" />,
  book: <BookOpen className="w-7 h-7" />,
  shirt: <Shirt className="w-7 h-7" />,
};

export const NomaModePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripIdParam = searchParams.get("tripId");
  const { trips, toggleNomaItem } = useTripPlannerStore();

  const trip = trips.find((t) => t.id === tripIdParam) || trips[0];
  const children = trip?.participants.filter((p) => p.role === "child") || [];
  const activeChild = children[0] || trip?.participants[0];

  if (!trip || !activeChild) {
    return (
      <AppShell showBack onBack={() => navigate("/")}>
        <div className="text-center py-12 space-y-4">
          <NomaMascot size="md" className="mx-auto" />
          <h1 className="text-xl font-extrabold">Aucun voyage en cours</h1>
          <Button onClick={() => navigate("/trip/new")} className="rounded-2xl">
            Préparer un voyage
          </Button>
        </div>
      </AppShell>
    );
  }

  const checkedTitles = new Set(
    trip.packingItems
      .filter((i) => i.assignedToId === activeChild.id && i.isChecked)
      .map((i) => i.title.toLowerCase())
  );

  const completedCount = NOMA_MISSION_ITEMS.filter((item) =>
    checkedTitles.has(item.title.toLowerCase())
  ).length;
  const totalCount = NOMA_MISSION_ITEMS.length;
  const stars = activeChild.nomaStars ?? completedCount;
  const level = Math.max(1, Math.floor(stars / 4) + 1);

  return (
    <AppShell
      showBack
      onBack={() => navigate(`/trip/${trip.id}`)}
      weatherTemp={trip.weatherTempC}
      hideBottomNav
      rightSlot={
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-white border border-border text-xs font-extrabold text-foreground">
            Explorateur niv. {level}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            {stars}
          </span>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Noma bubble */}
        <div className="flex items-center gap-4">
          <NomaMascot size="md" className="shrink-0" />
          <div className="rounded-3xl bg-white border border-border p-4 flex-1">
            <h1 className="text-xl font-extrabold text-foreground leading-snug">
              {activeChild.name}, aide-moi à remplir ta sacoche !
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Touche ce que tu emportes. Chaque objet = 1 étoile.
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm font-extrabold">
            <span>Mission : ma sacoche</span>
            <span className="text-[#D96B27]">
              {completedCount} / {totalCount}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#FDECE0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#D96B27] transition-all duration-300"
              style={{ width: `${Math.round((completedCount / totalCount) * 100)}%` }}
            />
          </div>
        </div>

        {/* 6 Interactive cards */}
        <div className="grid grid-cols-3 gap-3">
          {NOMA_MISSION_ITEMS.map((item) => {
            const isSelected = checkedTitles.has(item.title.toLowerCase());
            return (
              <button
                key={item.key}
                type="button"
                onClick={() =>
                  toggleNomaItem(trip.id, activeChild.id, item.title, item.icon, item.subtitle)
                }
                className={`relative rounded-3xl p-4 border-2 flex flex-col items-center justify-center gap-2.5 min-h-[120px] transition-all ${
                  isSelected
                    ? "bg-primary/10 border-primary text-primary"
                    : "bg-white border-[#F5D8C3] text-[#B6541C] hover:border-[#D96B27]"
                }`}
              >
                {isSelected && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center shadow-sm">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
                {ICON_MAP[item.icon]}
                <span className="text-xs font-extrabold text-center text-foreground leading-tight">
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Privacy notice */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground px-1">
          <Shield className="w-4 h-4 shrink-0 text-primary" />
          <p>Tes choix arrivent dans la liste des parents. Personne d'autre ne te voit.</p>
        </div>

        <Button
          size="lg"
          onClick={() => {
            toast.success(`Bravo ${activeChild.name} ! Ta sacoche est synchronisée avec le voyage.`);
            navigate(`/trip/${trip.id}`);
          }}
          className="w-full h-14 rounded-2xl text-base font-bold bg-[#D96B27] hover:bg-[#C15B1D] text-white"
        >
          J'ai fini ma mission !
        </Button>
      </div>
    </AppShell>
  );
};

export default NomaModePage;
