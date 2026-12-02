"use server";

import { revalidatePath } from "next/cache";
import { getSortingAdminSession } from "@/lib/sorting/admin-auth";
import { HOUSE_IDS } from "@/lib/sorting/constants";
import {
  isRegisteredQuizVersionId,
  type RegisteredQuizVersionId,
} from "@/lib/sorting/content-catalog";
import type { HouseId } from "@/lib/sorting/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type AdminActionResult = {
  success: boolean;
  message: string;
};

async function requireAdminClient() {
  const session = await getSortingAdminSession();
  if (!session) {
    return {
      ok: false as const,
      result: {
        success: false,
        message: "You must be signed in as an allowlisted admin.",
      },
    };
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return {
      ok: false as const,
      result: {
        success: false,
        message: "Supabase is not configured.",
      },
    };
  }

  return { ok: true as const, session, supabase };
}

function revalidateAdmin() {
  revalidatePath("/sorting/admin");
}

export async function resetSortingSubmission(
  submissionId: string
): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const { error } = await gate.supabase
    .from("sorting_submissions")
    .delete()
    .eq("id", submissionId);

  if (error) {
    console.error("Reset submission failed:", error.message);
    return { success: false, message: "Could not reset that submission." };
  }

  console.info("Sorting submission reset:", {
    submissionId,
    by: gate.session.email,
  });

  revalidateAdmin();
  return {
    success: true,
    message: "Submission reset. That email can take the quiz again.",
  };
}

export async function finalizeSortingAssignment(
  assignmentId: string
): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const { data: existing, error: loadError } = await gate.supabase
    .from("sorting_house_assignments")
    .select("id, house, status")
    .eq("id", assignmentId)
    .maybeSingle();

  if (loadError || !existing) {
    return { success: false, message: "Assignment not found." };
  }

  if (!existing.house || existing.status === "needs_review") {
    return {
      success: false,
      message: "Resolve the tie before finalizing this assignment.",
    };
  }

  const { error } = await gate.supabase
    .from("sorting_house_assignments")
    .update({ status: "final" })
    .eq("id", assignmentId);

  if (error) {
    console.error("Finalize assignment failed:", error.message);
    return { success: false, message: "Could not finalize that assignment." };
  }

  revalidateAdmin();
  return { success: true, message: "Assignment marked final." };
}

export async function finalizeAllProvisionalAssignments(
  cycleId: string
): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const { data: submissions, error: loadError } = await gate.supabase
    .from("sorting_submissions")
    .select("id")
    .eq("cycle_id", cycleId);

  if (loadError) {
    return { success: false, message: "Could not load submissions." };
  }

  const submissionIds = (submissions ?? []).map((row) => row.id);
  if (submissionIds.length === 0) {
    return { success: true, message: "No submissions to finalize." };
  }

  const { error } = await gate.supabase
    .from("sorting_house_assignments")
    .update({ status: "final" })
    .in("submission_id", submissionIds)
    .eq("status", "provisional")
    .not("house", "is", null);

  if (error) {
    console.error("Finalize all failed:", error.message);
    return { success: false, message: "Could not finalize provisional rows." };
  }

  revalidateAdmin();
  return {
    success: true,
    message: "All provisional assignments with a house were marked final.",
  };
}

export async function resolveSortingTie(input: {
  assignmentId: string;
  house: HouseId;
}): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  if (!(HOUSE_IDS as readonly string[]).includes(input.house)) {
    return { success: false, message: "Invalid house." };
  }

  const { error } = await gate.supabase
    .from("sorting_house_assignments")
    .update({
      house: input.house,
      tied_houses: [],
      status: "provisional",
    })
    .eq("id", input.assignmentId)
    .eq("status", "needs_review");

  if (error) {
    console.error("Resolve tie failed:", error.message);
    return { success: false, message: "Could not resolve that tie." };
  }

  revalidateAdmin();
  return {
    success: true,
    message: `Tie resolved. Assigned to ${input.house} (provisional).`,
  };
}

