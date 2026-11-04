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
 * Falls back to default V1 content when Supabase is unset (local UI only).
 */
export async function getActiveSortingQuiz(): Promise<{
  cycle: ActiveSortingCycle | null;
  content: PublicQuizContent;
  open: boolean;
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

  const content =
    getPublicQuizContent(cycle.quiz_version_id) ?? fallbackContent;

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
