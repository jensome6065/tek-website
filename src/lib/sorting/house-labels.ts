import type { HouseId } from "@/lib/sorting/types";

export const HOUSE_LABELS: Record<HouseId, string> = {
  analysts: "Analysts",
  diplomats: "Diplomats",
  sentinels: "Sentinels",
  explorers: "Explorers",
};

export function formatHouseLabel(house: HouseId | null | undefined): string {
  if (!house) return "Unassigned";
  return HOUSE_LABELS[house];
}
