import {
  ANSWER_POINT_TOTAL,
  HOUSE_IDS,
  IMPORTANCE_WEIGHTS,
  MIN_QUESTIONS_PER_QUIZ,
  OPTIONS_PER_QUESTION,
} from "@/lib/sorting/constants";
import type {
  AnswerSelectionMap,
  HouseId,
  HouseScoreVector,
  ImportanceWeight,
  PublicQuizContent,
  Question,
  QuizScoringConfig,
  QuizVersion,
  QuizVersionStatus,
  SortingResult,
} from "@/lib/sorting/types";

function err(error: string): SortingResult<never> {
  return { ok: false, error };
}

function ok<T>(value: T): SortingResult<T> {
  return { ok: true, value };
}

export function isHouseId(value: string): value is HouseId {
  return (HOUSE_IDS as readonly string[]).includes(value);
}

export function isImportanceWeight(
  value: number
): value is ImportanceWeight {
  return (IMPORTANCE_WEIGHTS as readonly number[]).includes(value);
}

export function emptyHouseTotals(): HouseScoreVector {
  return {
    analysts: 0,
    diplomats: 0,
    sentinels: 0,
    explorers: 0,
  };
}

export function validateHouseScoreVector(
  scores: HouseScoreVector
): SortingResult<HouseScoreVector> {
  for (const house of HOUSE_IDS) {
    if (!(house in scores)) {
      return err(`Score vector missing house "${house}".`);
    }
    const points = scores[house];
    if (typeof points !== "number" || Number.isNaN(points)) {
      return err(`Score for "${house}" must be a number.`);
    }
    if (points < 0) {
      return err(`Score for "${house}" cannot be negative.`);
    }
  }

  for (const key of Object.keys(scores)) {
    if (!isHouseId(key)) {
      return err(`Unknown house id "${key}" in score vector.`);
    }
  }

  const sum = HOUSE_IDS.reduce((total, house) => total + scores[house], 0);
  if (sum !== ANSWER_POINT_TOTAL) {
    return err(
      `Answer score vector must sum to ${ANSWER_POINT_TOTAL} (received ${sum}).`
    );
  }

  return ok(scores);
}

export function validatePublicQuizContent(
  content: PublicQuizContent
): SortingResult<PublicQuizContent> {
  if (!content.id.trim()) {
    return err("Quiz content id is required.");
  }
  if (!Number.isInteger(content.revision) || content.revision < 1) {
    return err("Quiz revision must be an integer >= 1.");
  }
  if (content.questions.length < MIN_QUESTIONS_PER_QUIZ) {
    return err(
      `Quiz must have at least ${MIN_QUESTIONS_PER_QUIZ} questions (received ${content.questions.length}).`
    );
  }

  const questionIds = new Set<string>();
  const answerIds = new Set<string>();

  for (const [index, question] of content.questions.entries()) {
    if (!question.id.trim()) {
      return err(`Question at index ${index} is missing an id.`);
    }
    if (questionIds.has(question.id)) {
      return err(`Duplicate question id "${question.id}".`);
    }
    questionIds.add(question.id);

    if (!question.prompt.trim()) {
      return err(`Question "${question.id}" is missing a prompt.`);
    }
    if (question.options.length !== OPTIONS_PER_QUESTION) {
      return err(
        `Question "${question.id}" must have exactly ${OPTIONS_PER_QUESTION} options.`
      );
    }

    for (const option of question.options) {
      if (!option.id.trim()) {
        return err(`Question "${question.id}" has an option missing an id.`);
      }
      if (answerIds.has(option.id)) {
        return err(`Duplicate answer option id "${option.id}".`);
      }
      answerIds.add(option.id);
      if (!option.label.trim()) {
        return err(`Answer option "${option.id}" is missing a label.`);
      }
    }
  }

  return ok(content);
}

export function validateQuizScoringConfig(
  content: PublicQuizContent,
  scoring: QuizScoringConfig
): SortingResult<QuizScoringConfig> {
  const contentResult = validatePublicQuizContent(content);
  if (!contentResult.ok) {
    return contentResult;
  }

  if (scoring.quizContentId !== content.id) {
    return err(
      `Scoring config quizContentId "${scoring.quizContentId}" does not match content id "${content.id}".`
    );
  }

  if (scoring.questions.length !== content.questions.length) {
    return err(
      `Scoring config must include ${content.questions.length} questions (received ${scoring.questions.length}).`
    );
  }

  for (const [index, question] of content.questions.entries()) {
    const scoreQuestion = scoring.questions[index];
    if (!scoreQuestion) {
      return err(`Missing scoring config for question index ${index}.`);
    }
    if (scoreQuestion.questionId !== question.id) {
      return err(
        `Scoring config question id "${scoreQuestion.questionId}" does not match content id "${question.id}" at index ${index}.`
      );
    }

    if (
      scoreQuestion.importanceWeight !== null &&
      !isImportanceWeight(scoreQuestion.importanceWeight)
    ) {
      return err(
        `Question "${question.id}" has invalid importance weight ${String(scoreQuestion.importanceWeight)}.`
      );
    }

    if (scoreQuestion.options.length !== OPTIONS_PER_QUESTION) {
      return err(
        `Question "${question.id}" scoring config must have ${OPTIONS_PER_QUESTION} options.`
      );
    }

    for (const [optionIndex, option] of question.options.entries()) {
      const scoreOption = scoreQuestion.options[optionIndex];
      if (!scoreOption) {
        return err(
          `Missing scoring config for answer "${option.id}" on question "${question.id}".`
        );
      }
      if (scoreOption.answerOptionId !== option.id) {
        return err(
          `Scoring answer id "${scoreOption.answerOptionId}" does not match content id "${option.id}".`
        );
      }
      if (scoreOption.scores !== null) {
        const vectorResult = validateHouseScoreVector(scoreOption.scores);
        if (!vectorResult.ok) {
          return err(
            `Answer "${option.id}": ${vectorResult.error}`
          );
        }
      }
    }
  }

  return ok(scoring);
}

