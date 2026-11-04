import { describe, expect, it } from "vitest";

import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import { sortingQuizV1 } from "@/lib/sorting/quiz/v1";
import { scoreQuiz } from "@/lib/sorting/score";
import type { AnswerSelectionMap } from "@/lib/sorting/types";

function pickAll(optionIndex: 0 | 1 | 2 | 3): AnswerSelectionMap {
  return Object.fromEntries(
    sortingQuizContentV1.questions.map((question) => [
      question.id,
      question.options[optionIndex].id,
    ])
  );
}

describe("official V1 scoring used by persistence", () => {
  it("scores a complete submission without exposing incomplete-config errors", () => {
    const scored = scoreQuiz(sortingQuizV1, pickAll(0));
    expect(scored.ok).toBe(true);
    if (!scored.ok) return;

    expect(scored.value.totals).toMatchObject({
      analysts: expect.any(Number),
      diplomats: expect.any(Number),
      sentinels: expect.any(Number),
      explorers: expect.any(Number),
    });

    if (scored.value.outcome.type === "assigned") {
      expect(scored.value.needsEboardReview).toBe(false);
      expect(scored.value.outcome.house).toBeTruthy();
    } else {
      expect(scored.value.needsEboardReview).toBe(true);
      expect(scored.value.outcome.houses.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("keeps Q13 option a mapped to diplomats in the live quiz version", () => {
    const q13 = sortingQuizV1.questions.find((question) => question.id === "q13");
    expect(q13?.options[0]?.label).toBe("I notice how people are feeling");
    expect(q13?.options[0]?.scores).toEqual({
      analysts: 0,
      diplomats: 4,
      sentinels: 0,
      explorers: 0,
    });
  });
});
