import type { HouseId } from "@/lib/sorting/types";

/**
 * Display info for each house. The ids (analysts, diplomats, …) are what the
 * database and scoring use, so never change those; rename houses here only.
 *
 * Names are placeholder founder last names until each founder picks their
 * house's name, and the founder ↔ house pairing is also a placeholder.
 */
export const HOUSES: Record<
  HouseId,
  { name: string; founder: string; description: string }
> = {
  analysts: {
    name: "Gurung",
    founder: "Sue Gurung",
    description:
      "driven by mastery, competence, and achievement. logical, strategic, independent thinkers who want to solve hard problems and be recognized for doing it well. results over intentions.",
  },
  diplomats: {
    name: "Albert",
    founder: "Shally Albert",
    description:
      "driven by meaning, empathy, and fairness. caring, idealistic, and tuned in to how others feel. they want to make a difference and make sure nobody gets left behind.",
  },
  sentinels: {
    name: "Ye",
    founder: "Jennifer Ye",
    description:
      "driven by stability, responsibility, and tradition. dependable, organized, and loyal to their routines and commitments. the people everyone counts on.",
  },
  explorers: {
    name: "Zhou",
    founder: "Grace Zhou",
    description:
      "driven by freedom, novelty, and experience. spontaneous, adaptable, and hands-on. they live in the moment, refuse to be boxed in, and come back with the best stories.",
  },
};

export const HOUSE_LABELS: Record<HouseId, string> = {
  analysts: HOUSES.analysts.name,
  diplomats: HOUSES.diplomats.name,
  sentinels: HOUSES.sentinels.name,
  explorers: HOUSES.explorers.name,
};

export function formatHouseLabel(house: HouseId | null | undefined): string {
  if (!house) return "Unassigned";
  return HOUSE_LABELS[house];
}
