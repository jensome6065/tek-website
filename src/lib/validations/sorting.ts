import { z } from "zod";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";

const questionIds = sortingQuizContentV1.questions.map((q) => q.id);
const answerIdsByQuestion = Object.fromEntries(
  sortingQuizContentV1.questions.map((question) => [
    question.id,
    question.options.map((option) => option.id),
  ])
) as Record<string, string[]>;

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

export const sortingAnswersSchema = z
  .record(z.string(), z.string())
  .superRefine((answers, ctx) => {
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

export const sortingSubmissionSchema = sortingIdentitySchema.extend({
  quizContentId: z.literal(sortingQuizContentV1.id),
  answers: sortingAnswersSchema,
});

export type SortingIdentityData = z.infer<typeof sortingIdentitySchema>;
export type SortingSubmissionData = z.infer<typeof sortingSubmissionSchema>;
