import { describe, expect, it } from "vitest";

import { ANSWER_POINT_TOTAL, HOUSE_IDS } from "@/lib/sorting/constants";
import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import { sortingQuizV1 } from "@/lib/sorting/quiz/v1";
import { scoreQuiz } from "@/lib/sorting/score";
import { sortingQuizScoringV1 } from "@/lib/sorting/scoring/v1";
import type {
  AnswerSelectionMap,
  HouseId,
  HouseScoreVector,
  PublicQuizContent,
  QuizScoringConfig,
} from "@/lib/sorting/types";
import {
  buildQuizVersion,
  canActivateQuizVersion,
  describeIncompleteScoring,
  isQuizScoringComplete,
  validateAnswerSelections,
  validateHouseScoreVector,
  validatePublicQuizContent,
  validateQuizScoringConfig,
} from "@/lib/sorting/validate";

function vector(partial: Partial<Record<HouseId, number>>): HouseScoreVector {
  return {
    analysts: partial.analysts ?? 0,
    diplomats: partial.diplomats ?? 0,
    sentinels: partial.sentinels ?? 0,
    explorers: partial.explorers ?? 0,
  };
}

function selectAllFirstOptions(content: PublicQuizContent): AnswerSelectionMap {
  return Object.fromEntries(
    content.questions.map((question) => [question.id, question.options[0].id])
  );
}

function approvedScoring(input: {
  content: PublicQuizContent;
  /** Points for the selected option path used in tests (option index 0). */
  optionA: HouseScoreVector;
  optionB?: HouseScoreVector;
  optionC?: HouseScoreVector;
  optionD?: HouseScoreVector;
  weight?: 0.5 | 1 | 1.5 | 2;
}): QuizScoringConfig {
  const weight = input.weight ?? 1;
  const b = input.optionB ?? vector({ diplomats: ANSWER_POINT_TOTAL });
  const c = input.optionC ?? vector({ sentinels: ANSWER_POINT_TOTAL });
  const d = input.optionD ?? vector({ explorers: ANSWER_POINT_TOTAL });

  return {
    quizContentId: input.content.id,
    questions: input.content.questions.map((question) => ({
      questionId: question.id,
      importanceWeight: weight,
      options: [
        { answerOptionId: question.options[0].id, scores: input.optionA },
        { answerOptionId: question.options[1].id, scores: b },
        { answerOptionId: question.options[2].id, scores: c },
        { answerOptionId: question.options[3].id, scores: d },
      ] as const,
    })),
  };
}

describe("sorting quiz content v1", () => {
  it("has exactly 20 questions with four options each and unique ids", () => {
    const result = validatePublicQuizContent(sortingQuizContentV1);
    expect(result.ok).toBe(true);
    expect(sortingQuizContentV1.questions).toHaveLength(20);
    expect(sortingQuizContentV1.questions[0]?.prompt).toContain("$10,000");
    expect(sortingQuizContentV1.questions[19]?.options[3]?.label).toContain(
      "let’s just drive"
    );
  });
});

describe("sorting scoring config v1 (pending)", () => {
  it("aligns with content and leaves all weights/scores unapproved", () => {
    const result = validateQuizScoringConfig(
      sortingQuizContentV1,
      sortingQuizScoringV1
    );
    expect(result.ok).toBe(true);

    for (const question of sortingQuizScoringV1.questions) {
      expect(question.importanceWeight).toBeNull();
      for (const option of question.options) {
        expect(option.scores).toBeNull();
      }
    }
  });

  it("assembles a draft quiz that is incomplete and not activatable", () => {
    expect(sortingQuizV1.status).toBe("draft");
    expect(isQuizScoringComplete(sortingQuizV1)).toBe(false);
    expect(describeIncompleteScoring(sortingQuizV1).length).toBeGreaterThan(0);

    const activation = canActivateQuizVersion(sortingQuizV1);
    expect(activation.ok).toBe(false);

    const scored = scoreQuiz(sortingQuizV1, selectAllFirstOptions(sortingQuizContentV1));
    expect(scored.ok).toBe(false);
    if (!scored.ok) {
      expect(scored.error).toMatch(/incomplete scoring configuration/i);
    }
  });
});

describe("validateHouseScoreVector", () => {
  it("accepts vectors that sum to 4", () => {
    const result = validateHouseScoreVector(
      vector({ analysts: 2, diplomats: 1, sentinels: 1, explorers: 0 })
    );
    expect(result.ok).toBe(true);
  });

  it("rejects vectors that do not sum to 4", () => {
    const result = validateHouseScoreVector(
      vector({ analysts: 4, diplomats: 1, sentinels: 0, explorers: 0 })
    );
    expect(result.ok).toBe(false);
  });

  it("rejects negative scores", () => {
    const result = validateHouseScoreVector(
      vector({ analysts: 5, diplomats: -1, sentinels: 0, explorers: 0 })
    );
    expect(result.ok).toBe(false);
  });
});

