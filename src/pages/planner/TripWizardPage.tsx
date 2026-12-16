import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bike,
  Caravan,
  Footprints,
  Car,
  MapPin,
  Calendar,
  Plus,
  Link as LinkIcon,
  MessageCircle,
  Check,
  Lightbulb,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppShell } from "@/components/planner/AppShell";
import { useTripPlannerStore } from "@/lib/trip-planner/store";
import {
  buildTripFromDraft,
  generatePackingList,
  getGearAdvice,
  getTransportLabel,
  getTripDurationDays,
} from "@/lib/trip-planner/packing-generator";
import {
  AccommodationType,
  CarryMode,
  LaundryOption,
  Participant,
  TransportMode,
} from "@/lib/trip-planner/types";
import { fetchDestinationWeather } from "@/lib/trip-planner/weather";
import { toast } from "sonner";

const TRANSPORT_OPTIONS: { id: TransportMode; label: string; icon: React.ReactNode }[] = [
  { id: "bike", label: "Vélo", icon: <Bike className="w-6 h-6" /> },
  { id: "van", label: "Van / camping-car", icon: <Caravan className="w-6 h-6" /> },
  { id: "walk", label: "À pied", icon: <Footprints className="w-6 h-6" /> },
  { id: "roadtrip", label: "Road trip", icon: <Car className="w-6 h-6" /> },
];

const ACCOMMODATION_OPTIONS: { id: AccommodationType; label: string }[] = [
  { id: "camping", label: "Camping" },
  { id: "bivouac", label: "Bivouac" },
  { id: "hotel", label: "Hôtel / gîte" },
  { id: "homestay", label: "Chez l'habitant" },
];

const CARRY_OPTIONS: { id: CarryMode; label: string }[] = [
  { id: "rear_panniers", label: "Sacoches arrière" },
  { id: "kid_trailer", label: "Remorque enfant" },
  { id: "front_panniers", label: "Sacoches avant" },
  { id: "frame_bag", label: "Sacoche de cadre" },
  { id: "trunk", label: "Coffre / soute" },
  { id: "backpack", label: "Sac à dos" },
];

const PARTICIPANT_COLORS = ["bg-[#235D43]", "bg-[#52829E]", "bg-[#E27D28]", "bg-[#EAB34D]", "bg-[#8C63B8]"];

