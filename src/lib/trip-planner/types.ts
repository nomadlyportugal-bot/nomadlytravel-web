export type TransportMode = "bike" | "van" | "walk" | "roadtrip";
export type AccommodationType = "camping" | "bivouac" | "hotel" | "homestay";
export type CarryMode =
  | "rear_panniers"
  | "kid_trailer"
  | "front_panniers"
  | "frame_bag"
  | "trunk"
  | "backpack";
export type LaundryOption = "yes" | "sometimes" | "no";
export type TravelStyle = "solo" | "couple" | "family" | "friends";

export interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  photoUrl?: string;
  travelStyle: TravelStyle;
  onboarded: boolean;
}

export interface Participant {
  id: string;
  name: string;
  role: "adult" | "child";
  isOrganizer?: boolean;
  age?: number;
  setup?: string;
  inviteStatus: "you" | "accepted" | "pending" | "noma";
  nomaStars?: number;
}

export interface PackingItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  assignedToId: string; // participant id or "everyone"
  isChecked: boolean;
  fromNoma?: boolean;
  nomaIcon?: string;
}

export interface TripReminder {
  id: string;
  timing: "J-21" | "J-3" | "Veille";
  dateLabel: string;
  title: string;
  detail: string;
  assignedLabel: string;
  done: boolean;
}

export interface BudgetCategory {
  id: string;
  name: string;
  planned: number;
  color: string;
}

export interface DailyExpense {
  id: string;
  dayLabel: string;
  amount: number;
  plannedDaily: number;
  note?: string;
}

export interface Trip {
  id: string;
  title: string;
  destination: string;
  stops: string[];
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  laundry: LaundryOption;
  transport: TransportMode;
  accommodations: AccommodationType[];
  carryModes: CarryMode[];
  participants: Participant[];
  packingItems: PackingItem[];
  reminders: TripReminder[];
  budgetCategories: BudgetCategory[];
  dailyExpenses: DailyExpense[];
  weatherTempC: number;
  weatherLabel: string;
  shareToken: string;
  createdAt: string;
}

export interface TripDraft {
  destination: string;
  stops: string[];
  startDate: string;
  endDate: string;
  laundry: LaundryOption;
  transport: TransportMode;
  accommodations: AccommodationType[];
  carryModes: CarryMode[];
  participants: Participant[];
}
