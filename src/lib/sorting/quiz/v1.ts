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
 * Assembled 2026-v1 quiz (draft). Scoring weights/vectors are pending approval.
 * Server-only — do not import from client components.
 */
export const sortingQuizV1: QuizVersion = assembled.value;
