"use server";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import {
  sortingSubmissionSchema,
  type SortingSubmissionData,
} from "@/lib/validations/sorting";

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

/**
 * Phase 2 stub: validates identity + answers against public quiz content.
 * Does not score or reveal a house. Persistence arrives in Phase 3.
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

  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    quizContentId: formData.get("quizContentId") ?? sortingQuizContentV1.id,
    answers: answersRaw,
  };

  const parsed = sortingSubmissionSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      success: false,
      message: "Please fix the errors below.",
      errors: flattenFieldErrors(fieldErrors),
    };
  }

  const data: SortingSubmissionData = parsed.data;

  // Phase 3 will persist + score server-side. No house is returned here.
  console.info("Sorting quiz submission (persistence not configured):", {
    quizContentId: data.quizContentId,
    name: data.name,
    email: data.email,
    answeredCount: Object.keys(data.answers).length,
  });

  return {
    success: true,
    message:
      "You're in. Your house will be revealed at the sorting ceremony. Hang tight.",
  };
}
