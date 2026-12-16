import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppShell } from "@/components/planner/AppShell";
import { NomaMascot } from "@/components/planner/NomaMascot";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import { getDaysUntilDeparture, getTransportLabel, getTripDurationDays } from "@/lib/trip-planner/packing-generator";
import OnboardingPage from "./OnboardingPage";

export const TripsHomePage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, trips } = useTripPlannerStore();

  // Show animated onboarding the very first time
  if (!profile.onboarded) {
    return <OnboardingPage />;
  }

  const nextTrip = trips[0];
  const nextReminder = nextTrip?.reminders.find((r) => !r.done);

  return (
    <AppShell weatherTemp={nextTrip?.weatherTempC ?? 28}>
      <div className="space-y-6">
        {/* Noma Hero Greeting Card — Nomadly Emerald & Glass Style */}
        <section className="rounded-[2rem] bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 sm:p-8 border border-emerald-100 shadow-xl shadow-slate-200/50">
          <div className="flex items-center gap-4 mb-5">
            <NomaMascot size="md" className="shrink-0" />
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-[11px] font-black uppercase tracking-wider mb-1">
                NOMA · Organisateur
              </span>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-tight">
                Salut l'équipe ! On part où cette fois ?
              </h1>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              size="lg"
              onClick={() => navigate("/trip/new")}
              className="flex-1 h-12 rounded-2xl text-base font-bold shadow-md"
            >
              Préparer un voyage
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/navigator")}
              className="h-12 rounded-2xl text-sm font-bold bg-white border-slate-200"
            >
              Ouvrir le GPS
            </Button>
          </div>
        </section>

        {/* Trips List */}
        <section className="space-y-3">
          <h2 className="text-lg font-extrabold tracking-tight text-foreground">Mes voyages</h2>

          <div className="space-y-3">
            {trips.map((trip) => {
              const { days } = getTripDurationDays(trip.startDate, trip.endDate);
              const daysUntil = getDaysUntilDeparture(trip.startDate);
              const checkedCount = trip.packingItems.filter((i) => i.isChecked).length;
              const totalCount = trip.packingItems.length || 1;
              const pct = Math.round((checkedCount / totalCount) * 100);

              return (
                <Link
                  key={trip.id}
                  to={`/trip/${trip.id}`}
                  className="block rounded-3xl bg-white p-5 border border-border hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold text-foreground">{trip.title}</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {days} jours · {trip.participants.length} voyageurs · {getTransportLabel(trip.transport)}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-extrabold shrink-0">
                      {daysUntil > 0 ? `J-${daysUntil}` : daysUntil === 0 ? "Aujourd'hui" : "En cours"}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Checklist</span>
                      <span className="text-foreground font-bold">
                        {checkedCount} / {trip.packingItems.length}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}

            <button
              type="button"
              onClick={() => navigate("/trip/new")}
              className="w-full py-5 rounded-3xl border-2 border-dashed border-border bg-white/60 hover:bg-white hover:border-primary/40 transition-colors flex items-center justify-center gap-2 text-sm font-bold text-foreground"
            >
              <Plus className="w-4 h-4" />
              <span>Nouveau voyage</span>
            </button>
          </div>
        </section>

        {/* Daily Reminder Card */}
        {nextReminder && nextTrip && (
          <Link
            to={`/trip/${nextTrip.id}`}
            className="flex items-center gap-3.5 rounded-3xl bg-white p-4 border border-border hover:border-primary/30 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-primary shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <p className="text-sm text-foreground">
              <span className="text-muted-foreground">Rappel du jour ({nextReminder.timing}) : </span>
              <span className="font-bold">{nextReminder.title.toLowerCase()}.</span>
            </p>
          </Link>
        )}
      </div>
    </AppShell>
  );
};

export default TripsHomePage;
