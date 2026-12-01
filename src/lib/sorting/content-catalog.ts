import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import { sortingQuizContentV2 } from "@/lib/sorting/content/v2";
import type { PublicQuizContent } from "@/lib/sorting/types";

/**
 * Client-safe registry of public quiz wording by version id.
 * Add new years here (and matching scoring/quiz modules) instead of editing V1.
 */
export const PUBLIC_QUIZ_BY_VERSION = {
  "2026-v1": sortingQuizContentV1,
  "2026-v2": sortingQuizContentV2,
} as const;

export type RegisteredQuizVersionId = keyof typeof PUBLIC_QUIZ_BY_VERSION;

export const DEFAULT_QUIZ_VERSION_ID: RegisteredQuizVersionId = "2026-v2";

export function isRegisteredQuizVersionId(
  value: string
): value is RegisteredQuizVersionId {
  return value in PUBLIC_QUIZ_BY_VERSION;
}

export function getPublicQuizContent(
  versionId: string
): PublicQuizContent | null {
  if (!isRegisteredQuizVersionId(versionId)) return null;
  return PUBLIC_QUIZ_BY_VERSION[versionId];
}

export function listRegisteredQuizVersions(): {
  id: RegisteredQuizVersionId;
  label: string;
  revision: number;
}[] {
  return Object.values(PUBLIC_QUIZ_BY_VERSION).map((content) => ({
    id: content.id as RegisteredQuizVersionId,
    label: content.label,
    revision: content.revision,
  }));
}
