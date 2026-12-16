import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/planner/AppShell";
import { useTripPlannerStore } from "@/lib/trip-planner/store";

export const ShareTripPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { trips, togglePackingItem } = useTripPlannerStore();

  const trip = trips.find((t) => t.shareToken === token) || trips[0];

  if (!trip) {
    return (
      <AppShell hideBottomNav>
        <div className="text-center py-12 space-y-4">
          <h1 className="text-2xl font-extrabold">Voyage introuvable</h1>
          <Button onClick={() => navigate("/")}>Aller à l'accueil</Button>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell hideBottomNav weatherTemp={trip.weatherTempC}>
      <div className="space-y-6">
        <div className="rounded-3xl bg-primary text-white p-5 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-white/80">Invitation voyage Nomadly</p>
          <h1 className="text-2xl font-extrabold">{trip.title}</h1>
          <p className="text-sm text-white/85 flex items-center gap-2">
            <Users className="w-4 h-4" />
            {trip.participants.map((p) => p.name).join(", ")}
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-extrabold">Qui prend quoi ?</h2>
          {trip.packingItems.map((item) => {
            const assignee =
              item.assignedToId === "everyone"
                ? "Chacun"
                : trip.participants.find((p) => p.id === item.assignedToId)?.name || "Chacun";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => togglePackingItem(trip.id, item.id)}
                className="w-full text-left rounded-2xl bg-white p-4 border border-border flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border ${
                      item.isChecked ? "bg-primary border-primary text-white" : "border-border"
                    }`}
                  >
                    {item.isChecked && <Check className="w-4 h-4" />}
                  </span>
                  <span className={`text-sm font-bold ${item.isChecked ? "line-through text-muted-foreground" : ""}`}>
                    {item.title}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                  {assignee}
                </span>
              </button>
            );
          })}
        </div>

        <Button onClick={() => navigate(`/trip/${trip.id}`)} className="w-full h-12 rounded-2xl font-bold">
          Ouvrir le tableau complet
        </Button>
      </div>
    </AppShell>
  );
};

export default ShareTripPage;