export async function revealSortingAssignment(
  assignmentId: string
): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const { data: existing, error: loadError } = await gate.supabase
    .from("sorting_house_assignments")
    .select("id, house, status, revealed_at")
    .eq("id", assignmentId)
    .maybeSingle();

  if (loadError || !existing) {
    return { success: false, message: "Assignment not found." };
  }

  if (!existing.house || existing.status === "needs_review") {
    return {
      success: false,
      message: "Resolve ties before revealing this member.",
    };
  }

  if (existing.revealed_at) {
    return { success: true, message: "Already revealed." };
  }

  const { error } = await gate.supabase
    .from("sorting_house_assignments")
    .update({
      revealed_at: new Date().toISOString(),
      status: existing.status === "provisional" ? "final" : existing.status,
    })
    .eq("id", assignmentId);

  if (error) {
    console.error("Reveal assignment failed:", error.message);
    return { success: false, message: "Could not record reveal." };
  }

  revalidateAdmin();
  revalidatePath("/sorting/ceremony");
  return { success: true, message: "Revealed." };
}

export async function completeSortingCeremony(
  cycleId: string
): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const now = new Date().toISOString();

  const { error } = await gate.supabase
    .from("sorting_cycles")
    .update({
      status: "revealed",
      revealed_at: now,
      closed_at: now,
    })
    .eq("id", cycleId);

  if (error) {
    console.error("Complete ceremony failed:", error.message);
    return { success: false, message: "Could not mark the cycle as revealed." };
  }

  revalidateAdmin();
  revalidatePath("/sorting/ceremony");
  return {
    success: true,
    message: "Ceremony complete. Cycle marked revealed.",
  };
}

export async function createSortingCycle(input: {
  label: string;
  quizVersionId: RegisteredQuizVersionId;
}): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  const label = input.label.trim();
  if (label.length < 3) {
    return { success: false, message: "Cycle label must be at least 3 characters." };
  }

  if (!isRegisteredQuizVersionId(input.quizVersionId)) {
    return { success: false, message: "Unknown quiz version." };
  }

  const now = new Date().toISOString();

  const { error: closeError } = await gate.supabase
    .from("sorting_cycles")
    .update({ status: "closed", closed_at: now })
    .eq("status", "open");

  if (closeError) {
    console.error("Close open cycles failed:", closeError.message);
    return {
      success: false,
      message: "Could not close the currently open cycle first.",
    };
  }

  const { error } = await gate.supabase.from("sorting_cycles").insert({
    label,
    status: "open",
    quiz_version_id: input.quizVersionId,
    opened_at: now,
  });

  if (error) {
    console.error("Create cycle failed:", error.message);
    return { success: false, message: "Could not create the new sorting cycle." };
  }

  revalidateAdmin();
  revalidatePath("/sorting");
  return {
    success: true,
    message: `Opened "${label}" on quiz ${input.quizVersionId}.`,
  };
}

export async function setSortingCycleStatus(input: {
  cycleId: string;
  status: "open" | "closed";
}): Promise<AdminActionResult> {
  const gate = await requireAdminClient();
  if (!gate.ok) return gate.result;

  if (input.status === "open") {
    // Never reopen a cycle whose quiz version isn't in this build (e.g. the
    // retired 2026-v1): students would finish the quiz and then be rejected.
    const { data: target, error: targetError } = await gate.supabase
      .from("sorting_cycles")
      .select("quiz_version_id")
      .eq("id", input.cycleId)
      .maybeSingle<{ quiz_version_id: string }>();

    if (targetError || !target) {
      return { success: false, message: "Could not find that cycle." };
    }
    if (!isRegisteredQuizVersionId(target.quiz_version_id)) {
      return {
        success: false,
        message: `This cycle uses quiz ${target.quiz_version_id}, which has been retired. Open a new cycle instead.`,
      };
    }

    const { error: closeOthersError } = await gate.supabase
      .from("sorting_cycles")
      .update({ status: "closed", closed_at: new Date().toISOString() })
      .eq("status", "open")
      .neq("id", input.cycleId);

    if (closeOthersError) {
      return {
        success: false,
        message: "Could not close other open cycles first.",
      };
    }
  }

  const patch =
    input.status === "open"
      ? {
          status: "open" as const,
          opened_at: new Date().toISOString(),
          closed_at: null,
          // Reopening a revealed cycle: it needs a ceremony again later.
          revealed_at: null,
        }
      : {
          status: "closed" as const,
          closed_at: new Date().toISOString(),
        };

  const { error } = await gate.supabase
    .from("sorting_cycles")
    .update(patch)
    .eq("id", input.cycleId);

  if (error) {
    console.error("Cycle status update failed:", error.message);
    return { success: false, message: "Could not update cycle status." };
  }

  revalidateAdmin();
  return {
    success: true,
    message:
      input.status === "open"
        ? "Sorting cycle is open for submissions."
        : "Sorting cycle is closed to new submissions.",
  };
}
