"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import {
  completeSortingCeremony,
  revealSortingAssignment,
} from "@/lib/actions/sorting-admin";
import type { CeremonyData, CeremonyMember } from "@/lib/sorting/admin-data";
import { HOUSE_IDS } from "@/lib/sorting/constants";
import { HOUSE_LABELS } from "@/lib/sorting/house-labels";
import type { HouseId } from "@/lib/sorting/types";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Phase = "intro" | "reveal" | "rosters" | "done";

const HOUSE_ACCENT: Record<HouseId, string> = {
  analysts: "from-[#2b3c67] to-[#4a5f94]",
  diplomats: "from-[#881c1c] to-[#a83535]",
  sentinels: "from-[#211f33] to-[#3a3650]",
  explorers: "from-[#4a5f94] to-[#99b6df]",
};

function firstPendingIndex(members: CeremonyMember[]): number {
  const idx = members.findIndex((member) => !member.revealedAt);
  return idx === -1 ? members.length : idx;
}

export function SortingCeremony({ data }: { data: CeremonyData }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const members = data.members;
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(() => firstPendingIndex(members));
  const [houseVisible, setHouseVisible] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(
    () =>
      new Set(
        members
          .filter((member) => member.revealedAt)
          .map((member) => member.assignmentId)
      )
  );
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const current: CeremonyMember | null =
    index >= 0 && index < members.length ? members[index]! : null;

  const pendingCount = members.filter(
    (member) => !revealedIds.has(member.assignmentId)
  ).length;

  const rosters = useMemo(() => {
    const map: Record<HouseId, CeremonyMember[]> = {
      analysts: [],
      diplomats: [],
      sentinels: [],
      explorers: [],
    };
    for (const member of members) {
      if (revealedIds.has(member.assignmentId)) {
        map[member.house].push(member);
      }
    }
    for (const house of HOUSE_IDS) {
      map[house].sort((a, b) => a.name.localeCompare(b.name));
    }
    return map;
  }, [members, revealedIds]);

  const persistReveal = useCallback((assignmentId: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      next.add(assignmentId);
      return next;
    });
    startTransition(async () => {
      const result = await revealSortingAssignment(assignmentId);
      if (!result.success) setMessage(result.message);
    });
  }, []);

  const showHouse = useCallback(() => {
    if (!current || houseVisible) return;
    setHouseVisible(true);
    if (!revealedIds.has(current.assignmentId)) {
      persistReveal(current.assignmentId);
    }
  }, [current, houseVisible, persistReveal, revealedIds]);

  const goNext = useCallback(() => {
    if (!current) {
      setPhase("rosters");
      return;
    }
    if (!houseVisible) {
      showHouse();
      return;
    }
    const nextIndex = index + 1;
    if (nextIndex >= members.length) {
      setPhase("rosters");
      setHouseVisible(false);
      return;
    }
    setIndex(nextIndex);
    setHouseVisible(revealedIds.has(members[nextIndex]!.assignmentId));
  }, [
    current,
    houseVisible,
    showHouse,
    index,
    members,
    revealedIds,
  ]);

  useEffect(() => {
    if (phase !== "reveal") return;

    function onKey(event: KeyboardEvent) {
      if (
        event.key === " " ||
        event.key === "Enter" ||
        event.key === "ArrowRight"
      ) {
        event.preventDefault();
        goNext();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, goNext]);

  function startCeremony() {
    if (members.length === 0 || index >= members.length) {
      setPhase("rosters");
      return;
    }
    setHouseVisible(false);
    setPhase("reveal");
  }

  function finishCeremony() {
    startTransition(async () => {
      const result = await completeSortingCeremony(data.cycle.id);
      setMessage(result.message);
      if (result.success) setPhase("done");
    });
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-[#0c0b12] text-[#f4f3ef]">
      <div className="mx-auto flex min-h-full max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-12">
        <div className="flex items-center justify-between gap-4 text-sm text-white/60">
          <p>{data.cycle.label}</p>
          <Link
            href="/sorting/admin"
            className="rounded-full border border-white/15 px-3 py-1.5 hover:border-white/40 hover:text-white"
          >
            Exit to admin
          </Link>
        </div>

        {data.unresolvedTieCount > 0 && phase === "intro" ? (
          <p className="mt-4 rounded-2xl border border-[#e07878]/40 bg-[#e07878]/10 px-4 py-3 text-sm text-[#e07878]">
            {data.unresolvedTieCount} submission
            {data.unresolvedTieCount === 1 ? "" : "s"} still need tie review in
            admin before they can appear here.
          </p>
        ) : null}

        {message ? (
          <p className="mt-4 text-sm text-[#99b6df]" role="status">
            {message}
          </p>
        ) : null}

        {phase === "intro" ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[#99b6df]">
              TEK House Sorting
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">
              The ceremony
            </h1>
            <p className="mt-4 max-w-xl text-lg text-white/70">
              {members.length} members ready
              {pendingCount < members.length
                ? ` (${pendingCount} left to reveal)`
                : ""}
              . Use Space or Next for each reveal. Fullscreen (F11) works best on
              a projector.
            </p>
            <Button
              type="button"
              size="lg"
              className="mt-10"
              onClick={startCeremony}
            >
              {pendingCount === 0 ? "View rosters" : "Begin reveals"}
            </Button>
          </div>
        ) : null}

        {phase === "reveal" && current ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="text-sm uppercase tracking-[0.2em] text-white/50">
              {index + 1} / {members.length}
            </p>
            <h2 className="mt-6 text-4xl font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              {current.name}
            </h2>

            <div className="mt-10 min-h-[7rem]">
              {houseVisible ? (
                <div
                  className={cn(
                    "inline-flex flex-col items-center rounded-3xl bg-gradient-to-br px-10 py-6 shadow-elevated",
                    HOUSE_ACCENT[current.house],
                    !prefersReducedMotion && "ceremony-reveal"
                  )}
                >
                  <p className="text-sm uppercase tracking-[0.2em] text-white/80">
                    Sorted into
                  </p>
                  <p className="mt-2 text-3xl font-semibold sm:text-5xl">
                    {HOUSE_LABELS[current.house]}
                  </p>
                </div>
              ) : (
                <p className="text-lg text-white/45">
                  Press Space or Next to reveal
                </p>
              )}
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                size="lg"
                disabled={pending}
                onClick={goNext}
              >
                {!houseVisible
                  ? "Reveal house"
                  : index + 1 >= members.length
                    ? "See rosters"
                    : "Next member"}
              </Button>
            </div>
          </div>
        ) : null}

        {phase === "rosters" || phase === "done" ? (
          <div className="flex flex-1 flex-col py-8">
            <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-5xl">
              {phase === "done" ? "Houses revealed" : "House rosters"}
            </h2>
            <p className="mt-3 text-center text-white/60">
              {revealedIds.size} revealed
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {HOUSE_IDS.map((house) => (
                <div
                  key={house}
                  className="rounded-3xl border border-white/10 bg-white/5 p-6"
                >
                  <div
                    className={cn(
                      "inline-flex rounded-full bg-gradient-to-r px-4 py-1.5 text-sm font-medium",
                      HOUSE_ACCENT[house]
                    )}
                  >
                    {HOUSE_LABELS[house]}
                  </div>
                  <ul className="mt-5 space-y-2">
                    {rosters[house].length === 0 ? (
                      <li className="text-white/40">No members yet</li>
                    ) : (
                      rosters[house].map((member) => (
                        <li
                          key={member.assignmentId}
                          className="text-lg text-white/90"
                        >
                          {member.name}
                        </li>
                      ))
                    )}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {phase === "rosters" ? (
                <Button
                  type="button"
                  size="lg"
                  disabled={pending}
                  onClick={finishCeremony}
                >
                  Mark ceremony complete
                </Button>
              ) : null}
              <Button asChild variant="secondary" size="lg">
                <Link href="/sorting/admin">Back to admin</Link>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