export function isQuizScoringComplete(quiz: QuizVersion): boolean {
  return quiz.questions.every(
    (question) =>
      question.importanceWeight !== null &&
      isImportanceWeight(question.importanceWeight) &&
      question.options.every((option) => {
        if (option.scores === null) return false;
        return validateHouseScoreVector(option.scores).ok;
      })
  );
}

export function describeIncompleteScoring(quiz: QuizVersion): string[] {
  const issues: string[] = [];

  for (const question of quiz.questions) {
    if (question.importanceWeight === null) {
      issues.push(`Question "${question.id}" importance weight is pending.`);
    } else if (!isImportanceWeight(question.importanceWeight)) {
      issues.push(
        `Question "${question.id}" has invalid importance weight.`
      );
    }

    for (const option of question.options) {
      if (option.scores === null) {
        issues.push(`Answer "${option.id}" score vector is pending.`);
        continue;
      }
      const vectorResult = validateHouseScoreVector(option.scores);
      if (!vectorResult.ok) {
        issues.push(`Answer "${option.id}": ${vectorResult.error}`);
      }
    }
  }

  return issues;
}

export function canActivateQuizVersion(
  quiz: QuizVersion
): SortingResult<true> {
  if (quiz.status === "archived") {
    return err("Archived quiz versions cannot be activated.");
  }
  if (!isQuizScoringComplete(quiz)) {
    const pending = describeIncompleteScoring(quiz);
    return err(
      `Quiz scoring is incomplete and cannot be activated. ${pending[0] ?? ""}`.trim()
    );
  }
  return ok(true);
}

export function validateAnswerSelections(
  quiz: QuizVersion,
  selections: AnswerSelectionMap
): SortingResult<AnswerSelectionMap> {
  const selectedQuestionIds = Object.keys(selections);

  if (selectedQuestionIds.length !== quiz.questions.length) {
    return err(
      `Expected answers for ${quiz.questions.length} questions (received ${selectedQuestionIds.length}).`
    );
  }

  for (const question of quiz.questions) {
    const selected = selections[question.id];
    if (selected === undefined) {
      return err(`Missing answer for question "${question.id}".`);
    }
    const match = question.options.find((option) => option.id === selected);
    if (!match) {
      return err(
        `Invalid answer "${selected}" for question "${question.id}".`
      );
    }
  }

  for (const questionId of selectedQuestionIds) {
    if (!quiz.questions.some((question) => question.id === questionId)) {
      return err(`Unknown question id "${questionId}" in selections.`);
    }
  }

  return ok(selections);
}

/** Assemble public content + private scoring into a QuizVersion. */
export function buildQuizVersion(input: {
  content: PublicQuizContent;
  scoring: QuizScoringConfig;
  status?: QuizVersionStatus;
}): SortingResult<QuizVersion> {
  const scoringResult = validateQuizScoringConfig(input.content, input.scoring);
  if (!scoringResult.ok) {
    return scoringResult;
  }

  const questions: Question[] = input.content.questions.map(
    (question, index) => {
      const scoreQuestion = input.scoring.questions[index]!;
      return {
        id: question.id,
        prompt: question.prompt,
        importanceWeight: scoreQuestion.importanceWeight,
        options: [
          {
            id: question.options[0].id,
            label: question.options[0].label,
            scores: scoreQuestion.options[0].scores,
          },
          {
            id: question.options[1].id,
            label: question.options[1].label,
            scores: scoreQuestion.options[1].scores,
          },
          {
            id: question.options[2].id,
            label: question.options[2].label,
            scores: scoreQuestion.options[2].scores,
          },
          {
            id: question.options[3].id,
            label: question.options[3].label,
            scores: scoreQuestion.options[3].scores,
          },
        ],
      };
    }
  );

  return ok({
    id: input.content.id,
    revision: input.content.revision,
    label: input.content.label,
    status: input.status ?? "draft",
    questions,
  });
}
