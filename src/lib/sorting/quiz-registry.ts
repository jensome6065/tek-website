import "server-only";

import {
  DEFAULT_QUIZ_VERSION_ID,
  isRegisteredQuizVersionId,
  type RegisteredQuizVersionId,
} from "@/lib/sorting/content-catalog";
import { sortingQuizV1 } from "@/lib/sorting/quiz/v1";
import { sortingQuizV2 } from "@/lib/sorting/quiz/v2";
import type { QuizVersion } from "@/lib/sorting/types";

const ASSEMBLED_BY_VERSION: Record<RegisteredQuizVersionId, QuizVersion> = {
  "2026-v1": sortingQuizV1,
  "2026-v2": sortingQuizV2,
};

/**
 * Server-only assembled quizzes (content + scoring).
 * Never import from client components.
 */
export function getAssembledQuizVersion(
  versionId: string
): QuizVersion | null {
  if (!isRegisteredQuizVersionId(versionId)) return null;
  return ASSEMBLED_BY_VERSION[versionId] ?? null;
}

export function getDefaultAssembledQuizVersion(): QuizVersion {
  return ASSEMBLED_BY_VERSION[DEFAULT_QUIZ_VERSION_ID];
}
