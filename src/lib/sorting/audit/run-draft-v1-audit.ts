/**
 * Audit runner for draft V1 scoring matrix.
 * Execute: npx vitest run src/lib/sorting/audit/run-draft-v1-audit.ts
 * (or import from a one-off script)
 */

import { HOUSE_IDS, IMPORTANCE_WEIGHTS } from "@/lib/sorting/constants";
import type { HouseId } from "@/lib/sorting/types";
import { draftV1Matrix, type DraftVector } from "./draft-v1-matrix";

const SIMULATIONS = 100_000;

function empty(): DraftVector {
  return { analysts: 0, diplomats: 0, sentinels: 0, explorers: 0 };
}

function sumVector(scores: DraftVector): number {
  return HOUSE_IDS.reduce((total, house) => total + scores[house], 0);
}

function validateMatrix() {
  const vectorErrors: string[] = [];
  const weightErrors: string[] = [];

  for (const question of draftV1Matrix) {
    if (!(IMPORTANCE_WEIGHTS as readonly number[]).includes(question.weight)) {
      weightErrors.push(
        `${question.id}: invalid weight ${question.weight}`
      );
    }
    for (const option of question.options) {
      const sum = sumVector(option.scores);
      if (sum !== 4) {
        vectorErrors.push(
          `${option.id}: sum=${sum} (expected 4) ${JSON.stringify(option.scores)}`
        );
      }
      for (const house of HOUSE_IDS) {
        if (option.scores[house] < 0) {
          vectorErrors.push(`${option.id}: negative ${house}`);
        }
      }
    }
  }

  return { vectorErrors, weightErrors };
}

/** Sum of (score * weight) over all 80 options - structural pool size. */
function weightedOptionPoolTotals(): DraftVector {
  const totals = empty();
  for (const question of draftV1Matrix) {
    for (const option of question.options) {
      for (const house of HOUSE_IDS) {
        totals[house] += option.scores[house] * question.weight;
      }
    }
  }
  return totals;
}

/**
 * Expected contribution per question if answers are chosen uniformly,
 * then summed across questions (expected total under random play).
 */
function expectedTotalsUnderUniformAnswers(): DraftVector {
  const totals = empty();
  for (const question of draftV1Matrix) {
    for (const house of HOUSE_IDS) {
      const avg =
        question.options.reduce(
          (sum, option) => sum + option.scores[house],
          0
        ) / question.options.length;
      totals[house] += avg * question.weight;
    }
  }
  return totals;
}

function maxHouseGainOnQuestion(
  question: (typeof draftV1Matrix)[number],
  house: HouseId
): number {
  return (
    Math.max(...question.options.map((option) => option.scores[house])) *
    question.weight
  );
}

/** Per-question: which house gets the most total points across the 4 options (weighted). */
function questionHouseSkew() {
  return draftV1Matrix.map((question) => {
    const optionSums = empty();
    for (const option of question.options) {
      for (const house of HOUSE_IDS) {
        optionSums[house] += option.scores[house] * question.weight;
      }
    }
    const ranked = [...HOUSE_IDS].sort(
      (a, b) => optionSums[b] - optionSums[a]
    );
    const top = ranked[0]!;
    const second = ranked[1]!;
    const totalPool = HOUSE_IDS.reduce((s, h) => s + optionSums[h], 0);
    const topShare = optionSums[top] / totalPool;
    const pureHouseCounts = empty();
    for (const option of question.options) {
      const max = Math.max(...HOUSE_IDS.map((h) => option.scores[h]));
      const leaders = HOUSE_IDS.filter((h) => option.scores[h] === max);
      if (leaders.length === 1) {
        pureHouseCounts[leaders[0]!] += 1;
      }
    }

    return {
      id: question.id,
      weight: question.weight,
      optionSums,
      topHouse: top,
      topShare,
      gap: optionSums[top] - optionSums[second],
      pureHouseCounts,
      maxGain: Object.fromEntries(
        HOUSE_IDS.map((h) => [h, maxHouseGainOnQuestion(question, h)])
      ) as DraftVector,
    };
  });
}

function isNeutralVector(scores: DraftVector): boolean {
  return HOUSE_IDS.every((house) => scores[house] === scores.analysts);
}

function findNeutralOptions() {
  const neutrals: { questionId: string; optionId: string; weight: number }[] =
    [];
  for (const question of draftV1Matrix) {
    for (const option of question.options) {
      if (isNeutralVector(option.scores)) {
        neutrals.push({
          questionId: question.id,
          optionId: option.id,
          weight: question.weight,
        });
      }
    }
  }
  return neutrals;
}