describe("scoreQuiz", () => {
  it("returns a unique house assignment for a clear winner", () => {
    const scoring = approvedScoring({
      content: sortingQuizContentV1,
      optionA: vector({ analysts: ANSWER_POINT_TOTAL }),
      weight: 1,
    });
    const quizResult = buildQuizVersion({
      content: sortingQuizContentV1,
      scoring,
      status: "draft",
    });
    expect(quizResult.ok).toBe(true);
    if (!quizResult.ok) return;

    expect(isQuizScoringComplete(quizResult.value)).toBe(true);
    expect(canActivateQuizVersion(quizResult.value).ok).toBe(true);

    const selections = selectAllFirstOptions(sortingQuizContentV1);
    const scored = scoreQuiz(quizResult.value, selections);
    expect(scored.ok).toBe(true);
    if (!scored.ok) return;

    expect(scored.value.outcome).toEqual({
      type: "assigned",
      house: "analysts",
    });
    expect(scored.value.needsEboardReview).toBe(false);
    expect(scored.value.totals.analysts).toBe(20 * ANSWER_POINT_TOTAL);
    for (const house of HOUSE_IDS) {
      if (house !== "analysts") {
        expect(scored.value.totals[house]).toBe(0);
      }
    }
  });

  it("applies question importance weights", () => {
    const content: PublicQuizContent = {
      ...sortingQuizContentV1,
      questions: sortingQuizContentV1.questions.slice(0, 1),
    };
    // Bypass 20-question rule by building quiz manually for weight math unit check
    const quiz = {
      id: "weight-check",
      revision: 1,
      label: "Weight check",
      status: "draft" as const,
      questions: [
        {
          id: "q01",
          prompt: sortingQuizContentV1.questions[0]!.prompt,
          importanceWeight: 1.5 as const,
          options: [
            {
              id: "q01-a",
              label: sortingQuizContentV1.questions[0]!.options[0].label,
              scores: vector({ analysts: 2, diplomats: 2, sentinels: 0, explorers: 0 }),
            },
            {
              id: "q01-b",
              label: sortingQuizContentV1.questions[0]!.options[1].label,
              scores: vector({ diplomats: 4 }),
            },
            {
              id: "q01-c",
              label: sortingQuizContentV1.questions[0]!.options[2].label,
              scores: vector({ sentinels: 4 }),
            },
            {
              id: "q01-d",
              label: sortingQuizContentV1.questions[0]!.options[3].label,
              scores: vector({ explorers: 4 }),
            },
          ] as const,
        },
      ],
    };

    void content;
    const scored = scoreQuiz(quiz, { q01: "q01-a" });
    expect(scored.ok).toBe(true);
    if (!scored.ok) return;
    expect(scored.value.totals.analysts).toBe(3);
    expect(scored.value.totals.diplomats).toBe(3);
    expect(scored.value.needsEboardReview).toBe(true);
    expect(scored.value.outcome).toEqual({
      type: "tie",
      houses: ["analysts", "diplomats"],
    });
  });

  it("flags exact multi-house ties for e-board review", () => {
    const scoring = approvedScoring({
      content: sortingQuizContentV1,
      optionA: vector({
        analysts: 2,
        diplomats: 2,
        sentinels: 0,
        explorers: 0,
      }),
      weight: 1,
    });
    const quizResult = buildQuizVersion({
      content: sortingQuizContentV1,
      scoring,
    });
    expect(quizResult.ok).toBe(true);
    if (!quizResult.ok) return;

    const scored = scoreQuiz(
      quizResult.value,
      selectAllFirstOptions(sortingQuizContentV1)
    );
    expect(scored.ok).toBe(true);
    if (!scored.ok) return;

    expect(scored.value.outcome.type).toBe("tie");
    expect(scored.value.needsEboardReview).toBe(true);
    if (scored.value.outcome.type === "tie") {
      expect([...scored.value.outcome.houses]).toEqual([
        "analysts",
        "diplomats",
      ]);
    }
    expect(scored.value.totals.analysts).toBe(scored.value.totals.diplomats);
  });

  it("rejects missing or invalid selections", () => {
    const scoring = approvedScoring({
      content: sortingQuizContentV1,
      optionA: vector({ explorers: ANSWER_POINT_TOTAL }),
    });
    const quizResult = buildQuizVersion({
      content: sortingQuizContentV1,
      scoring,
    });
    expect(quizResult.ok).toBe(true);
    if (!quizResult.ok) return;

    const missing = validateAnswerSelections(quizResult.value, {
      q01: "q01-a",
    });
    expect(missing.ok).toBe(false);

    const invalid = scoreQuiz(quizResult.value, {
      ...selectAllFirstOptions(sortingQuizContentV1),
      q01: "not-a-real-option",
    });
    expect(invalid.ok).toBe(false);
  });
});
