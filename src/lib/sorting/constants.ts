export const HOUSE_IDS = [
  "analysts",
  "diplomats",
  "sentinels",
  "explorers",
] as const;

export const ANSWER_POINT_TOTAL = 4 as const;

export const IMPORTANCE_WEIGHTS = [0.5, 1, 1.5, 2] as const;

/** Question count is set per quiz version; this only guards against empty quizzes. */
export const MIN_QUESTIONS_PER_QUIZ = 1 as const;

export const OPTIONS_PER_QUESTION = 4 as const;
