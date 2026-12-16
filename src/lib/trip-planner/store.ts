import { useEffect, useState, useCallback } from "react";
import { PackingItem, Trip, UserProfile } from "./types";
import { buildTripFromDraft } from "./packing-generator";

const PROFILE_KEY = "nomadly_v2_profile";
const TRIPS_KEY = "nomadly_v2_trips";
const STORE_EVENT = "nomadly_v2_store_updated";

function createDemoTrip(): Trip {
  const futureStart = new Date();
  futureStart.setDate(futureStart.getDate() + 21);
  const futureEnd = new Date(futureStart);
  futureEnd.setDate(futureEnd.getDate() + 11);

  const iso = (d: Date) => d.toISOString().split("T")[0];

  const demo = buildTripFromDraft({
    destination: "Algarve, Portugal",
    stops: ["Côte Vicentine", "Ecovia do Litoral"],
    startDate: iso(futureStart),
    endDate: iso(futureEnd),
    laundry: "yes",
    transport: "bike",
    accommodations: ["camping", "bivouac"],
    carryModes: ["rear_panniers", "kid_trailer"],
    participants: [
      { id: "p_papa", name: "Papa", role: "adult", isOrganizer: true, inviteStatus: "you" },
      { id: "p_maman", name: "Maman", role: "adult", inviteStatus: "pending" },
      { id: "p_lea", name: "Léa", role: "child", age: 9, setup: "son vélo", inviteStatus: "noma", nomaStars: 12 },
      { id: "p_tom", name: "Tom", role: "child", age: 5, setup: "remorque", inviteStatus: "noma", nomaStars: 4 },
    ],
  });

  demo.id = "trip_algarve_demo";
  demo.title = "Algarve à vélo";
  demo.weatherTempC = 28;
  demo.weatherLabel = "Ensoleillé";
  // Check first 3 items so progress bar looks realistic on first launch
  demo.packingItems = demo.packingItems.map((item, idx) =>
    idx < 3 ? { ...item, isChecked: true } : item
  );
  return demo;
}

export function getStoredProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) return JSON.parse(raw) as UserProfile;
  } catch {
    // ignore storage errors
  }
  return {
    id: "user_local",
    name: "",
    avatarId: "forest",
    travelStyle: "family",
    onboarded: false,
  };
}

export function saveStoredProfile(profile: UserProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function getStoredTrips(): Trip[] {
  try {
    const raw = localStorage.getItem(TRIPS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Trip[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const seeded = [createDemoTrip()];
  localStorage.setItem(TRIPS_KEY, JSON.stringify(seeded));
  return seeded;
}

export function saveStoredTrips(trips: Trip[]): void {
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  window.dispatchEvent(new Event(STORE_EVENT));
}

export function useTripPlannerStore() {
  const [profile, setProfileState] = useState<UserProfile>(() => getStoredProfile());
  const [trips, setTripsState] = useState<Trip[]>(() => getStoredTrips());

  useEffect(() => {
    const sync = () => {
      setProfileState(getStoredProfile());
      setTripsState(getStoredTrips());
    };
    window.addEventListener(STORE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STORE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const updateProfile = useCallback((next: UserProfile) => {
    saveStoredProfile(next);
  }, []);

  const addTrip = useCallback((trip: Trip) => {
    const current = getStoredTrips();
    saveStoredTrips([trip, ...current]);
  }, []);

  const updateTrip = useCallback((tripId: string, updater: (trip: Trip) => Trip) => {
    const current = getStoredTrips();
    const updated = current.map((t) => (t.id === tripId ? updater(t) : t));
    saveStoredTrips(updated);
  }, []);

  const deleteTrip = useCallback((tripId: string) => {
    const current = getStoredTrips();
    saveStoredTrips(current.filter((t) => t.id !== tripId));
  }, []);

  const togglePackingItem = useCallback((tripId: string, itemId: string) => {
    updateTrip(tripId, (trip) => ({
      ...trip,
      packingItems: trip.packingItems.map((item) =>
        item.id === itemId ? { ...item, isChecked: !item.isChecked } : item
      ),
    }));
  }, [updateTrip]);

  const addPackingItem = useCallback((tripId: string, item: Omit<PackingItem, "id">) => {
    updateTrip(tripId, (trip) => ({
      ...trip,
      packingItems: [
        {
          ...item,
          id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
        },
        ...trip.packingItems,
      ],
    }));
  }, [updateTrip]);

  const toggleReminder = useCallback((tripId: string, reminderId: string) => {
    updateTrip(tripId, (trip) => ({
      ...trip,
      reminders: trip.reminders.map((r) => (r.id === reminderId ? { ...r, done: !r.done } : r)),
    }));
  }, [updateTrip]);

  const toggleNomaItem = useCallback(
    (tripId: string, childId: string, title: string, icon: string, subtitle: string) => {
      updateTrip(tripId, (trip) => {
        const existing = trip.packingItems.find(
          (i) => i.assignedToId === childId && i.title.toLowerCase() === title.toLowerCase()
        );

        let nextItems: PackingItem[];
        let starDelta = 0;

        if (existing) {
          const nextChecked = !existing.isChecked;
          starDelta = nextChecked ? 1 : -1;
          nextItems = trip.packingItems.map((i) =>
            i.id === existing.id ? { ...i, isChecked: nextChecked, fromNoma: true } : i
          );
        } else {
          starDelta = 1;
          nextItems = [
            ...trip.packingItems,
            {
              id: `noma_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
              title,
              subtitle,
              category: "Sacoche enfant (Noma)",
              assignedToId: childId,
              isChecked: true,
              fromNoma: true,
              nomaIcon: icon,
            },
          ];
        }

        const nextParticipants = trip.participants.map((p) =>
          p.id === childId
            ? { ...p, nomaStars: Math.max(0, (p.nomaStars ?? 0) + starDelta) }
            : p
        );

        return {
          ...trip,
          packingItems: nextItems,
          participants: nextParticipants,
        };
      });
    },
    [updateTrip]
  );

  return {
    profile,
    trips,
    updateProfile,
    addTrip,
    updateTrip,
    deleteTrip,
    togglePackingItem,
    addPackingItem,
    toggleReminder,
    toggleNomaItem,
  };
}
