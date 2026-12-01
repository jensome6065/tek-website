"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import {
  completeSortingCeremony,
  revealSortingAssignment,
} from "@/lib/actions/sorting-admin";
import type { CeremonyData, CeremonyMember } from "@/lib/sorting/admin-data";
import { HOUSE_IDS } from "@/lib/sorting/constants";
import { HOUSES } from "@/lib/sorting/house-labels";
import type { HouseId } from "@/lib/sorting/types";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { DinoSprite } from "@/components/shared/dino-sprite";
import { cn } from "@/lib/utils";

type Phase = "intro" | "houses" | "reveal" | "rosters" | "done";

function firstPendingIndex(members: CeremonyMember[]): number {
  const idx = members.findIndex((member) => !member.revealedAt);
  return idx === -1 ? members.length : idx;
}

export function SortingCeremony({
  data,
  demo = false,
}: {
  data: CeremonyData;
  /** Practice mode: nothing is saved (no reveals, no cycle completion). */
  demo?: boolean;
}) {
  const exitHref = demo ? "/sorting" : "/sorting/admin";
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

  const persistReveal = useCallback(
    (assignmentId: string) => {
      setRevealedIds((prev) => {
        const next = new Set(prev);
        next.add(assignmentId);
        return next;
      });
      if (demo) return;
      startTransition(async () => {
        const result = await revealSortingAssignment(assignmentId);
        if (!result.success) setMessage(result.message);
      });
    },
    [demo]
  );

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
  }, [current, houseVisible, showHouse, index, members, revealedIds]);

  /** Houses screen → one-at-a-time reveals (or straight to rosters). */
  const startReveals = useCallback(() => {
    if (members.length === 0 || index >= members.length) {
      setPhase("rosters");
      return;
    }
    setHouseVisible(false);
    setPhase("reveal");
  }, [index, members.length]);

  useEffect(() => {
    if (phase !== "houses" && phase !== "reveal") return;

    function onKey(event: KeyboardEvent) {
      // Space/Enter/→ on a keyboard; PageDown is what presentation clickers send.
      if (
        event.key === " " ||
        event.key === "Enter" ||
        event.key === "ArrowRight" ||
        event.key === "PageDown"
      ) {
        event.preventDefault();
        if (phase === "houses") startReveals();
        else goNext();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, goNext, startReveals]);

  /** Intro → the four houses and their founders. */
  function startCeremony() {
    setPhase("houses");
  }

  function finishCeremony() {
    if (demo) {
      setPhase("done");
      return;
    }
    startTransition(async () => {
      const result = await completeSortingCeremony(data.cycle.id);
      setMessage(result.message);
      if (result.success) setPhase("done");
    });
  }

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-black text-white">
      <div className="mx-auto flex min-h-full max-w-6xl flex-col px-6 py-8 sm:px-10 sm:py-10">
        <div className="flex items-center justify-between gap-4 text-sm text-white/40">
          <p className="lowercase">
            {data.cycle.label}
            {demo && (
              <span className="ml-2 rounded-full border border-white/15 px-2 py-0.5 text-xs">
                demo · nothing is saved
              </span>
            )}
          </p>
          <Link
            href={exitHref}
            className="rounded-full px-3 py-1.5 transition-colors hover:text-white"
          >
            exit
          </Link>
        </div>

        {data.unresolvedTieCount > 0 && phase === "intro" ? (
          <p className="mt-4 rounded-2xl border border-red-400/40 px-4 py-3 text-sm text-red-400">
            {data.unresolvedTieCount} submission
            {data.unresolvedTieCount === 1 ? "" : "s"} still need tie review in
            admin before they can appear here.
          </p>
        ) : null}

        {message ? (
          <p className="mt-4 text-sm text-red-400" role="status">
            {message}
          </p>
        ) : null}

        {phase === "intro" ? (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="quiz-fade-in">
              <DinoSprite size={56} tone="inherit" className="!bg-white" />
            </div>
            <p
              style={{ animationDelay: "150ms" }}
              className="quiz-fade-in mt-8 text-sm tracking-[0.3em] text-white/50"
            >
              tek house sorting
            </p>
            <h1
              style={{ animationDelay: "300ms" }}
              className="quiz-fade-in mt-3 text-5xl font-semibold tracking-tight sm:text-7xl"
            >
              the ceremony
            </h1>
            <p
              style={{ animationDelay: "450ms" }}
              className="quiz-fade-in mt-5 text-lg text-white/50"
            >
              {members.length} members ready
              {pendingCount < members.length
                ? ` · ${pendingCount} left to reveal`
                : ""}
            </p>
            <button
              type="button"
              onClick={startCeremony}
              style={{ animationDelay: "600ms" }}
              className="quiz-fade-in mt-12 rounded-full bg-white px-10 py-4 text-base font-semibold text-black transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              begin
            </button>
          </div>
        ) : null}

        {phase === "houses" ? (
          // Founders screen; click anywhere (or a key) continues to reveals.
          <div
            onClick={startReveals}
            className="flex flex-1 cursor-pointer select-none flex-col justify-center py-10"
          >
            <h2 className="quiz-fade-in text-center text-4xl font-semibold tracking-tight sm:text-6xl">
              four houses. four founders.
            </h2>
            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {HOUSE_IDS.map((house, houseIndex) => (
                <section
                  key={house}
                  style={{ animationDelay: `${700 + houseIndex * 600}ms` }}
                  className="quiz-fade-in border-t border-white/25 pt-6"
                >
                  <p className="text-sm lowercase tracking-wide text-white/50">
                    house of {HOUSES[house].founder}
                  </p>
                  <h3 className="mt-2 text-4xl font-semibold lowercase tracking-tight sm:text-5xl">
                    {HOUSES[house].name}
                  </h3>
                  <p className="mt-4 leading-relaxed text-white/60">
                    {HOUSES[house].description}
                  </p>
                </section>
              ))}
            </div>
          </div>
        ) : null}

        {phase === "reveal" && current ? (
          // No on-screen controls: a click anywhere (or a key) advances.
          <div
            onClick={() => {
              if (!pending) goNext();
            }}
            className="flex flex-1 cursor-pointer select-none flex-col items-center justify-center text-center"
          >
            <p className="text-sm tracking-[0.3em] text-white/30">
              {index + 1} / {members.length}
            </p>
            <h2
              key={current.assignmentId}
              className="quiz-fade-in mt-6 text-5xl font-semibold tracking-tight sm:text-7xl lg:text-8xl"
            >
              {current.name}
            </h2>

            <div className="mt-12 min-h-[10rem]">
              {houseVisible ? (
                <div
                  key={`${current.assignmentId}-house`}
                  className={cn(!prefersReducedMotion && "ceremony-reveal")}
                >
                  <p className="text-sm tracking-[0.3em] text-white/50">
                    welcome to
                  </p>
                  <p className="mt-3 text-6xl font-semibold lowercase tracking-tight sm:text-8xl">
                    {HOUSES[current.house].name}
                  </p>
                  <p className="mt-4 lowercase text-white/50">
                    house of {HOUSES[current.house].founder}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {phase === "rosters" || phase === "done" ? (
          <div className="flex flex-1 flex-col justify-center py-10">
            <h2 className="quiz-fade-in text-center text-4xl font-semibold tracking-tight sm:text-6xl">
              the houses
            </h2>
            <p className="quiz-fade-in mt-3 text-center text-white/40">
              {phase === "done"
                ? "ceremony complete"
                : `${revealedIds.size} revealed`}
            </p>

            <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {HOUSE_IDS.map((house, houseIndex) => (
                <section
                  key={house}
                  style={{ animationDelay: `${200 + houseIndex * 150}ms` }}
                  className="quiz-fade-in border-t border-white/25 pt-6"
                >
                  <h3 className="text-3xl font-semibold lowercase tracking-tight sm:text-4xl">
                    {HOUSES[house].name}
                  </h3>
                  <p className="mt-1 text-sm lowercase text-white/40">
                    house of {HOUSES[house].founder}
                  </p>
                  <ul className="mt-5 space-y-1.5">
                    {rosters[house].length === 0 ? (
                      <li className="text-white/30">no members yet</li>
                    ) : (
                      rosters[house].map((member) => (
                        <li
                          key={member.assignmentId}
                          className="text-lg text-white/85"
                        >
                          {member.name}
                        </li>
                      ))
                    )}
                  </ul>
                </section>
              ))}
            </div>

            {phase === "rosters" ? (
              <div className="mt-14 flex justify-center">
                <button
                  type="button"
                  disabled={pending}
                  onClick={finishCeremony}
                  className="rounded-full bg-white px-10 py-4 text-base font-semibold text-black transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-40"
                >
                  complete ceremony
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
