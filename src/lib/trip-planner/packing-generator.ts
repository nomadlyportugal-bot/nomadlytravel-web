import {
  BudgetCategory,
  DailyExpense,
  PackingItem,
  Participant,
  TransportMode,
  Trip,
  TripDraft,
  TripReminder,
} from "./types";

export const NOMA_MISSION_ITEMS = [
  { key: "gourde", title: "Gourde", icon: "droplet", subtitle: "Pour boire sur la route" },
  { key: "casquette", title: "Casquette", icon: "sun", subtitle: "Protection soleil" },
  { key: "lampe", title: "Lampe frontale", icon: "flashlight", subtitle: "Pour le soir au camp" },
  { key: "maillot", title: "Maillot de bain", icon: "waves", subtitle: "Plage ou rivière" },
  { key: "carnet", title: "Carnet de jeux", icon: "book", subtitle: "Dessins et souvenirs" },
  { key: "pull", title: "Pull chaud", icon: "shirt", subtitle: "Pour les soirées fraîches" },
] as const;

export function getTripDurationDays(startDate: string, endDate: string): { days: number; nights: number } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { days: 7, nights: 6 };
  }
  const diff = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
  return { days: diff, nights: Math.max(1, diff - 1) };
}

export function getDaysUntilDeparture(startDate: string): number {
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  return Math.round((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getGearAdvice(draft: Pick<TripDraft, "transport" | "carryModes" | "accommodations" | "laundry">): string {
  if (draft.transport === "bike" && draft.carryModes.includes("kid_trailer")) {
    return "Avec une remorque enfant, prévois une capote pluie et un fanion de visibilité.";
  }
  if (draft.transport === "bike") {
    return "Équilibre le poids entre les sacoches gauche et droite, et garde le kit crevaison accessible.";
  }
  if (draft.transport === "van") {
    return "Pense aux cales de niveau, au jerrican d'eau potable et à une lampe frontale par personne.";
  }
  if (draft.transport === "walk") {
    return "Vise un sac léger (< 20 % du poids du corps) et protège les affaires dans un sac étanche.";
  }
  return "Regroupe les essentiels de route (chargeurs, eau, pharmacie) dans un sac à portée de main.";
}

export function getTransportLabel(transport: TransportMode): string {
  switch (transport) {
    case "bike":
      return "Vélo";
    case "van":
      return "Van / camping-car";
    case "walk":
      return "À pied";
    case "roadtrip":
      return "Road trip";
  }
}

export function generatePackingList(draft: TripDraft): PackingItem[] {
  const { days } = getTripDurationDays(draft.startDate, draft.endDate);
  const adults = draft.participants.filter((p) => p.role === "adult");
  const children = draft.participants.filter((p) => p.role === "child");
  const mainAdult = adults[0]?.id || "everyone";
  const secondAdult = adults[1]?.id || mainAdult;

  const clothesDays =
    draft.laundry === "yes" ? Math.min(days, 4) : draft.laundry === "sometimes" ? Math.min(days, 6) : Math.min(days, 10);

  const items: PackingItem[] = [];
  let seq = 1;
  const add = (
    category: string,
    title: string,
    subtitle: string,
    assignedToId: string,
    extra?: Partial<PackingItem>
  ) => {
    items.push({
      id: `item_${seq++}_${Math.random().toString(36).slice(2, 6)}`,
      category,
      title,
      subtitle,
      assignedToId,
      isChecked: false,
      ...extra,
    });
  };

  // 1. Transport-specific gear
  if (draft.transport === "bike") {
    const bikeCount = Math.max(1, draft.participants.filter((p) => p.role === "adult" || (p.age ?? 0) >= 6).length);
    add("Vélo et réparation", "Kit de réparation", "Rustines, démonte-pneus, multi-outil", mainAdult);
    add("Vélo et réparation", `Chambres à air × ${Math.max(2, bikeCount)}`, "Adaptées aux tailles de roues", mainAdult);
    add("Vélo et réparation", `Antivols × ${Math.min(2, bikeCount)}`, "Sacoche arrière gauche", secondAdult);
    add("Vélo et réparation", `Casques × ${draft.participants.length}`, "1 par voyageur", "everyone");
    if (draft.carryModes.includes("kid_trailer")) {
      add("Vélo et réparation", "Capote pluie & fanion remorque", "Visibilité et protection", mainAdult);
    }
  } else if (draft.transport === "van") {
    add("Van & route", "Cales de mise à niveau", "Pour dormir à plat", mainAdult);
    add("Van & route", "Rallonge électrique & adaptateur P17", "Branchement aire / camping", mainAdult);
    add("Van & route", "Jerrican d'eau potable", "10 L minimum", secondAdult);
    add("Van & route", "Gilets jaunes & triangle", "Obligatoire à bord", mainAdult);
  } else if (draft.transport === "walk") {
    add("Randonnée", "Bâtons de marche", "Réglés à la taille", mainAdult);
    add("Randonnée", "Housses pluie de sac à dos", "Protection étanche", "everyone");
    add("Randonnée", "Poche à eau / gourdes 2 L", "Par personne", "everyone");
  } else {
    add("Road trip", "Chargeur allume-cigare & câbles", "USB-C / Lightning", mainAdult);
    add("Road trip", "Support téléphone pare-brise", "Navigation GPS", mainAdult);
    add("Road trip", "Pare-soleil & glacière", "Pique-niques sur la route", secondAdult);
  }

  // 2. Accommodation gear
  const needsCampGear = draft.accommodations.includes("camping") || draft.accommodations.includes("bivouac");
  if (needsCampGear) {
    if (draft.transport !== "van") {
      add("Camping", `Tente ${Math.max(2, draft.participants.length)} places`, "Avec sardines et maillet", mainAdult);
    }
    add("Camping", "Duvets & matelas", "1 par personne", "everyone");
    add("Camping", "Réchaud et cartouche", "Pour les repas chauds", secondAdult);
    add("Camping", "Popote, assiettes & couverts", "Kit repas groupe", secondAdult);
  }

  // 3. Clothes & hygiene
  add(
    "Vêtements & hygiène",
    `Vêtements (${clothesDays} j. de tenue)`,
    draft.laundry === "yes" ? `${days} jours · lessive prévue en route` : `${days} jours d'autonomie`,
    "everyone"
  );
  add("Vêtements & hygiène", "Coupes-vent imperméables", "1 par personne", "everyone");
  add("Vêtements & hygiène", "Trousse de toilette & crème solaire", "Format voyage", secondAdult);
  add("Vêtements & hygiène", "Trousse premiers secours", "Pansements, désinfectant, doliprane", secondAdult);

  // 4. Documents & tech
  add("Papiers & énergie", "Papiers d'identité & cartes vitales", `${draft.participants.length} voyageurs`, mainAdult);
  add("Papiers & énergie", "Batterie externe (Powerbank)", "20 000 mAh conseillée", mainAdult);

  // 5. Kids (Mode Noma items pre-linked to the first child or each child)
  if (children.length > 0) {
    children.forEach((child, idx) => {
      // Pre-assign 3 starter items for the child so Noma screen feels alive and interactive
      NOMA_MISSION_ITEMS.slice(0, 3).forEach((nomaItem) => {
        add("Sacoche enfant (Noma)", nomaItem.title, nomaItem.subtitle, child.id, {
          fromNoma: true,
          nomaIcon: nomaItem.icon,
          isChecked: idx === 0 && nomaItem.key !== "lampe",
        });
      });
    });
  }

  return items;
}

export function generateReminders(startDate: string, transport: TransportMode, laundry: LaundryOption): TripReminder[] {
  const start = new Date(startDate);
  const fmt = (offsetDays: number) => {
    if (Number.isNaN(start.getTime())) return "";
    const d = new Date(start);
    d.setDate(d.getDate() - offsetDays);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  };

  return [
    {
      id: "rem_j21",
      timing: "J-21",
      dateLabel: fmt(21),
      title:
        transport === "bike"
          ? "Réserver le train ou les emplacements vélos"
          : transport === "van"
            ? "Vérifier les aires / campings étapes"
            : "Vérifier les réservations d'hébergement",
      detail: "Vérifier les papiers d'identité et dates de validité",
      assignedLabel: "Organisateur",
      done: false,
    },
    {
      id: "rem_j3",
      timing: "J-3",
      dateLabel: fmt(3),
      title:
        transport === "bike"
          ? "Révision des vélos (freins, pneus, éclairage)"
          : transport === "van"
            ? "Contrôle niveaux, pression pneus et gaz"
            : "Vérifier la météo et les chaussures",
      detail: laundry === "no" ? "Préparer les tenues de la liste" : "Lancer une lessive avant le départ",
      assignedLabel: "Organisateur",
      done: false,
    },
    {
      id: "rem_j1",
      timing: "Veille",
      dateLabel: fmt(1),
      title: "Charger lampes, téléphones et batterie externe",
      detail: "Remplir les gourdes et fermer les sacoches de la liste",
      assignedLabel: "Tout le monde",
      done: false,
    },
  ];
}

export function generateDefaultBudget(
  days: number,
  participantsCount: number,
  transport: TransportMode
): BudgetCategory[] {
  const food = Math.round(days * participantsCount * 10);
  const stays = Math.round(days * 30);
  const move = transport === "bike" ? 180 : transport === "van" ? 260 : 200;
  const buffer = Math.round((food + stays + move) * 0.12);

  return [
    { id: "cat_food", name: "Nourriture", planned: food, color: "#235D43" },
    { id: "cat_stay", name: "Hébergements", planned: stays, color: "#52829E" },
    { id: "cat_move", name: "Transport", planned: move, color: "#D96B27" },
    { id: "cat_misc", name: "Imprévus", planned: buffer, color: "#C9C3B8" },
  ];
}

export function buildTripFromDraft(draft: TripDraft): Trip {
  const { days } = getTripDurationDays(draft.startDate, draft.endDate);
  const packingItems = generatePackingList(draft);
  const reminders = generateReminders(draft.startDate, draft.transport, draft.laundry);
  const budgetCategories = generateDefaultBudget(days, draft.participants.length, draft.transport);
  const totalPlanned = budgetCategories.reduce((s, c) => s + c.planned, 0);
  const dailyBudget = Math.max(20, Math.round(totalPlanned / days));

  const dailyExpenses: DailyExpense[] = [
    { id: "day_1", dayLabel: "Jour 1", amount: 0, plannedDaily: dailyBudget, note: "Départ" },
  ];

  const cleanDest = draft.destination.split(",")[0].trim() || "Mon voyage";
  const transportLabel = getTransportLabel(draft.transport).toLowerCase();

  return {
    id: `trip_${Date.now().toString(36)}`,
    title: draft.transport === "bike" ? `${cleanDest} à vélo` : `${cleanDest} (${transportLabel})`,
    destination: draft.destination,
    stops: draft.stops,
    startDate: draft.startDate,
    endDate: draft.endDate,
    laundry: draft.laundry,
    transport: draft.transport,
    accommodations: draft.accommodations,
    carryModes: draft.carryModes,
    participants: draft.participants,
    packingItems,
    reminders,
    budgetCategories,
    dailyExpenses,
    weatherTempC: 24,
    weatherLabel: "Ensoleillé",
    shareToken: Math.random().toString(36).slice(2, 10),
    createdAt: new Date().toISOString(),
  };
}
