import { HOUSE_IDS, IMPORTANCE_WEIGHTS } from "@/lib/sorting/constants";
import type { HouseId } from "@/lib/sorting/types";
import {
  draftVariants,
  type DraftQuestion,
  type DraftVariantId,
  type DraftVector,
} from "./draft-variants";

const SIMULATIONS = 100_000;
const SEED = 20261104;

function empty(): DraftVector {
  return { analysts: 0, diplomats: 0, sentinels: 0, explorers: 0 };
}

function sumVector(scores: DraftVector): number {
  return HOUSE_IDS.reduce((total, house) => total + scores[house], 0);
}

function validate(matrix: DraftQuestion[]) {
  const vectorErrors: string[] = [];
  const weightErrors: string[] = [];
  for (const question of matrix) {
    if (!(IMPORTANCE_WEIGHTS as readonly number[]).includes(question.weight)) {
      weightErrors.push(`${question.id}: invalid weight ${question.weight}`);
    }
    for (const option of question.options) {
      const sum = sumVector(option.scores);
      if (sum !== 4) {
        vectorErrors.push(`${option.id}: sum=${sum}`);
      }
    }
  }
  return {
    vectorsOk: vectorErrors.length === 0,
    weightsOk: weightErrors.length === 0,
    vectorErrors,
    weightErrors,
  };
}

function expectedUnderUniform(matrix: DraftQuestion[]): DraftVector {
  const totals = empty();
  for (const question of matrix) {
    for (const house of HOUSE_IDS) {
      const avg =
        question.options.reduce((sum, option) => sum + option.scores[house], 0) /
        4;
      totals[house] += avg * question.weight;
    }
  }
  return totals;
}

function weightedPool(matrix: DraftQuestion[]): DraftVector {
  const totals = empty();
  for (const question of matrix) {
    for (const option of question.options) {
      for (const house of HOUSE_IDS) {
        totals[house] += option.scores[house] * question.weight;
      }
    }
  }
  return totals;
}

function shares(totals: DraftVector) {
  const total = HOUSE_IDS.reduce((sum, house) => sum + totals[house], 0);
  return Object.fromEntries(
    HOUSE_IDS.map((house) => [house, Number((totals[house] / total).toFixed(4))])
  ) as Record<HouseId, number>;
}

function questionSkew(matrix: DraftQuestion[]) {
  return matrix
    .map((question) => {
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
      const pool = HOUSE_IDS.reduce((sum, house) => sum + optionSums[house], 0);
      const missing = HOUSE_IDS.filter((house) => optionSums[house] === 0);
      const pureHouseCounts = empty();
      for (const option of question.options) {
        const max = Math.max(...HOUSE_IDS.map((house) => option.scores[house]));
        const leaders = HOUSE_IDS.filter(
          (house) => option.scores[house] === max
        );
        if (leaders.length === 1) {
          pureHouseCounts[leaders[0]!] += 1;
        }
      }
      return {
        id: question.id,
        weight: question.weight,
        topHouse: top,
        topShare: Number((optionSums[top] / pool).toFixed(3)),
        gap: Number((optionSums[top] - optionSums[second]).toFixed(2)),
        optionSums,
        missing,
        pureHouseCounts,
      };
    })
    .sort((a, b) => b.topShare - a.topShare || b.gap - a.gap);
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function simulate(matrix: DraftQuestion[], n: number, seed: number) {
  const rng = mulberry32(seed);
  const assigned: Record<HouseId, number> = {
    analysts: 0,
    diplomats: 0,
    sentinels: 0,
    explorers: 0,
  };
  let ties = 0;
  const meanTotals = empty();

  for (let i = 0; i < n; i++) {
    const totals = empty();
    for (const question of matrix) {
      const option = question.options[Math.floor(rng() * 4)]!;
      for (const house of HOUSE_IDS) {
        totals[house] += option.scores[house] * question.weight;
      }
    }
    for (const house of HOUSE_IDS) {
      meanTotals[house] += totals[house];
    }
    const max = Math.max(...HOUSE_IDS.map((house) => totals[house]));
    const leaders = HOUSE_IDS.filter((house) => totals[house] === max);
    if (leaders.length === 1) {
      assigned[leaders[0]!] += 1;
    } else {
      ties += 1;
    }
  }

  for (const house of HOUSE_IDS) {
    meanTotals[house] = Number((meanTotals[house] / n).toFixed(3));
  }

  const pct = (count: number) => `${((count / n) * 100).toFixed(2)}%`;

  return {
    n,
    assignedCounts: assigned,
    assignedPct: Object.fromEntries(
      HOUSE_IDS.map((house) => [house, pct(assigned[house])])
    ) as Record<HouseId, string>,
    tieCount: ties,
    tiePct: pct(ties),
    meanTotals,
  };
}

function auditVariant(id: DraftVariantId) {
  const meta = draftVariants[id];
  const matrix = meta.build();
  const validation = validate(matrix);
  const expected = expectedUnderUniform(matrix);
  const pool = weightedPool(matrix);
  const skew = questionSkew(matrix);
  const simulation = simulate(matrix, SIMULATIONS, SEED);

  return {
    id,
    label: meta.label,
    validation,
    expectedWeightedScores: expected,
    expectedShares: shares(expected),
    weightedPool: pool,
    poolShares: shares(pool),
    simulation,
    topSkew: skew.slice(0, 8),
    missingHouseQuestions: skew.filter((row) => row.missing.length > 0),
    doublePure: skew.filter((row) =>
      HOUSE_IDS.some((house) => row.pureHouseCounts[house] >= 2)
    ),
  };
}

function deltaPct(from: string, to: string): string {
  const a = Number.parseFloat(from);
  const b = Number.parseFloat(to);
  const d = b - a;
  const sign = d > 0 ? "+" : "";
  return `${sign}${d.toFixed(2)} pp`;
}

function main() {
  const ids: DraftVariantId[] = [
    "v1",
    "v2-tweaks",
    "v2-q13-rewrite",
    "v3-hybrid",
  ];
  const results = Object.fromEntries(
    ids.map((id) => [id, auditVariant(id)])
  ) as Record<DraftVariantId, ReturnType<typeof auditVariant>>;

  const v1 = results.v1;
  const compareIds = ["v2-tweaks", "v2-q13-rewrite", "v3-hybrid"] as const;
  const comparison = {
    winPctDeltaVsV1: Object.fromEntries(
      compareIds.map((id) => [
        id,
        Object.fromEntries(
          HOUSE_IDS.map((house) => [
            house,
            deltaPct(
              v1.simulation.assignedPct[house],
              results[id].simulation.assignedPct[house]
            ),
          ])
        ),
      ])
    ),
    tiePctDeltaVsV1: Object.fromEntries(
      compareIds.map((id) => [
        id,
        deltaPct(v1.simulation.tiePct, results[id].simulation.tiePct),
      ])
    ),
    winSpread: Object.fromEntries(
      ids.map((id) => {
        const pcts = HOUSE_IDS.map((house) =>
          Number.parseFloat(results[id].simulation.assignedPct[house])
        );
        return [
          id,
          {
            max: Math.max(...pcts),
            min: Math.min(...pcts),
            spreadPp: Number((Math.max(...pcts) - Math.min(...pcts)).toFixed(2)),
          },
        ];
      })
    ),
  };

  console.log(
    JSON.stringify(
      {
        simulationsPerVariant: SIMULATIONS,
        seed: SEED,
        results,
        comparison,
      },
      null,
      2
    )
  );
}

main();