export const TripWizardPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, addTrip, updateTrip } = useTripPlannerStore();

  const defaultStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 21);
    return d.toISOString().split("T")[0];
  }, []);
  const defaultEnd = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 32);
    return d.toISOString().split("T")[0];
  }, []);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1
  const [destination, setDestination] = useState("Algarve, Portugal");
  const [stops, setStops] = useState<string[]>(["Côte Vicentine", "Ecovia do Litoral"]);
  const [newStop, setNewStop] = useState("");
  const [showStopInput, setShowStopInput] = useState(false);
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [laundry, setLaundry] = useState<LaundryOption>("yes");
  const [weatherTemp, setWeatherTemp] = useState(28);
  const [weatherLabel, setWeatherLabel] = useState("Ensoleillé");

  // Step 2
  const [transport, setTransport] = useState<TransportMode>("bike");
  const [accommodations, setAccommodations] = useState<AccommodationType[]>(["camping", "bivouac"]);
  const [carryModes, setCarryModes] = useState<CarryMode[]>(["rear_panniers", "kid_trailer"]);

  // Step 3
  const [participants, setParticipants] = useState<Participant[]>([
    {
      id: "p_org",
      name: profile.name || "Papa",
      role: "adult",
      isOrganizer: true,
      inviteStatus: "you",
    },
    { id: "p_maman", name: "Maman", role: "adult", inviteStatus: "pending" },
    { id: "p_lea", name: "Léa", role: "child", age: 9, setup: "son vélo", inviteStatus: "noma", nomaStars: 0 },
  ]);
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [personName, setPersonName] = useState("");
  const [personRole, setPersonRole] = useState<"adult" | "child">("adult");
  const [personAge, setPersonAge] = useState("7");

  // Step 4 (generated checklist preview/editable before saving)
  const [filterPersonId, setFilterPersonId] = useState<string>("all");
  const [checkedPreview, setCheckedPreview] = useState<Record<string, boolean>>({});
  const [customItems, setCustomItems] = useState<{ title: string; assignedToId: string }[]>([]);
  const [newItemTitle, setNewItemTitle] = useState("");

  const { days, nights } = getTripDurationDays(startDate, endDate);

  const generatedItems = useMemo(() => {
    const base = generatePackingList({
      destination,
      stops,
      startDate,
      endDate,
      laundry,
      transport,
      accommodations,
      carryModes,
      participants,
    });
    const extras = customItems.map((c, idx) => ({
      id: `custom_${idx}`,
      category: "Ajouts du groupe",
      title: c.title,
      subtitle: "Ajouté manuellement",
      assignedToId: c.assignedToId,
      isChecked: false,
    }));
    return [...extras, ...base];
  }, [destination, stops, startDate, endDate, laundry, transport, accommodations, carryModes, participants, customItems]);

  const toggleAccommodation = (id: AccommodationType) => {
    setAccommodations((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const toggleCarry = (id: CarryMode) => {
    setCarryModes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleStep1Next = async () => {
    if (!destination.trim()) {
      toast.error("Indique une destination pour continuer.");
      return;
    }
    setStep(2);
    const w = await fetchDestinationWeather(destination);
    if (w) {
      setWeatherTemp(w.tempC);
      setWeatherLabel(w.label);
    }
  };

  const handleAddParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personName.trim()) return;
    const next: Participant = {
      id: `p_${Date.now().toString(36)}`,
      name: personName.trim(),
      role: personRole,
      age: personRole === "child" ? parseInt(personAge, 10) || 8 : undefined,
      setup: personRole === "child" ? "sacoche" : undefined,
      inviteStatus: personRole === "child" ? "noma" : "pending",
      nomaStars: personRole === "child" ? 0 : undefined,
    };
    setParticipants((prev) => [...prev, next]);
    setPersonName("");
    setShowAddPerson(false);
  };

  const handleSaveTrip = (goToNoma = false) => {
    const trip = buildTripFromDraft({
      destination,
      stops,
      startDate,
      endDate,
      laundry,
      transport,
      accommodations,
      carryModes,
      participants,
    });
    trip.weatherTempC = weatherTemp;
    trip.weatherLabel = weatherLabel;
    // Apply custom items & checked state from step 4
    const customMapped = customItems.map((c, idx) => ({
      id: `custom_${Date.now()}_${idx}`,
      category: "Ajouts du groupe",
      title: c.title,
      subtitle: "Ajouté manuellement",
      assignedToId: c.assignedToId,
      isChecked: !!checkedPreview[`custom_${idx}`],
    }));
    trip.packingItems = [
      ...customMapped,
      ...trip.packingItems.map((item, idx) => ({
        ...item,
        isChecked: !!checkedPreview[generatedItems[idx + customItems.length]?.id || item.id],
      })),
    ];
    addTrip(trip);
    updateTrip(trip.id, (t) => t);
    toast.success("Voyage créé !");
    if (goToNoma) {
      navigate(`/noma?tripId=${trip.id}`);
    } else {
      navigate(`/trip/${trip.id}`);
    }
  };

  const shareText = `Rejoins la préparation de notre voyage "${destination}" sur Nomadly : ${window.location.origin}/`;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      toast.success("Lien d'invitation copié !");
    } catch {
      toast.success("Lien prêt à partager.");
    }
  };

  const handleWhatsAppInvite = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
  };

  const firstChild = participants.find((p) => p.role === "child");

  const filteredItems = generatedItems.filter(
    (item) => filterPersonId === "all" || item.assignedToId === filterPersonId || item.assignedToId === "everyone"
  );
  const groupedCategories = Array.from(new Set(filteredItems.map((i) => i.category)));
  const checkedTotal = generatedItems.filter((i) => checkedPreview[i.id]).length;

  return (
    <AppShell
      showBack
      onBack={() => (step === 1 ? navigate("/") : setStep((s) => (s - 1) as 1 | 2 | 3 | 4))}
      weatherTemp={weatherTemp}
      hideBottomNav
      rightSlot={
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1">
            {[1, 2, 3, 4].map((s) => (
              <span
                key={s}
                className={`h-1.5 w-6 rounded-full transition-colors ${
                  s <= step ? "bg-primary" : "bg-border"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-extrabold text-muted-foreground">{step}/4</span>
        </div>
      }
    >
      {/* Mobile segmented progress bar */}
      <div className="flex sm:hidden items-center gap-1.5 mb-5">
        {[1, 2, 3, 4].map((s) => (
          <div
            key={s}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              s <= step ? "bg-primary" : "bg-border"
            }`}
          />
        ))}
      </div>

      {/* STEP 1 : Où va-t-on ? */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Où va-t-on ?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Une ville, une région ou un itinéraire : la météo et les infos utiles suivront.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Destination</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-primary absolute left-4 top-1/2 -translate-y-1/2" />
              <Input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ex : Algarve, Portugal"
                className="h-13 pl-11 rounded-2xl bg-white border-primary/50 text-base font-semibold"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {stops.map((stop) => (
                <span
                  key={stop}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold"
                >
                  {stop}
                  <button
                    type="button"
                    onClick={() => setStops((prev) => prev.filter((s) => s !== stop))}
                    aria-label={`Retirer ${stop}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {showStopInput ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newStop.trim()) {
                      setStops((prev) => [...prev, newStop.trim()]);
                      setNewStop("");
                    }
                    setShowStopInput(false);
                  }}
                  className="inline-flex items-center gap-1"
                >
                  <Input
                    value={newStop}
                    onChange={(e) => setNewStop(e.target.value)}
                    placeholder="Nom étape..."
                    className="h-8 w-36 rounded-full text-xs bg-white"
                    autoFocus
                  />
                  <Button type="submit" size="sm" className="h-8 rounded-full px-3 text-xs">
                    OK
                  </Button>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowStopInput(true)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-border text-xs font-semibold text-foreground hover:bg-secondary/50"
                >
                  <Plus className="w-3 h-3" />
                  Étape
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-foreground">Départ</label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-12 rounded-2xl bg-white border-border font-semibold"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-foreground">Retour</label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-12 rounded-2xl bg-white border-border font-semibold"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-primary/10 p-4 flex items-center gap-3 text-sm text-foreground">
            <Calendar className="w-5 h-5 text-primary shrink-0" />
            <p>
              <strong className="font-extrabold">
                {days} jours, {nights} nuits.
              </strong>{" "}
              Les quantités de la liste s'adapteront à cette durée.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Lessive possible en route ?</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "yes", label: "Oui" },
                  { id: "sometimes", label: "Parfois" },
                  { id: "no", label: "Non" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLaundry(opt.id)}
                  className={`h-11 rounded-2xl text-sm font-bold border transition-colors ${
                    laundry === opt.id
                      ? "bg-white border-primary text-primary ring-1 ring-primary"
                      : "bg-white border-border text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <Button
            size="lg"
            onClick={handleStep1Next}
            className="w-full h-14 rounded-2xl text-base font-bold bg-primary hover:bg-primary/90"
          >
            Continuer
          </Button>
        </div>
      )}

      {/* STEP 2 : Comment voyagez-vous ? */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Comment voyagez-vous ?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              C'est ce choix qui construit votre liste : on ne prépare pas un vélo comme un van.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {TRANSPORT_OPTIONS.map((opt) => {
              const active = transport === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTransport(opt.id)}
                  className={`p-5 rounded-3xl border text-left flex flex-col gap-3 transition-all ${
                    active
                      ? "bg-primary/10 border-primary text-primary ring-1 ring-primary"
                      : "bg-white border-border text-foreground hover:border-primary/40"
                  }`}
                >
                  {opt.icon}
                  <span className="text-base font-extrabold text-foreground">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-bold text-foreground">Où dormez-vous ?</label>
            <div className="flex flex-wrap gap-2">
              {ACCOMMODATION_OPTIONS.map((opt) => {
                const active = accommodations.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleAccommodation(opt.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                      active
                        ? "bg-white border-primary text-primary ring-1 ring-primary"
                        : "bg-white border-border text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-bold text-foreground">Comment portez-vous les affaires ?</label>
            <div className="flex flex-wrap gap-2">
              {CARRY_OPTIONS.map((opt) => {
                const active = carryModes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleCarry(opt.id)}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
                      active
                        ? "bg-white border-primary text-primary ring-1 ring-primary"
                        : "bg-white border-border text-foreground"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <Button
            size="lg"
            onClick={() => setStep(3)}
            className="w-full h-14 rounded-2xl text-base font-bold bg-primary hover:bg-primary/90"
          >
            Continuer
          </Button>
        </div>
      )}

      {/* STEP 3 : Avec qui ? */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Avec qui ?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Chaque voyageur aura sa part de la liste. Les enfants la préparent avec Noma.
            </p>
          </div>

          <div className="space-y-3">
            {participants.map((p, idx) => (
              <div
                key={p.id}
                className="rounded-3xl bg-white p-4 border border-border flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-full ${
                      PARTICIPANT_COLORS[idx % PARTICIPANT_COLORS.length]
                    } text-white font-extrabold flex items-center justify-center`}
                  >
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-extrabold text-foreground">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.role === "adult"
                        ? p.isOrganizer
                          ? "Adulte · organisateur"
                          : "Adulte · invité par lien"
                        : `Enfant · ${p.age || 8} ans${p.setup ? ` · ${p.setup}` : ""}`}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    p.inviteStatus === "you"
                      ? "bg-primary/10 text-primary"
                      : p.inviteStatus === "noma"
                        ? "bg-[#FDECE0] text-[#B6541C]"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {p.inviteStatus === "you" ? "Vous" : p.inviteStatus === "noma" ? "Mode Noma" : "En attente"}
                </span>
              </div>
            ))}

            {showAddPerson ? (
              <form
                onSubmit={handleAddParticipant}
                className="rounded-3xl bg-white p-4 border border-primary/40 space-y-3"
              >
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPersonRole("adult")}
                    className={`h-10 rounded-xl text-sm font-bold border ${
                      personRole === "adult" ? "border-primary bg-primary/10 text-primary" : "border-border"
                    }`}
                  >
                    Adulte
                  </button>
                  <button
                    type="button"
                    onClick={() => setPersonRole("child")}
                    className={`h-10 rounded-xl text-sm font-bold border ${
                      personRole === "child" ? "border-[#D96B27] bg-[#FDECE0] text-[#B6541C]" : "border-border"
                    }`}
                  >
                    Enfant (Mode Noma)
                  </button>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={personName}
                    onChange={(e) => setPersonName(e.target.value)}
                    placeholder="Prénom"
                    className="h-11 rounded-xl"
                    autoFocus
                  />
                  {personRole === "child" && (
                    <Input
                      type="number"
                      value={personAge}
                      onChange={(e) => setPersonAge(e.target.value)}
                      placeholder="Âge"
                      className="h-11 w-20 rounded-xl"
                      min={2}
                      max={17}
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="flex-1 rounded-xl">
                    Ajouter
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddPerson(false)} className="rounded-xl">
                    Annuler
                  </Button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddPerson(true)}
                className="w-full py-4 rounded-3xl border-2 border-dashed border-border bg-white/60 hover:bg-white transition-colors flex items-center justify-center gap-2 text-sm font-bold text-foreground"
              >
                <Plus className="w-4 h-4" />
                <span>Ajouter un voyageur</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyInvite}
              className="h-12 rounded-2xl bg-white font-bold gap-2"
            >
              <LinkIcon className="w-4 h-4" />
              Copier le lien
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleWhatsAppInvite}
              className="h-12 rounded-2xl bg-white font-bold gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </Button>
          </div>

          <Button
            size="lg"
            onClick={() => setStep(4)}
            className="w-full h-14 rounded-2xl text-base font-bold bg-primary hover:bg-primary/90"
          >
            Créer notre liste
          </Button>
        </div>
      )}

      {/* STEP 4 : Qui prend quoi ? */}
      {step === 4 && (
        <div className="space-y-5">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Qui prend quoi ?</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Liste créée pour : {getTransportLabel(transport).toLowerCase()} · {days} jours ·{" "}
              {participants.length} voyageurs
            </p>
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilterPersonId("all")}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold shrink-0 border ${
                filterPersonId === "all"
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-foreground border-border"
              }`}
            >
              Tous
            </button>
            {participants.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilterPersonId(p.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold shrink-0 border ${
                  filterPersonId === p.id
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          {/* Progress */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-muted-foreground">Prêt</span>
              <span>
                {checkedTotal} / {generatedItems.length}
              </span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all"
                style={{ width: `${Math.round((checkedTotal / Math.max(1, generatedItems.length)) * 100)}%` }}
              />
            </div>
          </div>

          {/* Material advice banner */}
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-sm text-amber-950">
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong className="font-bold">Conseil matériel : </strong>
              {getGearAdvice({ transport, carryModes, accommodations, laundry })}
            </p>
          </div>

          {/* Add custom item */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newItemTitle.trim()) return;
              setCustomItems((prev) => [
                { title: newItemTitle.trim(), assignedToId: participants[0]?.id || "everyone" },
                ...prev,
              ]);
              setNewItemTitle("");
            }}
            className="flex gap-2"
          >
            <Input
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              placeholder="Ajouter un objet à la liste..."
              className="h-11 rounded-2xl bg-white"
            />
            <Button type="submit" variant="outline" className="h-11 rounded-2xl bg-white font-bold px-4">
              <Plus className="w-4 h-4" />
            </Button>
          </form>

          {/* Checklist categories */}
          <div className="space-y-5">
            {groupedCategories.map((cat) => (
              <div key={cat} className="space-y-2.5">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">{cat}</h2>
                <div className="space-y-2">
                  {filteredItems
                    .filter((item) => item.category === cat)
                    .map((item) => {
                      const isDone = !!checkedPreview[item.id];
                      const assignee =
                        item.assignedToId === "everyone"
                          ? "Chacun"
                          : participants.find((p) => p.id === item.assignedToId)?.name || "Chacun";
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setCheckedPreview((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="w-full text-left rounded-2xl bg-white p-4 border border-border flex items-center justify-between gap-3 hover:border-primary/40 transition-colors"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                                isDone
                                  ? "bg-primary border-primary text-white"
                                  : "border-border bg-background"
                              }`}
                            >
                              {isDone && <Check className="w-4 h-4" />}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`font-bold text-sm truncate ${
                                  isDone ? "line-through text-muted-foreground" : "text-foreground"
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
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-3">
            <Button
              size="lg"
              onClick={() => handleSaveTrip(false)}
              className="w-full h-14 rounded-2xl text-base font-bold bg-primary hover:bg-primary/90"
            >
              Valider la liste
            </Button>
            {firstChild && (
              <button
                type="button"
                onClick={() => handleSaveTrip(true)}
                className="w-full py-2 text-sm font-extrabold text-[#B6541C] hover:underline"
              >
                Voir la mission Noma de {firstChild.name}
              </button>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
};

export default TripWizardPage;
