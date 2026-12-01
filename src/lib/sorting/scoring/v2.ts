import "server-only";

import { sortingQuizContentV2 } from "@/lib/sorting/content/v2";
import type {
  HouseScoreVector,
  ImportanceWeight,
  QuestionScoreConfig,
  QuizScoringConfig,
} from "@/lib/sorting/types";

/**
 * Quiz Version 2 scoring (`2026-v2`).
 *
 * Vectors are (analysts, diplomats, sentinels, explorers) and each sums to 4.
 * House intent:
 *   analysts  – mastery, competence, achievement, results, recognition
 *   diplomats – meaning, empathy, fairness, care (not sociability)
 *   sentinels – stability, responsibility, tradition, order, loyalty
 *   explorers – freedom, novelty, experience, spontaneity
 *
 * Weights: 2 = core-values question with one clean answer per house,
 * 1.5 = strong signal, 1 = moderate, 0.5 = joke/filler.
 *
 * Server-only: do not import from client components.
 * After real submissions exist, do not mutate this file in place.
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
  const contentQuestion = sortingQuizContentV2.questions.find(
    (entry) => entry.id === questionId
  );
  if (!contentQuestion) {
    throw new Error(`Missing public content for ${questionId}`);
  }

  return {
    questionId,
    importanceWeight,
    options: [
      { answerOptionId: contentQuestion.options[0].id, scores: optionScores[0] },
      { answerOptionId: contentQuestion.options[1].id, scores: optionScores[1] },
      { answerOptionId: contentQuestion.options[2].id, scores: optionScores[2] },
      { answerOptionId: contentQuestion.options[3].id, scores: optionScores[3] },
    ],
  };
}

export const sortingQuizScoringV2: QuizScoringConfig = {
  quizContentId: sortingQuizContentV2.id,
  questions: [
    // $10k/month: save+provide | dream job | travel | jet/mansion/boujee
    question("q01", 1.5, [
      scores(0, 2, 2, 0),
      scores(3, 1, 0, 0),
      scores(0, 0, 0, 4),
      scores(1, 0, 0, 3),
    ]),
    // birks with socks: filler
    question("q02", 0.5, [
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
    ]),
    // cult: for the plot | if friends are in it | if i ran it | never
    question("q03", 1, [
      scores(0, 0, 0, 4),
      scores(0, 3, 1, 0),
      scores(4, 0, 0, 0),
      scores(0, 0, 4, 0),
    ]),
    // enjoy most: long conversation | planned day | exploring | winning
    question("q04", 2, [
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
      scores(0, 0, 0, 4),
      scores(4, 0, 0, 0),
    ]),
    // deserted island: needoh | bitcoin | newborn baby | toilet paper
    question("q05", 0.5, [
      scores(0, 1, 0, 3),
      scores(3, 0, 0, 1),
      scores(0, 3, 1, 0),
      scores(1, 0, 3, 0),
    ]),
    // toxic trait: always right | say yes | done a certain way | bored
    question("q06", 1.5, [
      scores(4, 0, 0, 0),
      scores(0, 3, 1, 0),
      scores(0, 0, 4, 0),
      scores(0, 0, 0, 4),
    ]),
    // attracted to: remembers favorites | competitive | charger+snacks | side quests
    question("q07", 1, [
      scores(0, 3, 1, 0),
      scores(3, 0, 0, 1),
      scores(0, 1, 3, 0),
      scores(0, 0, 0, 4),
    ]),
    // fight 100 of something: filler
    question("q08", 0.5, [
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
      scores(1, 1, 1, 1),
    ]),
    // friend role: planner | joker | genius | therapist
    question("q09", 1.5, [
      scores(1, 0, 3, 0),
      scores(0, 2, 0, 2),
      scores(4, 0, 0, 0),
      scores(0, 4, 0, 0),
    ]),
    // bothers most: wasted potential | being stuck | unkindness | mess
    question("q10", 2, [
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
      scores(0, 4, 0, 0),
      scores(0, 0, 4, 0),
    ]),
    // ask someone out: don't | text and wing it | whole plan | mutual friend
    question("q11", 0.5, [
      scores(1, 1, 2, 0),
      scores(0, 1, 0, 3),
      scores(1, 0, 3, 0),
      scores(0, 2, 2, 0),
    ]),
    // first impression: friends+socials | talk+intelligence | look+dress+music | demeanor
    question("q12", 0.5, [
      scores(0, 2, 2, 0),
      scores(3, 1, 0, 0),
      scores(0, 1, 0, 3),
      scores(0, 3, 0, 1),
    ]),
    // think most about: present | past | future | all of it
    question("q13", 1, [
      scores(0, 0, 0, 4),
      scores(0, 1, 3, 0),
      scores(2, 1, 1, 0),
      scores(1, 1, 1, 1),
    ]),
    // superior to average: obviously | in some aspects | average | no
    question("q14", 1, [
      scores(3, 0, 0, 1),
      scores(3, 0, 1, 0),
      scores(0, 1, 3, 0),
      scores(0, 4, 0, 0),
    ]),
    // rather be: trusted | respected | free | loved
    question("q15", 2, [
      scores(0, 0, 4, 0),
      scores(4, 0, 0, 0),
      scores(0, 0, 0, 4),
      scores(0, 4, 0, 0),
    ]),
  ],
};
