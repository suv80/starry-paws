export type TabId = "journal" | "travel" | "mail" | "codex" | "shop";

export type ScreenMode = "main" | "prep";

export type PetState = "home" | "traveling" | "returned";

export type WindowMood = "day" | "dusk" | "night";

export type ItemCategory = "food" | "charm" | "compass";

export type CollectibleCategory = "photo" | "recipe" | "specimen" | "fragment";

export interface TravelItem {
  id: string;
  name: string;
  category: ItemCategory;
  cost: number;
  owned: number;
  desc: string;
  image?: string;
}

export interface Destination {
  id: string;
  name: string;
  regionLabel: string;
  isSpace: boolean;
  durationHours: number;
  energyCost: number;
  flavor: string;
  baseStardust: number;
  dropIds: string[];
  postcardIds: string[];
  image?: string;
}

export interface Collectible {
  id: string;
  title: string;
  category: CollectibleCategory;
  location: string;
  date: string;
  tag?: string;
  image?: string;
}

export interface Postcard {
  id: string;
  title: string;
  from: string;
  date: string;
  message: string;
  rewardStardust: number;
  image?: string;
}

export interface Loadout {
  food: string | null;
  charm: string | null;
  compass: string | null;
}

export interface TripReport {
  destinationName: string;
  stardustEarned: number;
  moodGain: number;
  unlockedCollectible: Collectible | null;
  newPostcard: Postcard | null;
  consumedFoodName: string | null;
}

export interface SaveState {
  petName: string;
  level: number;
  stardust: number;
  energy: number;
  maxEnergy: number;
  mood: number;
  windowMood: WindowMood;
  petState: PetState;
  destinationId: string;
  tripEndAt: number | null;
  loadout: Loadout;
  inventory: Record<string, number>;
  collectedIds: string[];
  unlockedMailIds: string[];
  readMailIds: string[];
  claimedMailIds: string[];
  lastDepartFoodName?: string | null;
  pendingTripBonus?: number;
  pendingMoodGain?: number;
}
