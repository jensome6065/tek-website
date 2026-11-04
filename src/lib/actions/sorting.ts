"use server";

import { getAssembledQuizVersion } from "@/lib/sorting/quiz-registry";
import { persistSortingSubmission } from "@/lib/sorting/persist";
import { scoreQuiz } from "@/lib/sorting/score";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { parseSortingSubmission } from "@/lib/validations/sorting";

export type SortingActionState = {
  success: boolean;
  message: string;
  errors?: {
    name?: string[];
    email?: string[];
    answers?: string[];
    form?: string[];
  };
};

function flattenFieldErrors(
  fieldErrors: Record<string, string[] | undefined>
): SortingActionState["errors"] {
  const errors: SortingActionState["errors"] = {};

  if (fieldErrors.name?.length) errors.name = fieldErrors.name;
  if (fieldErrors.email?.length) errors.email = fieldErrors.email;
  if (fieldErrors.answers?.length) errors.answers = fieldErrors.answers;
  if (fieldErrors.quizContentId?.length) {
    errors.form = fieldErrors.quizContentId;
  }

  return Object.keys(errors).length > 0 ? errors : undefined;
}

const successMessage =
  "You're in. Your house will be revealed at the sorting ceremony. Hang tight.";

/**
 * Validates answers, scores with the submitted quiz version, and persists.
 * Never returns house assignment to the client.
 */
export async function submitSortingQuiz(
  _prevState: SortingActionState,
  formData: FormData
): Promise<SortingActionState> {
  let answersRaw: unknown = {};
  const answersField = formData.get("answers");
  if (typeof answersField === "string" && answersField.length > 0) {
    try {
      answersRaw = JSON.parse(answersField);
    } catch {
      return {
        success: false,
        message: "Something went wrong with your answers. Please try again.",
        errors: { answers: ["Answers could not be read."] },
      };
    }
  }

  const parsed = parseSortingSubmission({
    name: formData.get("name"),
    email: formData.get("email"),
    quizContentId: formData.get("quizContentId"),
    answers: answersRaw,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the errors below.",
      errors: flattenFieldErrors(parsed.fieldErrors),
    };
  }

  const { data } = parsed;
  const quiz = getAssembledQuizVersion(data.quizContentId);

  if (!quiz) {
    return {
      success: false,
      message: "This quiz version is unavailable.",
      errors: { form: ["Unsupported quiz version."] },
    };
  }

  const scored = scoreQuiz(quiz, data.answers);
  if (!scored.ok) {
    return {
      success: false,
      message: "We could not score your quiz. Please try again.",
      errors: { form: [scored.error] },
    };
  }

  const supabase = createSupabaseAdminClient();

  if (!supabase) {
    console.info("Sorting quiz submission (Supabase not configured):", {
      quizContentId: data.quizContentId,
      name: data.name,
      email: data.email,
      answeredCount: Object.keys(data.answers).length,
      needsEboardReview: scored.value.needsEboardReview,
      outcomeType: scored.value.outcome.type,
      house:
        scored.value.outcome.type === "assigned"
          ? scored.value.outcome.house
          : null,
      tiedHouses:
        scored.value.outcome.type === "tie"
          ? scored.value.outcome.houses
          : [],
    });

    return {
      success: true,
      message: successMessage,
    };
  }

  const persisted = await persistSortingSubmission({
    supabase,
    data,
    scoring: scored.value,
  });

  if (!persisted.ok) {
    if (persisted.code === "duplicate") {
      return {
        success: false,
        message: persisted.error,
        errors: {
          email: ["This email already has a submission for this sorting."],
        },
      };
    }

    if (
      persisted.code === "no_open_cycle" ||
      persisted.code === "version_mismatch"
    ) {
      return {
        success: false,
        message: persisted.error,
        errors: { form: [persisted.error] },
      };
    }

    console.error("Sorting persistence failed:", persisted.error);
    return {
      success: false,
      message: "Something went wrong saving your sorting. Please try again.",
      errors: { form: ["Storage error."] },
    };
  }

  return {
    success: true,
    message: successMessage,
  };
}
