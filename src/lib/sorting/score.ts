import "server-only";

import { HOUSE_IDS } from "@/lib/sorting/constants";
import type {
  AnswerSelectionMap,
  HouseId,
  QuizVersion,
  ScoringOutcome,
  ScoringResult,
  SortingResult,
} from "@/lib/sorting/types";
import {
  canActivateQuizVersion,
  describeIncompleteScoring,
  emptyHouseTotals,
  isQuizScoringComplete,
  validateAnswerSelections,
} from "@/lib/sorting/validate";

function err(error: string): SortingResult<never> {
  return { ok: false, error };
}

function ok<T>(value: T): SortingResult<T> {
  return { ok: true, value };
}

function outcomeFromTotals(
  totals: ScoringResult["totals"]
): ScoringOutcome {
  const max = Math.max(...HOUSE_IDS.map((house) => totals[house]));
  const leaders = HOUSE_IDS.filter((house) => totals[house] === max);

  if (leaders.length === 1) {
    return { type: "assigned", house: leaders[0]! };
  }

  return { type: "tie", houses: leaders };
}

/**
 * Server-side weighted scoring.
 * Requires a fully approved scoring configuration (all weights + vectors set).
 */
export function scoreQuiz(
  quiz: QuizVersion,
  selections: AnswerSelectionMap
): SortingResult<ScoringResult> {
  if (!isQuizScoringComplete(quiz)) {
    const pending = describeIncompleteScoring(quiz);
    return err(
      `Cannot score quiz with incomplete scoring configuration. ${pending[0] ?? ""}`.trim()
    );
  }

  const selectionResult = validateAnswerSelections(quiz, selections);
  if (!selectionResult.ok) {
    return selectionResult;
  }

  const totals = emptyHouseTotals();

  for (const question of quiz.questions) {
    const weight = question.importanceWeight;
    if (weight === null) {
      return err(`Question "${question.id}" importance weight is pending.`);
    }

    const selectedId = selections[question.id]!;
    const option = question.options.find((entry) => entry.id === selectedId);
    if (!option || option.scores === null) {
      return err(`Answer "${selectedId}" is missing an approved score vector.`);
    }

    for (const house of HOUSE_IDS) {
      totals[house] += option.scores[house] * weight;
    }
  }

  const outcome = outcomeFromTotals(totals);

  return ok({
    totals,
    outcome,
    needsEboardReview: outcome.type === "tie",
  });
}

export function assertQuizActivatable(
  quiz: QuizVersion
): SortingResult<true> {
  return canActivateQuizVersion(quiz);
}

export type { HouseId, ScoringResult };
