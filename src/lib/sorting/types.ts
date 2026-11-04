import {
  HOUSE_IDS,
  IMPORTANCE_WEIGHTS,
} from "@/lib/sorting/constants";

export type HouseId = (typeof HOUSE_IDS)[number];

export type ImportanceWeight = (typeof IMPORTANCE_WEIGHTS)[number];

/** Points one answer option distributes across houses (must sum to 4 when approved). */
export type HouseScoreVector = Record<HouseId, number>;

export type QuestionId = string;
export type AnswerOptionId = string;

/** Client-safe answer label (no scoring). */
export interface PublicAnswerOption {
  id: AnswerOptionId;
  label: string;
}

/** Client-safe question prompt + options (no weights or scores). */
export interface PublicQuestion {
  id: QuestionId;
  prompt: string;
  options: readonly [
    PublicAnswerOption,
    PublicAnswerOption,
    PublicAnswerOption,
    PublicAnswerOption,
  ];
}

export interface PublicQuizContent {
  id: string;
  revision: number;
  label: string;
  questions: readonly PublicQuestion[];
}

/**
 * Private per-answer scoring. `null` means wording is locked but mapping
 * is not yet approved.
 */
export interface AnswerScoreConfig {
  answerOptionId: AnswerOptionId;
  scores: HouseScoreVector | null;
}

/**
 * Private per-question weight + answer score configs.
 * `importanceWeight: null` means weight is pending approval.
 */
export interface QuestionScoreConfig {
  questionId: QuestionId;
  importanceWeight: ImportanceWeight | null;
  options: readonly [
    AnswerScoreConfig,
    AnswerScoreConfig,
    AnswerScoreConfig,
    AnswerScoreConfig,
  ];
}

export interface QuizScoringConfig {
  quizContentId: string;
  questions: readonly QuestionScoreConfig[];
}

export type QuizVersionStatus = "draft" | "active" | "archived";

export interface AnswerOption {
  id: AnswerOptionId;
  label: string;
  scores: HouseScoreVector | null;
}

export interface Question {
  id: QuestionId;
  prompt: string;
  importanceWeight: ImportanceWeight | null;
  options: readonly [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

/** Assembled quiz used for server-side scoring (content + private config). */
export interface QuizVersion {
  id: string;
  revision: number;
  label: string;
  status: QuizVersionStatus;
  questions: readonly Question[];
}

/** Participant answers: questionId → selected answerOptionId */
export type AnswerSelectionMap = Readonly<Record<QuestionId, AnswerOptionId>>;

export type ScoringOutcome =
  | { type: "assigned"; house: HouseId }
  | { type: "tie"; houses: readonly HouseId[] };

export interface ScoringResult {
  totals: HouseScoreVector;
  outcome: ScoringOutcome;
  needsEboardReview: boolean;
}

export type SortingOk<T> = { ok: true; value: T };
export type SortingErr = { ok: false; error: string };
export type SortingResult<T> = SortingOk<T> | SortingErr;
