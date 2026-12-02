"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createSortingCycle,
  finalizeAllProvisionalAssignments,
  finalizeSortingAssignment,
  resetSortingSubmission,
  resolveSortingTie,
  setSortingCycleStatus,
} from "@/lib/actions/sorting-admin";
import type {
  AdminDashboardData,
  AdminSubmissionRow,
} from "@/lib/sorting/admin-data";
import { HOUSE_IDS } from "@/lib/sorting/constants";
import {
  DEFAULT_QUIZ_VERSION_ID,
  isRegisteredQuizVersionId,
  listRegisteredQuizVersions,
  type RegisteredQuizVersionId,
} from "@/lib/sorting/content-catalog";
import { formatHouseLabel, HOUSE_LABELS } from "@/lib/sorting/house-labels";
import type { HouseId } from "@/lib/sorting/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Filter = "all" | "needs_review" | HouseId;

function formatWhen(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function scoreLine(row: AdminSubmissionRow): string {
  return HOUSE_IDS.map(
    (house) => `${HOUSE_LABELS[house][0]}${row.totals[house].toFixed(1)}`
  ).join(" ");
}

export function AdminDashboard({ data }: { data: AdminDashboardData }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [message, setMessage] = useState<string>("");
  const [newCycleLabel, setNewCycleLabel] = useState("");
  const [newQuizVersion, setNewQuizVersion] = useState<RegisteredQuizVersionId>(
    DEFAULT_QUIZ_VERSION_ID
  );
  const [pending, startTransition] = useTransition();
  const quizVersions = listRegisteredQuizVersions();

  function run(action: () => Promise<{ success: boolean; message: string }>) {
    startTransition(async () => {
      const result = await action();
      setMessage(result.message);
      router.refresh();
    });
  }

  const createCycleCard = (
    <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
      <h3 className="text-lg font-semibold text-dark-neutral">
        Open a new sorting cycle
      </h3>
      <p className="mt-2 text-sm text-muted leading-relaxed">
        Closes any currently open cycle, then opens a new one on the selected
        quiz version. Do not edit old quiz modules after members have submitted;
        register a new version instead.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="cycle-label">Cycle label</Label>
          <Input
            id="cycle-label"
            value={newCycleLabel}
            onChange={(event) => setNewCycleLabel(event.target.value)}
            placeholder="Fall 2027 Sorting"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="quiz-version">Quiz version</Label>
          <select
            id="quiz-version"
            value={newQuizVersion}
            onChange={(event) =>
              setNewQuizVersion(event.target.value as RegisteredQuizVersionId)
            }
            className="flex h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-dark-neutral shadow-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-medium-blue"
          >
            {quizVersions.map((version) => (
              <option key={version.id} value={version.id}>
                {version.id} - {version.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button
        type="button"
        className="mt-5"
        disabled={pending || newCycleLabel.trim().length < 3}
        onClick={() =>
          run(() =>
            createSortingCycle({
              label: newCycleLabel,
              quizVersionId: newQuizVersion,
            })
          )
        }
      >
        Create and open cycle
      </Button>
    </div>
  );

  if (!data.cycle) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-card p-8 text-muted shadow-soft">
          No sorting cycle found yet. Create one below (after running the Phase 7
          migration that adds <code>quiz_version_id</code>).
        </div>
        {createCycleCard}
        {message ? (
          <p className="text-sm text-medium-blue" role="status">
            {message}
          </p>
        ) : null}
      </div>
    );
  }

  const filtered = data.submissions.filter((row) => {
    if (filter === "all") return true;
    if (filter === "needs_review") return row.assignmentStatus === "needs_review";
    return row.house === filter;
  });

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-medium-blue">
              Active cycle
            </p>
            <h2 className="mt-1 text-xl font-semibold text-dark-neutral">
              {data.cycle.label}
            </h2>
            <p className="mt-2 text-sm text-muted">
              Status:{" "}
              <span className="font-medium text-dark-neutral">
                {data.cycle.status}
              </span>
              {" · "}
              Quiz:{" "}
              <span className="font-medium text-dark-neutral">
                {data.cycle.quizVersionId}
              </span>
              {" · "}
              {data.submissions.length} submissions
              {" · "}
              {data.needsReviewCount} need review
            </p>
            {!isRegisteredQuizVersionId(data.cycle.quizVersionId) && (
              <p className="mt-3 rounded-xl border border-maroon/40 bg-maroon/10 px-3 py-2 text-sm text-maroon">
                This cycle uses quiz {data.cycle.quizVersionId}, which has
                been retired, so the quiz page is showing &ldquo;not set
                up&rdquo;. Open a new cycle below to start taking answers.
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {data.cycle.status === "open" ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() =>
                  run(() =>
                    setSortingCycleStatus({
                      cycleId: data.cycle!.id,
                      status: "closed",
                    })
                  )
                }
              >
                Close submissions
              </Button>
            ) : data.cycle.status === "closed" ||
              data.cycle.status === "revealed" ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={pending}
                onClick={() => {
                  if (
                    data.cycle!.status === "revealed" &&
                    !window.confirm(
                      "This cycle's ceremony is already complete. Reopen it for new submissions? Members already revealed stay revealed; new ones will need another ceremony."
                    )
                  ) {
                    return;
                  }
                  run(() =>
                    setSortingCycleStatus({
                      cycleId: data.cycle!.id,
                      status: "open",
                    })
                  );
                }}
              >
                Reopen submissions
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              disabled={pending}
              onClick={() =>
                run(() => finalizeAllProvisionalAssignments(data.cycle!.id))
              }
            >
              Finalize all provisional
            </Button>
            <Button asChild size="sm" variant="accent">
              <Link href="/sorting/ceremony">Open ceremony</Link>
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {HOUSE_IDS.map((house) => (
            <div
              key={house}
              className="rounded-2xl border border-border bg-background px-4 py-3"
            >
              <p className="text-xs uppercase tracking-wide text-muted">
                {HOUSE_LABELS[house]}
              </p>
              <p className="mt-1 text-2xl font-semibold text-dark-neutral">
                {data.houseCounts[house]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {createCycleCard}

      <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold text-dark-neutral">
            Submissions
          </h3>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", "All"],
                ["needs_review", "Needs review"],
                ...HOUSE_IDS.map((house) => [house, HOUSE_LABELS[house]] as const),
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value as Filter)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  filter === value
                    ? "border-medium-blue bg-medium-blue/10 text-dark-neutral"
                    : "border-border text-muted hover:border-light-blue"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {message ? (
          <p className="mt-4 text-sm text-medium-blue" role="status">
            {message}
          </p>
        ) : null}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="pb-3 pr-3 font-medium">Name</th>
                <th className="pb-3 pr-3 font-medium">Email</th>
                <th className="pb-3 pr-3 font-medium">Submitted</th>
                <th className="pb-3 pr-3 font-medium">House</th>
                <th className="pb-3 pr-3 font-medium">Scores</th>
                <th className="pb-3 pr-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-muted">
                    No submissions in this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => (
                  <tr
                    key={row.submissionId}
                    className="border-b border-border/70 align-top"
                  >
                    <td className="py-3 pr-3 font-medium text-dark-neutral">
                      {row.name}
                    </td>
                    <td className="py-3 pr-3 text-muted">{row.email}</td>
                    <td className="py-3 pr-3 text-muted">
                      {formatWhen(row.submittedAt)}
                    </td>
                    <td className="py-3 pr-3 text-dark-neutral">
                      {row.assignmentStatus === "needs_review" ? (
                        <span className="text-maroon">
                          Tie:{" "}
                          {row.tiedHouses.map(formatHouseLabel).join(", ")}
                        </span>
                      ) : (
                        formatHouseLabel(row.house)
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono text-xs text-muted">
                      {scoreLine(row)}
                    </td>
                    <td className="py-3 pr-3 capitalize text-muted">
                      {row.assignmentStatus.replace("_", " ")}
                    </td>
                    <td className="py-3">
                      <div className="flex flex-col gap-2">
                        {row.assignmentStatus === "needs_review" ? (
                          <div className="flex flex-wrap gap-1">
                            {row.tiedHouses.map((house) => (
                              <Button
                                key={house}
                                type="button"
                                size="sm"
                                variant="secondary"
                                disabled={pending}
                                onClick={() =>
                                  run(() =>
                                    resolveSortingTie({
                                      assignmentId: row.assignmentId,
                                      house,
                                    })
                                  )
                                }
                              >
                                Pick {HOUSE_LABELS[house]}
                              </Button>
                            ))}
                          </div>
                        ) : null}
                        {row.assignmentStatus === "provisional" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={pending}
                            onClick={() =>
                              run(() =>
                                finalizeSortingAssignment(row.assignmentId)
                              )
                            }
                          >
                            Finalize
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={pending}
                          onClick={() => {
                            if (
                              !window.confirm(
                                `Reset ${row.email}? They can retake the quiz.`
                              )
                            ) {
                              return;
                            }
                            run(() =>
                              resetSortingSubmission(row.submissionId)
                            );
                          }}
                        >
                          Reset
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
