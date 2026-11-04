import { z } from "zod";

import {
  getPublicQuizContent,
  isRegisteredQuizVersionId,
} from "@/lib/sorting/content-catalog";
import type { PublicQuizContent } from "@/lib/sorting/types";

export const sortingIdentitySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name is too long."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email.")
    .max(200, "Email is too long.")
    .transform((value) => value.toLowerCase()),
});

export type SortingIdentityData = z.infer<typeof sortingIdentitySchema>;

export type SortingSubmissionData = {
  name: string;
  email: string;
  quizContentId: string;
  answers: Record<string, string>;
};

export type SortingParseFailure = {
  success: false;
  fieldErrors: Record<string, string[] | undefined>;
};

export type SortingParseSuccess = {
  success: true;
  data: SortingSubmissionData;
  content: PublicQuizContent;
};

export function createSortingAnswersSchema(content: PublicQuizContent) {
  const questionIds = content.questions.map((q) => q.id);
  const answerIdsByQuestion = Object.fromEntries(
    content.questions.map((question) => [
      question.id,
      question.options.map((option) => option.id),
    ])
  ) as Record<string, string[]>;

  return z.record(z.string(), z.string()).superRefine((answers, ctx) => {
    for (const questionId of questionIds) {
      const selected = answers[questionId];
      if (!selected) {
        ctx.addIssue({
          code: "custom",
          message: `Missing answer for ${questionId}.`,
          path: [questionId],
        });
        continue;
      }
      const allowed = answerIdsByQuestion[questionId] ?? [];
      if (!allowed.includes(selected)) {
        ctx.addIssue({
          code: "custom",
          message: `Invalid answer for ${questionId}.`,
          path: [questionId],
        });
      }
    }

    for (const questionId of Object.keys(answers)) {
      if (!questionIds.includes(questionId)) {
        ctx.addIssue({
          code: "custom",
          message: `Unknown question ${questionId}.`,
          path: [questionId],
        });
      }
    }
  });
}

export function createSortingSubmissionSchema(content: PublicQuizContent) {
  return sortingIdentitySchema.extend({
    quizContentId: z.literal(content.id),
    answers: createSortingAnswersSchema(content),
  });
}

export function parseSortingSubmission(
  raw: unknown
): SortingParseSuccess | SortingParseFailure {
  const quizContentId =
    raw &&
    typeof raw === "object" &&
    "quizContentId" in raw &&
    typeof (raw as { quizContentId: unknown }).quizContentId === "string"
      ? (raw as { quizContentId: string }).quizContentId
      : null;

  if (!quizContentId || !isRegisteredQuizVersionId(quizContentId)) {
    return {
      success: false,
      fieldErrors: {
        quizContentId: ["Unknown or unsupported quiz version."],
      },
    };
  }

  const content = getPublicQuizContent(quizContentId);
  if (!content) {
    return {
      success: false,
      fieldErrors: {
        quizContentId: ["Quiz content missing for version."],
      },
    };
  }

  const parsed = createSortingSubmissionSchema(content).safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  return {
    success: true,
    data: parsed.data,
    content,
  };
}
