import "server-only";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import { sortingQuizScoringV1 } from "@/lib/sorting/scoring/v1";
import type { QuizVersion } from "@/lib/sorting/types";
import { buildQuizVersion } from "@/lib/sorting/validate";

const assembled = buildQuizVersion({
  content: sortingQuizContentV1,
  scoring: sortingQuizScoringV1,
  status: "draft",
});

if (!assembled.ok) {
  throw new Error(`Failed to assemble sorting quiz 2026-v1: ${assembled.error}`);
}

/**
 * Assembled Quiz Version 1 (id `2026-v1`, Draft V3 Hybrid scoring).
 * Scoring is complete and approved. Status remains `draft` until a sorting
 * cycle activates it in a later phase.
 *
 * Server-only: do not import from client components.
 * Do not mutate this version after real submissions; create a new version.
 */
export const sortingQuizV1: QuizVersion = assembled.value;
