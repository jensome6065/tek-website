import { describe, expect, it } from "vitest";

import { HOUSE_IDS } from "@/lib/sorting/constants";
import { sortingQuizContentV2 } from "@/lib/sorting/content/v2";
import { sortingQuizV2 } from "@/lib/sorting/quiz/v2";
import { scoreQuiz } from "@/lib/sorting/score";
import type { AnswerSelectionMap, HouseId } from "@/lib/sorting/types";
import {
  canActivateQuizVersion,
  validateHouseScoreVector,
  validatePublicQuizContent,
} from "@/lib/sorting/validate";

/** Picks, for every question, the option that gives `house` the most points. */
function pureAnswers(house: HouseId): AnswerSelectionMap {
  return Object.fromEntries(
    sortingQuizV2.questions.map((question) => {
      const best = question.options.reduce((top, option) =>
        option.scores![house] > top.scores![house] ? option : top
      );
      return [question.id, best.id];
    })
  );
}

describe("sorting quiz content v2", () => {
  it("has 15 valid questions with four options each", () => {
    expect(validatePublicQuizContent(sortingQuizContentV2).ok).toBe(true);
    expect(sortingQuizContentV2.id).toBe("2026-v2");
    expect(sortingQuizContentV2.questions).toHaveLength(15);
  });

  it("uses all-lowercase prompts and options", () => {
    for (const question of sortingQuizContentV2.questions) {
      expect(question.prompt).toBe(question.prompt.toLowerCase());
      for (const option of question.options) {
        expect(option.label).toBe(option.label.toLowerCase());
      }
    }
  });

  it("does not expose scoring on public content", () => {
    const serialized = JSON.stringify(sortingQuizContentV2);
    expect(serialized).not.toContain("importanceWeight");
    expect(serialized).not.toContain("scores");
  });
});

describe("sorting scoring v2", () => {
  it("assembles a complete, activatable quiz with valid vectors", () => {
    expect(canActivateQuizVersion(sortingQuizV2).ok).toBe(true);
    for (const question of sortingQuizV2.questions) {
      for (const option of question.options) {
        expect(validateHouseScoreVector(option.scores!).ok).toBe(true);
      }
    }
  });

  it.each(HOUSE_IDS)("sorts a pure %s respondent into that house", (house) => {
    const scored = scoreQuiz(sortingQuizV2, pureAnswers(house));
    expect(scored.ok).toBe(true);
    if (!scored.ok) return;
    expect(scored.value.outcome).toEqual({ type: "assigned", house });
  });

  it("keeps expected house totals balanced for random answers", () => {
    const expected = Object.fromEntries(HOUSE_IDS.map((house) => [house, 0]));
    for (const question of sortingQuizV2.questions) {
      for (const house of HOUSE_IDS) {
        const avg =
          question.options.reduce((sum, option) => sum + option.scores![house], 0) /
          question.options.length;
        expected[house]! += avg * question.importanceWeight!;
      }
    }
    const values = Object.values(expected);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(0.5);
  });
});
