import "server-only";

import { sortingQuizContentV2 } from "@/lib/sorting/content/v2";
import { sortingQuizScoringV2 } from "@/lib/sorting/scoring/v2";
import type { QuizVersion } from "@/lib/sorting/types";
import { buildQuizVersion } from "@/lib/sorting/validate";

const assembled = buildQuizVersion({
  content: sortingQuizContentV2,
  scoring: sortingQuizScoringV2,
  status: "draft",
});

if (!assembled.ok) {
  throw new Error(`Failed to assemble sorting quiz 2026-v2: ${assembled.error}`);
}

/**
 * Assembled Quiz Version 2 (id `2026-v2`, 15 lowercase questions).
 * Server-only: do not import from client components.
 * Do not mutate this version after real submissions; create a new version.
 */
export const sortingQuizV2: QuizVersion = assembled.value;
