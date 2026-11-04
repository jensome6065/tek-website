import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { HouseId, ScoringResult } from "@/lib/sorting/types";
import type { SortingSubmissionData } from "@/lib/validations/sorting";

export type PersistSortingResult =
  | { ok: true; submissionId: string }
  | {
      ok: false;
      code:
        | "duplicate"
        | "no_open_cycle"
        | "version_mismatch"
        | "storage_error";
      error: string;
    };

type OpenCycleRow = {
  id: string;
  status: string;
  quiz_version_id: string;
};

export async function persistSortingSubmission(input: {
  supabase: SupabaseClient;
  data: SortingSubmissionData;
  scoring: ScoringResult;
}): Promise<PersistSortingResult> {
  const { supabase, data, scoring } = input;

  const { data: cycle, error: cycleError } = await supabase
    .from("sorting_cycles")
    .select("id, status, quiz_version_id")
    .eq("status", "open")
    .maybeSingle<OpenCycleRow>();

  if (cycleError) {
    return {
      ok: false,
      code: "storage_error",
      error: cycleError.message,
    };
  }

  if (!cycle) {
    return {
      ok: false,
      code: "no_open_cycle",
      error: "Sorting is not open right now.",
    };
  }

  if (cycle.quiz_version_id !== data.quizContentId) {
    return {
      ok: false,
      code: "version_mismatch",
      error:
        "This quiz version is not active for the open sorting cycle. Refresh and try again.",
    };
  }

  const { data: submission, error: submissionError } = await supabase
    .from("sorting_submissions")
    .insert({
      cycle_id: cycle.id,
      quiz_version_id: cycle.quiz_version_id,
      name: data.name,
      email: data.email,
    })
    .select("id")
    .single<{ id: string }>();

  if (submissionError) {
    if (submissionError.code === "23505") {
      return {
        ok: false,
        code: "duplicate",
        error: "You already submitted for this sorting.",
      };
    }
    return {
      ok: false,
      code: "storage_error",
      error: submissionError.message,
    };
  }

  const answerRows = Object.entries(data.answers).map(
    ([questionId, answerOptionId]) => ({
      submission_id: submission.id,
      question_id: questionId,
      answer_option_id: answerOptionId,
    })
  );

  const { error: answersError } = await supabase
    .from("sorting_submission_answers")
    .insert(answerRows);

  if (answersError) {
    await supabase.from("sorting_submissions").delete().eq("id", submission.id);
    return {
      ok: false,
      code: "storage_error",
      error: answersError.message,
    };
  }

  const assignmentPayload: {
    submission_id: string;
    house: HouseId | null;
    tied_houses: string[];
    totals: ScoringResult["totals"];
    status: "provisional" | "needs_review";
  } =
    scoring.outcome.type === "assigned"
      ? {
          submission_id: submission.id,
          house: scoring.outcome.house,
          tied_houses: [],
          totals: scoring.totals,
          status: "provisional",
        }
      : {
          submission_id: submission.id,
          house: null,
          tied_houses: [...scoring.outcome.houses],
          totals: scoring.totals,
          status: "needs_review",
        };

  const { error: assignmentError } = await supabase
    .from("sorting_house_assignments")
    .insert(assignmentPayload);

  if (assignmentError) {
    await supabase.from("sorting_submissions").delete().eq("id", submission.id);
    return {
      ok: false,
      code: "storage_error",
      error: assignmentError.message,
    };
  }

  return { ok: true, submissionId: submission.id };
}
