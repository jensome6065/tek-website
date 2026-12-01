import { HOUSE_IDS, IMPORTANCE_WEIGHTS } from "@/lib/sorting/constants";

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
  /** Picture for `picture-row` questions (takes priority over emoji). */
  image?: string;
  /** Fallback picture for `picture-row` questions. */
  emoji?: string;
}

/**
 * Optional animation played when a question appears (presentation only,
 * never affects scoring).
 * - `money-rain`: bills fall over the screen; options stay usable.
 * - `pop-out-kiss`: a photo; the person (cutout) steps out of it, a heart
 *   outline draws around their face, then it all fades to the options.
 * - `slideshow`: on a black screen, each picture fades in and out in turn,
 *   then the black fades away to the question and options.
 * - `zoom-away`: a picture appears full screen and zooms in until it
 *   disappears, then the question and options fade in.
 * - `photo-zoom`: a cutout photo fades in, zooms to a focus point, then
 *   disappears before the options are shown. focusX/focusY are percentages
 *   of the image.
 */
export type QuestionIntro =
  | { kind: "money-rain" }
  | { kind: "zoom-away"; src: string; width: number; height: number }
  | {
      kind: "slideshow";
      slides: readonly { src: string; width: number; height: number }[];
    }
  | {
      kind: "pop-out-kiss";
      /** Full photo shown in the frame. */
      photo: string;
      /** Same photo with the background removed, same dimensions. */
      cutout: string;
      alt: string;
      width: number;
      height: number;
      /** Center of the face, as % of the photo (the heart circles it). */
      faceX: number;
      faceY: number;
    }
  | {
      kind: "photo-zoom";
      src: string;
      alt: string;
      width: number;
      height: number;
      focusX: number;
      focusY: number;
      /** How far to zoom into the focus point (default 3.2). */
      zoom?: number;
      /**
       * "fade": photo fades out inline, options appear (default).
       * "black": photo fills the screen, zooms into the focus point until
       * the screen is black, and the question is shown in a black theme.
       */
      finish?: "fade" | "black";
    };

/** Client-safe question prompt + options (no weights or scores). */
export interface PublicQuestion {
  id: QuestionId;
  prompt: string;
  intro?: QuestionIntro;
  /** "picture-row": options as picture cards in one row, appearing in turn. */
  layout?: "picture-row";
  /**
   * Big picture or video that fades in first; the prompt and options fade in
   * after it. Videos are muted and loop.
   */
  media?: {
    kind: "image" | "video";
    src: string;
    width: number;
    height: number;
    alt?: string;
    /** Video only: frame shown while the video loads. */
    poster?: string;
  };
  /** Shown full screen after the person proceeds past this question. */
  outro?: { src: string; width: number; height: number };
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
