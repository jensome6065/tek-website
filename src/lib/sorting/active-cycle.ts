import "server-only";

import {
  DEFAULT_QUIZ_VERSION_ID,
  getPublicQuizContent,
} from "@/lib/sorting/content-catalog";
import type { PublicQuizContent } from "@/lib/sorting/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type ActiveSortingCycle = {
  id: string;
  label: string;
  quizVersionId: string;
  content: PublicQuizContent;
};

/**
 * Open cycle + public quiz content for the participant quiz page.
 * Falls back to the default version's content when Supabase is unset
 * (local UI only).
 */
export async function getActiveSortingQuiz(): Promise<{
  cycle: ActiveSortingCycle | null;
  content: PublicQuizContent;
  open: boolean;
  /**
   * Set when a cycle is open but its quiz version isn't in this build (e.g.
   * a retired version). The quiz must not run: submissions would be
   * rejected at the end with a version mismatch.
   */
  unsupportedVersion?: string;
}> {
  const fallbackContent = getPublicQuizContent(DEFAULT_QUIZ_VERSION_ID)!;
  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    return {
      cycle: null,
      content: fallbackContent,
      open: true,
    };
  }

  const { data: cycle } = await supabase
    .from("sorting_cycles")
    .select("id, label, quiz_version_id, status")
    .eq("status", "open")
    .maybeSingle();

  if (!cycle) {
    return {
      cycle: null,
      content: fallbackContent,
      open: false,
    };
  }

  const content = getPublicQuizContent(cycle.quiz_version_id);
  if (!content) {
    console.error(
      `Open sorting cycle ${cycle.id} uses quiz version "${cycle.quiz_version_id}", which this build does not include. Open a new cycle in /sorting/admin.`
    );
    return {
      cycle: null,
      content: fallbackContent,
      open: false,
      unsupportedVersion: cycle.quiz_version_id,
    };
  }

  return {
    cycle: {
      id: cycle.id,
      label: cycle.label,
      quizVersionId: cycle.quiz_version_id,
      content,
    },
    content,
    open: true,
  };
}
