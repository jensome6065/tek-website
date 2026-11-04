/**
 * Draft V1 scoring matrix for audit only.
 * Not wired into production scoring/v1.ts.
 */

import type { HouseId, ImportanceWeight } from "@/lib/sorting/types";

export type DraftVector = Record<HouseId, number>;

export interface DraftOption {
  id: string;
  scores: DraftVector;
}

export interface DraftQuestion {
  id: string;
  weight: ImportanceWeight;
  options: [DraftOption, DraftOption, DraftOption, DraftOption];
}

function v(
  analysts: number,
  diplomats: number,
  sentinels: number,
  explorers: number
): DraftVector {
  return { analysts, diplomats, sentinels, explorers };
}

export const draftV1Matrix: DraftQuestion[] = [
  {
    id: "q01",
    weight: 1,
    options: [
      { id: "q01-a", scores: v(1, 0, 3, 0) },
      { id: "q01-b", scores: v(0, 3, 1, 0) },
      { id: "q01-c", scores: v(0, 0, 0, 4) },
      { id: "q01-d", scores: v(3, 0, 1, 0) },
    ],
  },
  {
    id: "q02",
    weight: 0.5,
    options: [
      { id: "q02-a", scores: v(2, 0, 2, 0) },
      { id: "q02-b", scores: v(0, 4, 0, 0) },
      { id: "q02-c", scores: v(1, 0, 3, 0) },
      { id: "q02-d", scores: v(2, 0, 0, 2) },
    ],
  },
  {
    id: "q03",
    weight: 1.5,
    options: [
      { id: "q03-a", scores: v(0, 0, 0, 4) },
      { id: "q03-b", scores: v(0, 4, 0, 0) },
      { id: "q03-c", scores: v(4, 0, 0, 0) },
      { id: "q03-d", scores: v(1, 0, 3, 0) },
    ],
  },
  {
    id: "q04",
    weight: 1,
    options: [
      { id: "q04-a", scores: v(3, 0, 1, 0) },
      { id: "q04-b", scores: v(0, 4, 0, 0) },
      { id: "q04-c", scores: v(0, 0, 4, 0) },
      { id: "q04-d", scores: v(0, 1, 0, 3) },
    ],
  },
  {
    id: "q05",
    weight: 1.5,
    options: [
      { id: "q05-a", scores: v(4, 0, 0, 0) },
      { id: "q05-b", scores: v(0, 3, 1, 0) },
      { id: "q05-c", scores: v(1, 0, 3, 0) },
      { id: "q05-d", scores: v(0, 0, 0, 4) },
    ],
  },
  {
    id: "q06",
    weight: 0.5,
    options: [
      { id: "q06-a", scores: v(1, 1, 1, 1) },
      { id: "q06-b", scores: v(1, 1, 1, 1) },
      { id: "q06-c", scores: v(1, 1, 1, 1) },
      { id: "q06-d", scores: v(1, 1, 1, 1) },
    ],
  },
  {
    id: "q07",
    weight: 1,
    options: [
      { id: "q07-a", scores: v(1, 1, 0, 2) },
      { id: "q07-b", scores: v(0, 4, 0, 0) },
      { id: "q07-c", scores: v(0, 0, 3, 1) },
      { id: "q07-d", scores: v(2, 0, 0, 2) },
    ],
  },
  {
    id: "q08",
    weight: 1.5,
    options: [
      { id: "q08-a", scores: v(1, 0, 3, 0) },
      { id: "q08-b", scores: v(0, 1, 0, 3) },
      { id: "q08-c", scores: v(3, 0, 1, 0) },
      { id: "q08-d", scores: v(0, 4, 0, 0) },
    ],
  },
  {
    id: "q09",
    weight: 0.5,
    options: [
      { id: "q09-a", scores: v(1, 1, 0, 2) },
      { id: "q09-b", scores: v(3, 1, 0, 0) },
      { id: "q09-c", scores: v(0, 2, 0, 2) },
      { id: "q09-d", scores: v(1, 2, 0, 1) },
    ],
  },
  {
    id: "q10",
    weight: 1,
    options: [
      { id: "q10-a", scores: v(0, 0, 1, 3) },
      { id: "q10-b", scores: v(0, 1, 3, 0) },
      { id: "q10-c", scores: v(3, 0, 1, 0) },
      { id: "q10-d", scores: v(1, 1, 1, 1) },
    ],
  },
  {
    id: "q11",
    weight: 0.5,
    options: [
      { id: "q11-a", scores: v(1, 1, 1, 1) },
      { id: "q11-b", scores: v(1, 1, 1, 1) },
      { id: "q11-c", scores: v(1, 1, 1, 1) },
      { id: "q11-d", scores: v(1, 1, 1, 1) },
    ],
  },
  {
    id: "q12",
    weight: 2,
    options: [
      { id: "q12-a", scores: v(0, 4, 0, 0) },
      { id: "q12-b", scores: v(0, 0, 4, 0) },
      { id: "q12-c", scores: v(4, 0, 0, 0) },
      { id: "q12-d", scores: v(0, 0, 0, 4) },
    ],
  },
  {
    id: "q13",
    weight: 2,
    options: [
      { id: "q13-a", scores: v(3, 0, 1, 0) },
      { id: "q13-b", scores: v(0, 1, 3, 0) },
      { id: "q13-c", scores: v(4, 0, 0, 0) },
      { id: "q13-d", scores: v(0, 0, 0, 4) },
    ],
  },
  {
    id: "q14",
    weight: 0.5,
    options: [
      { id: "q14-a", scores: v(3, 0, 0, 1) },
      { id: "q14-b", scores: v(3, 0, 1, 0) },
      { id: "q14-c", scores: v(0, 1, 3, 0) },
      { id: "q14-d", scores: v(0, 3, 1, 0) },
    ],
  },
  {
    id: "q15",
    weight: 1.5,
    options: [
      { id: "q15-a", scores: v(0, 4, 0, 0) },
      { id: "q15-b", scores: v(3, 0, 1, 0) },
      { id: "q15-c", scores: v(1, 0, 3, 0) },
      { id: "q15-d", scores: v(0, 0, 0, 4) },
    ],
  },
  {
    id: "q16",
    weight: 2,
    options: [
      { id: "q16-a", scores: v(4, 0, 0, 0) },
      { id: "q16-b", scores: v(0, 0, 0, 4) },
      { id: "q16-c", scores: v(0, 4, 0, 0) },
      { id: "q16-d", scores: v(0, 0, 4, 0) },
    ],
  },
  {
    id: "q17",
    weight: 2,
    options: [
      { id: "q17-a", scores: v(0, 0, 1, 3) },
      { id: "q17-b", scores: v(0, 3, 1, 0) },
      { id: "q17-c", scores: v(1, 0, 3, 0) },
      { id: "q17-d", scores: v(4, 0, 0, 0) },
    ],
  },
  {
    id: "q18",
    weight: 2,
    options: [
      { id: "q18-a", scores: v(0, 1, 3, 0) },
      { id: "q18-b", scores: v(4, 0, 0, 0) },
      { id: "q18-c", scores: v(0, 0, 0, 4) },
      { id: "q18-d", scores: v(0, 4, 0, 0) },
    ],
  },
  {
    id: "q19",
    weight: 0.5,
    options: [
      { id: "q19-a", scores: v(1, 1, 2, 0) },
      { id: "q19-b", scores: v(1, 1, 0, 2) },
      { id: "q19-c", scores: v(1, 0, 3, 0) },
      { id: "q19-d", scores: v(0, 3, 1, 0) },
    ],
  },
  {
    id: "q20",
    weight: 1,
    options: [
      { id: "q20-a", scores: v(0, 3, 1, 0) },
      { id: "q20-b", scores: v(3, 0, 0, 1) },
      { id: "q20-c", scores: v(0, 1, 3, 0) },
      { id: "q20-d", scores: v(0, 0, 0, 4) },
    ],
  },
];
