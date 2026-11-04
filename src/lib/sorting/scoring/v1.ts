import "server-only";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import type {
  PublicQuestion,
  QuestionScoreConfig,
  QuizScoringConfig,
} from "@/lib/sorting/types";

function pendingQuestionConfig(question: PublicQuestion): QuestionScoreConfig {
  const [a, b, c, d] = question.options;
  return {
    questionId: question.id,
    /** Pending e-board approval — do not invent weights. */
    importanceWeight: null,
    options: [
      { answerOptionId: a.id, scores: null },
      { answerOptionId: b.id, scores: null },
      { answerOptionId: c.id, scores: null },
      { answerOptionId: d.id, scores: null },
    ],
  };
}

/**
 * Private scoring configuration for 2026-v1.
 * All importance weights and answer score vectors are unapproved (null).
 * Do not import this module from client components.
 */
export const sortingQuizScoringV1: QuizScoringConfig = {
  quizContentId: sortingQuizContentV1.id,
  questions: sortingQuizContentV1.questions.map(pendingQuestionConfig),
};
