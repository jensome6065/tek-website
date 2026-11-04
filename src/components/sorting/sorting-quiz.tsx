"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import {
  submitSortingQuiz,
  type SortingActionState,
} from "@/lib/actions/sorting";
import { sortingQuizContentV1 } from "@/lib/sorting/content/v1";
import type { AnswerSelectionMap } from "@/lib/sorting/types";
import { DinoSprite } from "@/components/shared/dino-sprite";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type Step = "identity" | "questions";

const initialState: SortingActionState = {
  success: false,
  message: "",
};

const totalQuestions = sortingQuizContentV1.questions.length;

export function SortingQuiz() {
  const [step, setStep] = useState<Step>("identity");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [identityErrors, setIdentityErrors] = useState<{
    name?: string;
    email?: string;
  }>({});
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerSelectionMap>({});
  const [state, formAction, pending] = useActionState(
    submitSortingQuiz,
    initialState
  );
  const prefersReducedMotion = usePrefersReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const formId = useId();

  useEffect(() => {
    if (prefersReducedMotion) return;
    headingRef.current?.focus();
  }, [step, questionIndex, prefersReducedMotion, state.success]);

  if (state.success) {
    return (
      <div
        className="rounded-3xl bg-card p-8 text-center shadow-soft sm:p-12"
        role="status"
        aria-live="polite"
      >
        <div className={cn(!prefersReducedMotion && "dino-hop")}>
          <DinoSprite size={52} tone="brand" />
        </div>
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-5 text-2xl font-semibold tracking-tight text-dark-neutral sm:text-3xl outline-none"
        >
          You&apos;re sorted (almost)
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted leading-relaxed">
          {state.message ||
            "Your responses are in. Your house will be revealed at the sorting ceremony."}
        </p>
        <p className="mx-auto mt-4 max-w-sm text-sm text-muted">
          Stick around for the live reveal. No peeking.
        </p>
      </div>
    );
  }

  if (step === "identity") {
    return (
      <div className="rounded-3xl bg-card p-8 shadow-soft sm:p-10">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-2xl font-semibold tracking-tight text-dark-neutral outline-none"
        >
          Before you begin
        </h2>
        <p className="mt-2 text-muted leading-relaxed">
          Enter your name and UMass email. You&apos;ll answer {totalQuestions}{" "}
          questions (about 10-15 minutes). Your house stays secret until the
          ceremony.
        </p>

        <form
          className="mt-8 space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const nextErrors: { name?: string; email?: string } = {};
            const trimmedName = name.trim();
            const trimmedEmail = email.trim();

            if (trimmedName.length < 2) {
              nextErrors.name = "Please enter your name.";
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
              nextErrors.email = "Please enter a valid email.";
            }

            setIdentityErrors(nextErrors);
            if (Object.keys(nextErrors).length > 0) return;

            setName(trimmedName);
            setEmail(trimmedEmail.toLowerCase());
            setStep("questions");
          }}
        >
          <div className="space-y-2">
            <Label htmlFor={`${formId}-name`}>Name</Label>
            <Input
              id={`${formId}-name`}
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
              aria-invalid={!!identityErrors.name}
              aria-describedby={
                identityErrors.name ? `${formId}-name-error` : undefined
              }
            />
            {identityErrors.name && (
              <p
                id={`${formId}-name-error`}
                className="text-sm text-maroon"
                role="alert"
              >
                {identityErrors.name}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${formId}-email`}>UMass email</Label>
            <Input
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="netid@umass.edu"
              aria-invalid={!!identityErrors.email}
              aria-describedby={
                identityErrors.email ? `${formId}-email-error` : undefined
              }
            />
            {identityErrors.email && (
              <p
                id={`${formId}-email-error`}
                className="text-sm text-maroon"
                role="alert"
              >
                {identityErrors.email}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full sm:w-auto">
            Start the quiz
          </Button>
        </form>
      </div>
    );
  }

  const question = sortingQuizContentV1.questions[questionIndex]!;
  const selected = answers[question.id];
  const isLast = questionIndex === totalQuestions - 1;
  const progress = ((questionIndex + 1) / totalQuestions) * 100;

  return (
    <div className="rounded-3xl bg-card p-8 shadow-soft sm:p-10">
      <div className="flex items-center justify-between gap-4 text-sm text-muted">
        <p className="font-medium text-medium-blue">
          Question {questionIndex + 1} of {totalQuestions}
        </p>
        <p className="truncate text-right">{name}</p>
      </div>

      <div
        className="mt-4 h-2 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        aria-label="Quiz progress"
      >
        <div
          className={cn(
            "h-full rounded-full bg-brand",
            !prefersReducedMotion && "transition-[width] duration-300 ease-out"
          )}
          style={{ width: `${progress}%` }}
        />
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="mt-8 text-xl font-semibold tracking-tight text-dark-neutral sm:text-2xl outline-none"
      >
        {question.prompt}
      </h2>

      <fieldset className="mt-6 space-y-3 border-0 p-0">
        <legend className="sr-only">Choose one answer</legend>
        {question.options.map((option) => {
          const optionId = `${formId}-${option.id}`;
          const isSelected = selected === option.id;
          return (
            <label
              key={option.id}
              htmlFor={optionId}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors",
                isSelected
                  ? "border-medium-blue bg-medium-blue/10 shadow-soft"
                  : "border-border bg-background hover:border-light-blue"
              )}
            >
              <input
                id={optionId}
                type="radio"
                name={question.id}
                value={option.id}
                checked={isSelected}
                onChange={() =>
                  setAnswers((current) => ({
                    ...current,
                    [question.id]: option.id,
                  }))
                }
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--medium-blue)]"
              />
              <span className="text-sm leading-relaxed text-dark-neutral sm:text-base">
                {option.label}
              </span>
            </label>
          );
        })}
      </fieldset>

      {!state.success &&
      (state.message ||
        state.errors?.answers ||
        state.errors?.email ||
        state.errors?.form) ? (
        <p className="mt-4 text-sm text-maroon" role="alert">
          {state.errors?.email?.[0] ??
            state.errors?.answers?.[0] ??
            state.errors?.form?.[0] ??
            state.message}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="secondary"
          disabled={questionIndex === 0 || pending}
          onClick={() => setQuestionIndex((index) => Math.max(0, index - 1))}
        >
          Back
        </Button>

        {!isLast ? (
          <Button
            type="button"
            size="lg"
            disabled={!selected}
            onClick={() =>
              setQuestionIndex((index) =>
                Math.min(totalQuestions - 1, index + 1)
              )
            }
          >
            Next
          </Button>
        ) : (
          <form action={formAction}>
            <input type="hidden" name="name" value={name} />
            <input type="hidden" name="email" value={email} />
            <input
              type="hidden"
              name="quizContentId"
              value={sortingQuizContentV1.id}
            />
            <input
              type="hidden"
              name="answers"
              value={JSON.stringify(answers)}
            />
            <Button
              type="submit"
              size="lg"
              disabled={!selected || pending}
              className="w-full sm:w-auto"
            >
              {pending ? (
                <span className="inline-flex items-center gap-2">
                  <DinoSprite
                    size={18}
                    tone="inherit"
                    className={cn(!prefersReducedMotion && "dino-bob")}
                  />
                  Submitting…
                </span>
              ) : (
                "Submit sorting"
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
