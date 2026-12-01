import "server-only";

import { DEFAULT_QUIZ_VERSION_ID } from "@/lib/sorting/content-catalog";

import { HOUSE_IDS } from "@/lib/sorting/constants";
import type { HouseId, HouseScoreVector } from "@/lib/sorting/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type SortingCycleStatus = "draft" | "open" | "closed" | "revealed";

export type AssignmentStatus = "provisional" | "needs_review" | "final";

export type SortingCycleSummary = {
  id: string;
  label: string;
  status: SortingCycleStatus;
  quizVersionId: string;
  openedAt: string | null;
  closedAt: string | null;
  revealedAt: string | null;
};

export type AdminSubmissionRow = {
  submissionId: string;
  name: string;
  email: string;
  quizVersionId: string;
  submittedAt: string;
  house: HouseId | null;
  tiedHouses: HouseId[];
  totals: HouseScoreVector;
  assignmentStatus: AssignmentStatus;
  assignmentId: string;
  revealedAt: string | null;
};

export type CeremonyMember = {
  assignmentId: string;
  submissionId: string;
  name: string;
  house: HouseId;
  revealedAt: string | null;
};

export type CeremonyData = {
  cycle: SortingCycleSummary;
  members: CeremonyMember[];
  unresolvedTieCount: number;
};

export type AdminDashboardData = {
  cycle: SortingCycleSummary | null;
  submissions: AdminSubmissionRow[];
  houseCounts: Record<HouseId, number>;
  needsReviewCount: number;
};

function emptyHouseCounts(): Record<HouseId, number> {
  return {
    analysts: 0,
    diplomats: 0,
    sentinels: 0,
    explorers: 0,
  };
}

function parseTotals(value: unknown): HouseScoreVector {
  const fallback: HouseScoreVector = {
    analysts: 0,
    diplomats: 0,
    sentinels: 0,
    explorers: 0,
  };
  if (!value || typeof value !== "object") return fallback;
  const record = value as Record<string, unknown>;
  for (const house of HOUSE_IDS) {
    const n = record[house];
    fallback[house] = typeof n === "number" ? n : 0;
  }
  return fallback;
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      cycle: null,
      submissions: [],
      houseCounts: emptyHouseCounts(),
      needsReviewCount: 0,
    };
  }

  const { data: cycleRow } = await supabase
    .from("sorting_cycles")
    .select(
      "id, label, status, quiz_version_id, opened_at, closed_at, revealed_at"
    )
    .in("status", ["open", "closed", "revealed"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!cycleRow) {
    return {
      cycle: null,
      submissions: [],
      houseCounts: emptyHouseCounts(),
      needsReviewCount: 0,
    };
  }

  const cycle: SortingCycleSummary = {
    id: cycleRow.id,
    label: cycleRow.label,
    status: cycleRow.status as SortingCycleStatus,
    quizVersionId: cycleRow.quiz_version_id ?? DEFAULT_QUIZ_VERSION_ID,
    openedAt: cycleRow.opened_at,
    closedAt: cycleRow.closed_at,
    revealedAt: cycleRow.revealed_at,
  };

  const { data: submissions, error } = await supabase
    .from("sorting_submissions")
    .select(
      `
      id,
      name,
      email,
      quiz_version_id,
      created_at,
      sorting_house_assignments (
        id,
        house,
        tied_houses,
        totals,
        status,
        revealed_at
      )
    `
    )
    .eq("cycle_id", cycle.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to load sorting submissions:", error.message);
    return {
      cycle,
      submissions: [],
      houseCounts: emptyHouseCounts(),
      needsReviewCount: 0,
    };
  }

  const houseCounts = emptyHouseCounts();
  let needsReviewCount = 0;
  const rows: AdminSubmissionRow[] = [];

  for (const submission of submissions ?? []) {
    const assignmentRaw = submission.sorting_house_assignments;
    const assignment = Array.isArray(assignmentRaw)
      ? assignmentRaw[0]
      : assignmentRaw;

    if (!assignment) continue;

    const house = (assignment.house as HouseId | null) ?? null;
    const tiedHouses = (assignment.tied_houses ?? []).filter(
      (value: string): value is HouseId =>
        (HOUSE_IDS as readonly string[]).includes(value)
    );
    const assignmentStatus = assignment.status as AssignmentStatus;

    if (assignmentStatus === "needs_review") {
      needsReviewCount += 1;
    }
    if (house) {
      houseCounts[house] += 1;
    }

    rows.push({
      submissionId: submission.id,
      name: submission.name,
      email: submission.email,
      quizVersionId: submission.quiz_version_id,
      submittedAt: submission.created_at,
      house,
      tiedHouses,
      totals: parseTotals(assignment.totals),
      assignmentStatus,
      assignmentId: assignment.id,
      revealedAt: assignment.revealed_at ?? null,
    });
  }

  return {
    cycle,
    submissions: rows,
    houseCounts,
    needsReviewCount,
  };
}

export async function getCeremonyData(): Promise<CeremonyData | null> {
  const dashboard = await getAdminDashboardData();
  if (!dashboard.cycle) return null;

  const members: CeremonyMember[] = dashboard.submissions
    .filter(
      (row): row is AdminSubmissionRow & { house: HouseId } =>
        row.house !== null && row.assignmentStatus !== "needs_review"
    )
    .map((row) => ({
      assignmentId: row.assignmentId,
      submissionId: row.submissionId,
      name: row.name,
      house: row.house,
      revealedAt: row.revealedAt,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    cycle: dashboard.cycle,
    members,
    unresolvedTieCount: dashboard.needsReviewCount,
  };
}
