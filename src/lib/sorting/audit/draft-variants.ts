/**
 * Audit-only draft matrices for comparison. Not production config.
 */

import type { HouseId, ImportanceWeight } from "@/lib/sorting/types";
import { draftV1Matrix, type DraftQuestion, type DraftVector } from "./draft-v1-matrix";

function v(
  analysts: number,
  diplomats: number,
  sentinels: number,
  explorers: number
): DraftVector {
  return { analysts, diplomats, sentinels, explorers };
}

function cloneMatrix(matrix: DraftQuestion[]): DraftQuestion[] {
  return matrix.map((question) => ({
    id: question.id,
    weight: question.weight,
    options: question.options.map((option) => ({
      id: option.id,
      scores: { ...option.scores },
    })) as DraftQuestion["options"],
  }));
}

function patchOption(
  matrix: DraftQuestion[],
  questionId: string,
  optionId: string,
  scores: DraftVector
): void {
  const question = matrix.find((entry) => entry.id === questionId);
  if (!question) {
    throw new Error(`Missing question ${questionId}`);
  }
  const option = question.options.find((entry) => entry.id === optionId);
  if (!option) {
    throw new Error(`Missing option ${optionId}`);
  }
  option.scores = scores;
}

/** Draft V2: semantic score tweaks only (same answer wording as V1). */
export function buildDraftV2ScoreTweaks(): DraftQuestion[] {
  const matrix = cloneMatrix(draftV1Matrix);
  patchOption(matrix, "q13", "q13-a", v(2, 0, 2, 0));
  patchOption(matrix, "q18", "q18-a", v(0, 2, 2, 0));
  return matrix;
}

/**
 * Draft V2 + rewritten Q13 (audit wording for comparison only;
 * production content/v1.ts unchanged).
 * q13-b uses D1/S3 as in the earlier V2 rewrite scenario.
 */
export function buildDraftV2WithRewrittenQ13(): DraftQuestion[] {
  const matrix = buildDraftV2ScoreTweaks();
  const q13 = matrix.find((entry) => entry.id === "q13");
  if (!q13) {
    throw new Error("Missing q13");
  }
  q13.options = [
    { id: "q13-a", scores: v(0, 4, 0, 0) }, // I notice how people are feeling
    { id: "q13-b", scores: v(0, 1, 3, 0) }, // I remember the little details
    { id: "q13-c", scores: v(4, 0, 0, 0) }, // I figure things out
    { id: "q13-d", scores: v(0, 0, 0, 4) }, // I try things
  ];
  return matrix;
}

/**
 * Draft V3 hybrid: V1 base + Q13 rewrite with pure house anchors.
 * Q18-a stays V1 (A0 D1 S3 E0). No other score changes.
 */
export function buildDraftV3Hybrid(): DraftQuestion[] {
  const matrix = cloneMatrix(draftV1Matrix);
  const q13 = matrix.find((entry) => entry.id === "q13");
  if (!q13) {
    throw new Error("Missing q13");
  }
  if (q13.weight !== 2) {
    throw new Error("Q13 weight must remain 2");
  }
  q13.options = [
    { id: "q13-a", scores: v(0, 4, 0, 0) }, // I notice how people are feeling
    { id: "q13-b", scores: v(0, 0, 4, 0) }, // I remember the little details
    { id: "q13-c", scores: v(4, 0, 0, 0) }, // I figure things out
    { id: "q13-d", scores: v(0, 0, 0, 4) }, // I try things
  ];
  return matrix;
}

export type DraftVariantId =
  | "v1"
  | "v2-tweaks"
  | "v2-q13-rewrite"
  | "v3-hybrid";

export const draftVariants: Record<
  DraftVariantId,
  { label: string; build: () => DraftQuestion[] }
> = {
  v1: {
    label: "Draft V1 (baseline)",
    build: () => cloneMatrix(draftV1Matrix),
  },
  "v2-tweaks": {
    label: "Draft V2 score tweaks (Q13-a, Q18-a; same wording)",
    build: buildDraftV2ScoreTweaks,
  },
  "v2-q13-rewrite": {
    label: "Draft V2 + rewritten Q13 (clearer house answers)",
    build: buildDraftV2WithRewrittenQ13,
  },
  "v3-hybrid": {
    label: "Draft V3 hybrid (V1 + Q13 rewrite; Q18-a unchanged)",
    build: buildDraftV3Hybrid,
  },
};

export type { DraftQuestion, DraftVector, HouseId, ImportanceWeight };
