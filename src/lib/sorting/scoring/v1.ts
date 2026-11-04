import "server-only";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import type {
  HouseScoreVector,
  ImportanceWeight,
  QuestionScoreConfig,
  QuizScoringConfig,
} from "@/lib/sorting/types";

/**
 * Official Quiz Version 1 scoring (Draft V3 Hybrid).
 *
 * Based on Draft V1 weights/vectors with approved Q13 rewrite:
 *   q13-a Diplomats 4, q13-b Sentinels 4, q13-c Analysts 4, q13-d Explorers 4
 * Q18-a remains V1: A0 D1 S3 E0.
 *
 * Server-only: do not import from client components.
 * After real submissions exist, do not mutate this file in place.
 * Ship wording/weight/vector changes as a new quiz version instead.
 */

function scores(
  analysts: number,
  diplomats: number,
  sentinels: number,
  explorers: number
): HouseScoreVector {
  return { analysts, diplomats, sentinels, explorers };
}

function question(
  questionId: string,
  importanceWeight: ImportanceWeight,
  optionScores: [
    HouseScoreVector,
    HouseScoreVector,
    HouseScoreVector,
    HouseScoreVector,
  ]
): QuestionScoreConfig {
  const contentQuestion = sortingQuizContentV1.questions.find(
    (entry) => entry.id === questionId
  );
  if (!contentQuestion) {
    throw new Error(`Missing public content for ${questionId}`);
  }

  return {
    questionId,
    importanceWeight,
    options: [
      {
        answerOptionId: contentQuestion.options[0].id,
        scores: optionScores[0],
      },
      {
        answerOptionId: contentQuestion.options[1].id,
        scores: optionScores[1],
      },
      {
        answerOptionId: contentQuestion.options[2].id,
        scores: optionScores[2],
      },
      {
        answerOptionId: contentQuestion.options[3].id,
        scores: optionScores[3],
      },
    ],
  };
}

export const sortingQuizScoringV1: QuizScoringConfig = {
  quizContentId: sortingQuizContentV1.id,
  questions: [
    question("q01", 1, [
      scores(1, 0, 3, 0),
      scores(0, 3, 1, 0),
      scores(0, 0, 0, 4),
      scores(3, 0, 1, 0),
    ]),
    question("q02", 0.5, [
      scores(2, 0, 2, 0),
      scores(0, 4, 0, 0),
      scores(1, 0, 3, 0),
      scores(2, 0, 0, 2),
    ]),
    question("q03", 1.5, [
      scores(0, 0, 0, 4),
      scores(0, 4, 0, 0),
      scores(4, 0, 0, 0),
      scores(1, 0, 3, 0),
    ]),
    question("q04", 1, [
      scores(3, 0, 1, 0),
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
      scores(0, 1, 0, 3),
    ]),
    question("q05", 1.5, [
      scores(4, 0, 0, 0),
      scores(0, 3, 1, 0),
      scores(1, 0, 3, 0),
      scores(0, 0, 0, 4),
    ]),
    question("q06", 0.5, [
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
    ]),
    question("q07", 1, [
      scores(1, 1, 0, 2),
      scores(0, 4, 0, 0),
      scores(0, 0, 3, 1),
      scores(2, 0, 0, 2),
    ]),
    question("q08", 1.5, [
      scores(1, 0, 3, 0),
      scores(0, 1, 0, 3),
      scores(3, 0, 1, 0),
      scores(0, 4, 0, 0),
    ]),
    question("q09", 0.5, [
      scores(1, 1, 0, 2),
      scores(3, 1, 0, 0),
      scores(0, 2, 0, 2),
      scores(1, 2, 0, 1),
    ]),
    question("q10", 1, [
      scores(0, 0, 1, 3),
      scores(0, 1, 3, 0),
      scores(3, 0, 1, 0),
      scores(1, 1, 1, 1),
    ]),
    question("q11", 0.5, [
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
    ]),
    question("q12", 2, [
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
    ]),
    question("q13", 2, [
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
    ]),
    question("q14", 0.5, [
      scores(3, 0, 0, 1),
      scores(3, 0, 1, 0),
      scores(0, 1, 3, 0),
      scores(0, 3, 1, 0),
    ]),
    question("q15", 1.5, [
      scores(0, 4, 0, 0),
      scores(3, 0, 1, 0),
      scores(1, 0, 3, 0),
      scores(0, 0, 0, 4),
    ]),
    question("q16", 2, [
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
    ]),
    question("q17", 2, [
      scores(0, 0, 1, 3),
      scores(0, 3, 1, 0),
      scores(1, 0, 3, 0),
      scores(4, 0, 0, 0),
    ]),
    question("q18", 2, [
      scores(0, 1, 3, 0),
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
      scores(0, 4, 0, 0),
    ]),
    question("q19", 0.5, [
      scores(1, 1, 2, 0),
      scores(1, 1, 0, 2),
      scores(1, 0, 3, 0),
      scores(0, 3, 1, 0),
    ]),
    question("q20", 1, [
      scores(0, 3, 1, 0),
      scores(3, 0, 0, 1),
      scores(0, 1, 3, 0),
      scores(0, 0, 0, 4),
    ]),
  ],
};