function findFullyNeutralQuestions() {
  return draftV1Matrix.filter((question) =>
    question.options.every((option) => isNeutralVector(option.scores))
  );
}

function scoreSelection(optionIndexes: number[]) {
  const totals = empty();
  for (let i = 0; i < draftV1Matrix.length; i++) {
    const question = draftV1Matrix[i]!;
    const option = question.options[optionIndexes[i]!]!;
    for (const house of HOUSE_IDS) {
      totals[house] += option.scores[house] * question.weight;
    }
  }
  const max = Math.max(...HOUSE_IDS.map((h) => totals[h]));
  const leaders = HOUSE_IDS.filter((h) => totals[h] === max);
  return { totals, leaders };
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function runSimulations(n: number, seed = 20261104) {
  const rng = mulberry32(seed);
  const assigned: Record<HouseId, number> = {
    analysts: 0,
    diplomats: 0,
    sentinels: 0,
    explorers: 0,
  };
  let ties = 0;
  const tiePatterns: Record<string, number> = {};
  const meanTotals = empty();

  for (let i = 0; i < n; i++) {
    const picks = draftV1Matrix.map(() => Math.floor(rng() * 4));
    const { totals, leaders } = scoreSelection(picks);
    for (const house of HOUSE_IDS) {
      meanTotals[house] += totals[house];
    }
    if (leaders.length === 1) {
      assigned[leaders[0]!] += 1;
    } else {
      ties += 1;
      const key = leaders.join("+");
      tiePatterns[key] = (tiePatterns[key] ?? 0) + 1;
    }
  }

  for (const house of HOUSE_IDS) {
    meanTotals[house] /= n;
  }

  return { assigned, ties, tiePatterns, meanTotals };
}

function pct(count: number, total: number): string {
  return `${((count / total) * 100).toFixed(2)}%`;
}

function main() {
  const { vectorErrors, weightErrors } = validateMatrix();
  const pool = weightedOptionPoolTotals();
  const expected = expectedTotalsUnderUniformAnswers();
  const skew = questionHouseSkew();
  const neutrals = findNeutralOptions();
  const fullyNeutral = findFullyNeutralQuestions();
  const sim = runSimulations(SIMULATIONS);

  const poolTotal = HOUSE_IDS.reduce((s, h) => s + pool[h], 0);
  const expectedTotal = HOUSE_IDS.reduce((s, h) => s + expected[h], 0);

  const report = {
    validation: {
      vectorErrors,
      weightErrors,
      vectorsOk: vectorErrors.length === 0,
      weightsOk: weightErrors.length === 0,
      questionCount: draftV1Matrix.length,
      optionCount: draftV1Matrix.reduce((s, q) => s + q.options.length, 0),
    },
    weightedOptionPool: {
      totals: pool,
      shares: Object.fromEntries(
        HOUSE_IDS.map((h) => [h, Number((pool[h] / poolTotal).toFixed(4))])
      ),
      note: "Sum over all 80 options of score*weight. Not a play probability; measures structural point mass in the matrix.",
    },
    expectedUnderUniformAnswers: {
      totals: expected,
      shares: Object.fromEntries(
        HOUSE_IDS.map((h) => [h, Number((expected[h] / expectedTotal).toFixed(4))])
      ),
      note: "E[total_h] if each question's answer is chosen uniformly.",
    },
    simulation: {
      n: SIMULATIONS,
      assignedCounts: sim.assigned,
      assignedPct: Object.fromEntries(
        HOUSE_IDS.map((h) => [h, pct(sim.assigned[h], SIMULATIONS)])
      ),
      tieCount: sim.ties,
      tiePct: pct(sim.ties, SIMULATIONS),
      topTiePatterns: Object.entries(sim.tiePatterns)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([pattern, count]) => ({ pattern, count, pct: pct(count, SIMULATIONS) })),
      meanTotals: sim.meanTotals,
    },
    neutralOptions: neutrals,
    fullyNeutralQuestions: fullyNeutral.map((q) => q.id),
    questionSkew: skew
      .map((row) => ({
        id: row.id,
        weight: row.weight,
        topHouse: row.topHouse,
        topShare: Number(row.topShare.toFixed(3)),
        gap: Number(row.gap.toFixed(2)),
        optionSums: row.optionSums,
        pureHouseCounts: row.pureHouseCounts,
      }))
      .sort((a, b) => b.topShare - a.topShare),
  };

  console.log(JSON.stringify(report, null, 2));
}

main();
