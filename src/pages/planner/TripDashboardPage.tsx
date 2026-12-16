import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Share2, Check, Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/planner/AppShell";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import { getDaysUntilDeparture, getGearAdvice } from "@/lib/trip-planner/packing-generator";
import { toast } from "sonner";

export const TripDashboardPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { trips, togglePackingItem, addPackingItem, toggleReminder, updateTrip, deleteTrip } =
    useTripPlannerStore();

  const trip = trips.find((t) => t.id === id) || trips[0];
  const [activeTab, setActiveTab] = useState<"overview" | "checklist" | "budget">("overview");
  const [filterPerson, setFilterPerson] = useState("all");
  const [newItemTitle, setNewItemTitle] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [expenseNote, setExpenseNote] = useState("");

  if (!trip) {
    return (
      <AppShell showBack onBack={() => navigate("/")}>
        <div className="text-center py-12 space-y-4">
          <p className="text-muted-foreground">Aucun voyage trouvé.</p>
          <Button onClick={() => navigate("/trip/new")}>Créer un voyage</Button>
        </div>
      </AppShell>
    );
  }

  const daysUntil = getDaysUntilDeparture(trip.startDate);
  const checkedCount = trip.packingItems.filter((i) => i.isChecked).length;
  const totalCount = trip.packingItems.length;
  const totalBudget = trip.budgetCategories.reduce((s, c) => s + c.planned, 0);
  const perTraveler = Math.round(totalBudget / Math.max(1, trip.participants.length));
  const firstChild = trip.participants.find((p) => p.role === "child");

  const startFormatted = new Date(trip.startDate).toLocaleDateString("fr-FR", { day: "numeric" });
  const endFormatted = new Date(trip.endDate).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/share/${trip.shareToken}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Lien du voyage copié !");
    } catch {
      toast.info(shareUrl);
    }
  };

  const handleAddDailyExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (Number.isNaN(amount) || amount <= 0) return;
    const nextDay = trip.dailyExpenses.length + 1;
    const plannedDaily = trip.dailyExpenses[0]?.plannedDaily || 100;
    updateTrip(trip.id, (t) => ({
      ...t,
      dailyExpenses: [
        ...t.dailyExpenses,
        {
          id: `exp_${Date.now()}`,
          dayLabel: `Jour ${nextDay}`,
          amount,
          plannedDaily,
          note: expenseNote.trim() || undefined,
        },
      ],
    }));
    setExpenseAmount("");
    setExpenseNote("");
    toast.success("Dépense ajoutée au suivi.");
  };

  const filteredItems = trip.packingItems.filter(
    (item) => filterPerson === "all" || item.assignedToId === filterPerson || item.assignedToId === "everyone"
  );
  const categories = Array.from(new Set(filteredItems.map((i) => i.category)));

  return (
    <AppShell
      showBack
      onBack={() => navigate("/")}
      weatherTemp={trip.weatherTempC}
      rightSlot={
        <button
          type="button"
          onClick={handleShare}
          className="w-9 h-9 rounded-full bg-white border border-border flex items-center justify-center hover:bg-secondary transition-colors"
          aria-label="Partager le voyage"
        >
          <Share2 className="w-4 h-4" />
        </button>
      }
    >
      <div className="space-y-5">
        {/* Title */}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">{trip.title}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {startFormatted} → {endFormatted} · {trip.participants.length} voyageurs
          </p>
        </div>

        {/* Hero Countdown Banner */}
        <div className="rounded-3xl bg-primary text-white p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-white/80">Départ dans</p>
            <p className="text-3xl font-extrabold tracking-tight mt-0.5">
              {daysUntil > 0 ? `${daysUntil} jours` : daysUntil === 0 ? "Aujourd'hui !" : "En route !"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("checklist")}
            className="rounded-2xl bg-white/15 hover:bg-white/20 transition-colors px-4 py-3 text-center"
          >
            <p className="text-xl font-extrabold leading-none">
              {checkedCount}/{totalCount}
            </p>
            <p className="text-[11px] text-white/85 mt-1 font-medium">objets prêts</p>
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-secondary p-1 rounded-2xl">
          {(
            [
              { id: "overview", label: "Tableau" },
              { id: "checklist", label: "Qui prend quoi" },
              { id: "budget", label: "Budget" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 rounded-xl text-xs font-extrabold transition-colors ${
                activeTab === tab.id ? "bg-white text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Reminders */}
            <section className="space-y-2.5">
              <h2 className="text-lg font-extrabold text-foreground">Rappels</h2>
              <div className="space-y-2">
                {trip.reminders.map((rem) => (
                  <button
                    key={rem.id}
                    type="button"
                    onClick={() => toggleReminder(trip.id, rem.id)}
                    className={`w-full text-left rounded-2xl p-4 border flex items-start gap-3 transition-colors ${
                      rem.timing === "J-21" && !rem.done
                        ? "bg-[#FDECE0]/80 border-[#E8B796]"
                        : "bg-white border-border"
                    }`}
                  >
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold shrink-0 mt-0.5 ${
                        rem.done
                          ? "bg-primary/10 text-primary"
                          : rem.timing === "J-21"
                            ? "bg-[#D96B27] text-white"
                            : "bg-secondary text-foreground"
                      }`}
                    >
                      {rem.done ? "Fait" : rem.timing}
                    </span>
                    <div className="min-w-0">
                      <p className={`font-bold text-sm ${rem.done ? "line-through text-muted-foreground" : ""}`}>
                        {rem.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {rem.detail} · {rem.assignedLabel}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Budget Summary Card */}
            <section className="rounded-3xl bg-white p-5 border border-border space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-foreground">Budget prévu</h2>
                <span className="text-2xl font-extrabold text-foreground">{totalBudget.toLocaleString("fr-FR")} €</span>
              </div>

              {/* Stacked bar */}
              <div className="h-2.5 rounded-full overflow-hidden flex gap-0.5">
                {trip.budgetCategories.map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      width: `${Math.round((cat.planned / Math.max(1, totalBudget)) * 100)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-sm">
                {trip.budgetCategories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </span>
                    <span className="font-bold text-foreground">{cat.planned} €</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Soit {perTraveler} € par voyageur</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("budget")}
                  className="font-bold text-primary hover:underline"
                >
                  Suivi quotidien →
                </button>
              </div>
            </section>

            {/* Noma shortcut if child exists */}
            {firstChild && (
              <button
                type="button"
                onClick={() => navigate(`/noma?tripId=${trip.id}`)}
                className="w-full rounded-3xl bg-[#FDECE0] border border-[#F5D8C3] p-4 flex items-center justify-between text-left"
              >
                <div>
                  <p className="text-xs font-extrabold uppercase text-[#B6541C]">Mode enfants</p>
                  <p className="font-extrabold text-foreground mt-0.5">
                    Ouvrir la mission Noma de {firstChild.name}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {firstChild.nomaStars ?? 0}
                </span>
              </button>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  deleteTrip(trip.id);
                  navigate("/");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer ce voyage
              </button>
            </div>
          </div>
        )}

        {/* CHECKLIST TAB */}
        {activeTab === "checklist" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFilterPerson("all")}
                className={`px-4 py-1.5 rounded-full text-xs font-extrabold shrink-0 border ${
                  filterPerson === "all" ? "bg-primary text-white border-primary" : "bg-white border-border"
                }`}
              >
                Tous
              </button>
              {trip.participants.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFilterPerson(p.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                    filterPerson === p.id ? "bg-primary text-white border-primary" : "bg-white border-border"
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-950">
              <strong>Conseil : </strong>
              {getGearAdvice(trip)}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newItemTitle.trim()) return;
                addPackingItem(trip.id, {
                  title: newItemTitle.trim(),
                  subtitle: "Ajouté à la liste",
                  category: "Ajouts du groupe",
                  assignedToId: filterPerson === "all" ? trip.participants[0]?.id || "everyone" : filterPerson,
                  isChecked: false,
                });
                setNewItemTitle("");
              }}
              className="flex gap-2"
            >
              <Input
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                placeholder="Ajouter un objet..."
                className="h-11 rounded-2xl bg-white"
              />
              <Button type="submit" variant="outline" className="h-11 rounded-2xl bg-white px-4">
                <Plus className="w-4 h-4" />
              </Button>
            </form>

            {categories.map((cat) => (
              <div key={cat} className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{cat}</h3>
                {filteredItems
                  .filter((item) => item.category === cat)
                  .map((item) => {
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
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                              item.isChecked ? "bg-primary border-primary text-white" : "border-border bg-background"
                            }`}
                          >
                            {item.isChecked && <Check className="w-4 h-4" />}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`font-bold text-sm truncate ${
                                item.isChecked ? "line-through text-muted-foreground" : "text-foreground"
                              }`}
                            >
                              {item.title}
                            </p>
                            {item.subtitle && (
                              <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
                            )}
                          </div>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold shrink-0">
                          {assignee}
                        </span>
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
        )}

        {/* BUDGET TAB */}
        {activeTab === "budget" && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-white p-5 border border-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-muted-foreground">Budget total prévu</span>
                <span className="text-2xl font-extrabold">{totalBudget.toLocaleString("fr-FR")} €</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Soit <strong>{perTraveler} €</strong> par voyageur
              </p>
            </div>

            <div className="rounded-3xl bg-white p-5 border border-border space-y-3">
              <h3 className="font-extrabold text-foreground">Pendant le voyage</h3>
              {trip.dailyExpenses.map((exp) => {
                const pct = Math.min(100, Math.round((exp.amount / Math.max(1, exp.plannedDaily)) * 100));
                const over = exp.amount > exp.plannedDaily;
                return (
                  <div key={exp.id} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span>
                        {exp.dayLabel}
                        {exp.note ? ` · ${exp.note}` : ""}
                      </span>
                      <span className={over ? "text-[#D96B27]" : "text-primary"}>
                        {exp.amount} € / {exp.plannedDaily} € prévus
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={`h-full rounded-full ${over ? "bg-[#D96B27]" : "bg-primary"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              <form onSubmit={handleAddDailyExpense} className="pt-2 flex gap-2">
                <Input
                  type="number"
                  step="1"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Montant €"
                  className="w-28 h-11 rounded-xl"
                />
                <Input
                  value={expenseNote}
                  onChange={(e) => setExpenseNote(e.target.value)}
                  placeholder="Note (courses, camping...)"
                  className="flex-1 h-11 rounded-xl"
                />
                <Button type="submit" className="h-11 rounded-xl px-4">
                  <Plus className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default TripDashboardPage;
