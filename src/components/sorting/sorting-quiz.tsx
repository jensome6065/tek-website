"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import {
  submitSortingQuiz,
  type SortingActionState,
} from "@/lib/actions/sorting";
import type {
  AnswerSelectionMap,
  PublicQuestion,
  PublicQuizContent,
} from "@/lib/sorting/types";
import Image from "next/image";
import { DinoSprite } from "@/components/shared/dino-sprite";
import { PictureRowOptions } from "@/components/sorting/picture-row-options";
import {
  MONEY_SIZES,
  MoneyRain,
  PhotoZoomIntro,
  PopOutKissIntro,
  SlideshowIntro,
  ZoomAwayIntro,
} from "@/components/sorting/question-intros";
import { QuizEnding } from "@/components/sorting/quiz-ending";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";

type Step = "identity" | "questions";

/** Image URLs a question will show, so they can be fetched ahead of time. */
function imagesFor(question: PublicQuestion): string[] {
  const urls: string[] = [];
  const intro = question.intro;
  if (intro?.kind === "photo-zoom" || intro?.kind === "zoom-away") {
    urls.push(intro.src);
  }
  if (intro?.kind === "slideshow") {
    urls.push(...intro.slides.map((slide) => slide.src));
  }
  if (intro?.kind === "pop-out-kiss") urls.push(intro.photo, intro.cutout);
  if (question.media?.kind === "image") urls.push(question.media.src);
  if (question.media?.poster) urls.push(question.media.poster);
  if (question.outro) urls.push(question.outro.src);
  for (const option of question.options) {
    if (option.image) urls.push(option.image);
  }
  return urls;
}

/** Fisher–Yates shuffle; returns a new array. */
function shuffled<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Between questions: fade out, then stay black before the next one. */
const LEAVE_MS = 450;
const BLACK_MS = 1000;

const initialState: SortingActionState = {
  success: false,
  message: "",
};

export function SortingQuiz({ content }: { content: PublicQuizContent }) {
  const totalQuestions = content.questions.length;
  const [step, setStep] = useState<Step>("identity");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [identityErrors, setIdentityErrors] = useState<{
    name?: string;
    email?: string;
  }>({});
  // Shuffled once when the quiz starts (client-only, so no hydration mismatch).
  // Answers are keyed by question id, so order never affects scoring.
  const [questions, setQuestions] = useState(content.questions);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerSelectionMap>({});
  // Question intros play once per attempt (not again on Back).
  const [introsPlayed, setIntrosPlayed] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  // Outros (e.g. Anakin) play once, after the person proceeds.
  const [outrosPlayed, setOutrosPlayed] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [showingOutro, setShowingOutro] = useState(false);
  // True while the current question fades out between questions.
  const [leaving, setLeaving] = useState(false);
  // The action state when we last submitted; a different state means the
  // submission came back (e.g. with an error) and the question should show.
  const [stateAtSubmit, setStateAtSubmit] = useState<SortingActionState | null>(
    null
  );
  const transitionTimer = useRef<number | undefined>(undefined);
  const afterOutro = useRef<(() => void) | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  // Videos preloaded at quiz start (kept referenced so they aren't dropped).
  const preloadedVideos = useRef<HTMLVideoElement[]>([]);
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    submitSortingQuiz,
    initialState
  );
  const prefersReducedMotion = usePrefersReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const formId = useId();

  // Each question starts at the top (pictures sit above the prompt). Runs
  // again when an intro finishes, since the prompt only mounts then.
  useEffect(() => {
    overlayRef.current?.scrollTo({ top: 0 });
    if (prefersReducedMotion) return;
    headingRef.current?.focus({ preventScroll: true });
  }, [step, questionIndex, introsPlayed, prefersReducedMotion, state.success]);

  // Every step is a full-screen black overlay; lock the page behind it.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  function enterFullscreen() {
    // Real browser fullscreen where supported (desktop, Android). iPhone
    // Safari has none; the black overlay still fills the screen.
    const root = document.documentElement;
    if (!document.fullscreenElement && root.requestFullscreen) {
      root.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreen() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  if (state.success) {
    return (
      <QuizEnding
        onFinished={() => {
          exitFullscreen();
          router.push("/");
        }}
      />
    );
  }

  if (step === "identity") {
    const inputClass =
      "w-full rounded-2xl border border-white/20 bg-transparent px-5 py-4 text-base text-white placeholder:text-white/30 transition-colors focus:border-white focus:outline-none aria-[invalid=true]:border-red-400";
    return (
      <div className="fixed inset-0 z-[60] overflow-y-auto bg-black text-white">
        <Link
          href="/"
          className="absolute left-5 top-5 rounded-full px-3 py-1.5 text-sm text-white/50 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:left-8 sm:top-6"
        >
          ← tek
        </Link>
        <div className="flex min-h-dvh flex-col items-center justify-center px-5 py-20 sm:px-8">
          <div className="w-full max-w-md">
            <div className="quiz-fade-in">
              <DinoSprite size={44} tone="inherit" className="!bg-white" />
            </div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              style={{ animationDelay: "120ms" }}
              className="quiz-fade-in mt-6 text-3xl font-semibold tracking-tight outline-none sm:text-4xl"
            >
              tek house sorting
            </h2>
            <p
              style={{ animationDelay: "240ms" }}
              className="quiz-fade-in mt-3 leading-relaxed text-white/60"
            >
              {totalQuestions} questions. one herd, four houses. your house
              stays secret until the ceremony.
            </p>

            <form
              noValidate
              style={{ animationDelay: "360ms" }}
              className="quiz-fade-in mt-10 space-y-4"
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
                const order = shuffled(content.questions);
                setQuestions(order);
                setIntrosPlayed(new Set());
                setOutrosPlayed(new Set());
                // Warm the cache so pictures are ready when their question comes.
                for (const url of order.flatMap(imagesFor)) {
                  new window.Image().src = url;
                }
                // Start fetching/decoding videos now, so a video question
                // doesn't freeze the screen when it appears.
                for (const entry of order) {
                  if (entry.media?.kind !== "video") continue;
                  const video = document.createElement("video");
                  video.preload = "auto";
                  video.muted = true;
                  video.src = entry.media.src;
                  video.load();
                  preloadedVideos.current.push(video);
                }
                setQuestionIndex(0);
                setStep("questions");
                enterFullscreen();
              }}
            >
              <div className="space-y-2">
                <label
                  htmlFor={`${formId}-name`}
                  className="text-sm text-white/60"
                >
                  name
                </label>
                <input
                  id={`${formId}-name`}
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="your name"
                  aria-invalid={!!identityErrors.name}
                  aria-describedby={
                    identityErrors.name ? `${formId}-name-error` : undefined
                  }
                  className={inputClass}
                />
                {identityErrors.name && (
                  <p
                    id={`${formId}-name-error`}
                    className="text-sm text-red-400"
                    role="alert"
                  >
                    {identityErrors.name.toLowerCase()}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor={`${formId}-email`}
                  className="text-sm text-white/60"
                >
                  umass email
                </label>
                <input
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
                  className={inputClass}
                />
                {identityErrors.email && (
                  <p
                    id={`${formId}-email-error`}
                    className="text-sm text-red-400"
                    role="alert"
                  >
                    {identityErrors.email.toLowerCase()}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="mt-4 w-full rounded-full bg-white px-8 py-4 text-base font-semibold text-black transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                start
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const question = questions[questionIndex]!;
  const selected = answers[question.id];
  const isLast = questionIndex === totalQuestions - 1;
  const progress = (questionIndex / totalQuestions) * 100;
  const intro =
    question.intro && !introsPlayed.has(question.id) ? question.intro : null;
  const markIntroPlayed = () =>
    setIntrosPlayed((current) => new Set(current).add(question.id));
  // Full-screen intros hide the question until they finish, so the question
  // and options fade in afterwards.
  const fullScreenIntro =
    intro?.kind === "slideshow" ||
    intro?.kind === "zoom-away" ||
    intro?.kind === "pop-out-kiss" ||
    (intro?.kind === "photo-zoom" && intro.finish === "black");
  const inlineIntro = intro?.kind === "photo-zoom" && !fullScreenIntro;

  // Sequence: picture first, then the question, then options, then nav.
  const promptDelay = question.media ? 650 : 0;
  const optionsDelay = question.media ? 950 : 150;
  const navDelay = optionsDelay + question.options.length * 80 + 100;

  function selectAnswer(optionId: string) {
    setAnswers((current) => ({ ...current, [question.id]: optionId }));
  }

  /** Fade the current question out, wait on black, then run `change`. */
  function transition(change: () => void, delay = LEAVE_MS + BLACK_MS) {
    setLeaving(true);
    window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(change, delay);
  }

  function showQuestion(index: number) {
    setQuestionIndex(index);
    setLeaving(false);
  }

  function submit() {
    setStateAtSubmit(state);
    formRef.current?.requestSubmit();
  }

  function proceed() {
    const next = isLast ? submit : () => showQuestion(questionIndex + 1);
    if (question.outro && !outrosPlayed.has(question.id)) {
      // Question fades out under the outro; the black pause follows it.
      setLeaving(true);
      afterOutro.current = next;
      setShowingOutro(true);
    } else {
      transition(next);
    }
  }

  // Hidden while leaving, except once a submission has come back (an error
  // needs the last question visible again).
  const contentHidden =
    leaving && !(stateAtSubmit !== null && state !== stateAtSubmit);

  const errorMessage = !state.success
    ? (state.errors?.email?.[0] ??
      state.errors?.answers?.[0] ??
      state.errors?.form?.[0] ??
      state.message)
    : "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="House sorting quiz"
      ref={overlayRef}
      className="fixed inset-0 z-[60] overflow-y-auto bg-black text-white"
    >
      <div className="flex min-h-dvh flex-col items-center justify-center px-5 pb-32 pt-12 sm:px-8">
        <div
          key={question.id}
          className={cn(
            "w-full",
            question.layout === "picture-row" ? "max-w-4xl" : "max-w-xl",
            contentHidden && "quiz-fade-out pointer-events-none"
          )}
        >
          {!fullScreenIntro && (
            <>
              {question.media?.kind === "image" && (
                <Image
                  src={question.media.src}
                  alt={question.media.alt ?? ""}
                  width={question.media.width}
                  height={question.media.height}
                  unoptimized
                  className="quiz-fade-in mx-auto mb-8 block h-auto max-h-[45vh] w-auto max-w-full rounded-3xl"
                />
              )}
              {question.media?.kind === "video" && (
                // Muted + playsInline so it autoplays on phones; loops forever.
                <video
                  src={question.media.src}
                  poster={question.media.poster}
                  width={question.media.width}
                  height={question.media.height}
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  className="quiz-fade-in mx-auto mb-8 block h-auto max-h-[45vh] w-full rounded-3xl object-cover"
                />
              )}

              <h2
                ref={headingRef}
                tabIndex={-1}
                style={{ animationDelay: `${promptDelay}ms` }}
                className="quiz-fade-in text-2xl font-semibold tracking-tight outline-none sm:text-3xl"
              >
                {question.prompt}
              </h2>

              {inlineIntro ? (
                <PhotoZoomIntro intro={intro} onDone={markIntroPlayed} />
              ) : question.layout === "picture-row" ? (
                <PictureRowOptions
                  question={question}
                  selected={selected}
                  formId={formId}
                  onSelect={selectAnswer}
                />
              ) : (
                <fieldset className="mt-8 space-y-3 border-0 p-0">
                  <legend className="sr-only">Choose one answer</legend>
                  {question.options.map((option, optionIndex) => {
                    const optionId = `${formId}-${option.id}`;
                    const isSelected = selected === option.id;
                    return (
                      <label
                        key={option.id}
                        htmlFor={optionId}
                        style={{
                          animationDelay: `${optionsDelay + optionIndex * 80}ms`,
                        }}
                        className={cn(
                          "quiz-fade-in block cursor-pointer rounded-2xl border px-5 py-4 text-base leading-snug transition-colors duration-200 sm:text-lg",
                          "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white/70",
                          isSelected
                            ? "border-white bg-white text-black"
                            : "border-white/15 text-white/70 hover:border-white/60 hover:bg-white/10 hover:text-white"
                        )}
                      >
                        <input
                          id={optionId}
                          type="radio"
                          name={question.id}
                          value={option.id}
                          checked={isSelected}
                          onChange={() => selectAnswer(option.id)}
                          className="sr-only"
                        />
                        {option.label}
                      </label>
                    );
                  })}
                </fieldset>
              )}

              {errorMessage ? (
                <p className="mt-4 text-sm text-red-400" role="alert">
                  {errorMessage}
                </p>
              ) : null}

              {!inlineIntro && (
                <div
                  style={{ animationDelay: `${navDelay}ms` }}
                  className="quiz-fade-in mt-10 flex items-center justify-between"
                >
                  <button
                    type="button"
                    disabled={questionIndex === 0 || pending || contentHidden}
                    onClick={() =>
                      transition(() => showQuestion(questionIndex - 1))
                    }
                    className="rounded-full px-4 py-2 text-sm text-white/50 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:invisible"
                  >
                    back
                  </button>
                  <button
                    type="button"
                    disabled={!selected || pending || contentHidden}
                    onClick={proceed}
                    className="rounded-full bg-white px-8 py-3 text-sm font-semibold text-black transition-[opacity,transform] hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:scale-100"
                  >
                    {isLast ? (pending ? "submitting…" : "submit") : "next"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Submitted programmatically by submit() on the last question. */}
      <form ref={formRef} action={formAction} className="hidden">
        <input type="hidden" name="name" value={name} />
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="quizContentId" value={content.id} />
        <input type="hidden" name="answers" value={JSON.stringify(answers)} />
      </form>

      {intro?.kind === "money-rain" && <MoneyRain onDone={markIntroPlayed} />}
      {intro?.kind === "photo-zoom" && fullScreenIntro && (
        <PhotoZoomIntro intro={intro} onDone={markIntroPlayed} />
      )}
      {intro?.kind === "slideshow" && (
        <SlideshowIntro intro={intro} onDone={markIntroPlayed} />
      )}
      {intro?.kind === "zoom-away" && (
        <ZoomAwayIntro intro={intro} onDone={markIntroPlayed} />
      )}
      {intro?.kind === "pop-out-kiss" && (
        <PopOutKissIntro intro={intro} onDone={markIntroPlayed} />
      )}
      {showingOutro && question.outro && (
        <SlideshowIntro
          intro={{ kind: "slideshow", slides: [question.outro] }}
          onDone={() => {
            setOutrosPlayed((current) => new Set(current).add(question.id));
            setShowingOutro(false);
            const next = afterOutro.current;
            afterOutro.current = null;
            if (next) transition(next, BLACK_MS);
          }}
        />
      )}

      {/* Pre-draw the money emoji at the rain's sizes so the first rain
          doesn't hitch (near-invisible; fully transparent text may be skipped). */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 flex opacity-[0.01]"
      >
        {MONEY_SIZES.map((size) => (
          <span key={size} style={{ fontSize: size }}>
            💵
          </span>
        ))}
      </div>

      {/* Progress: a line along the bottom with the dino at its tip. */}
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[61] bg-gradient-to-t from-black via-black/90 to-transparent px-8 pb-8 pt-10 sm:px-12"
      >
        <div className="relative h-12">
          <div className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-white/15" />
          <div
            className="absolute bottom-0 left-0 h-[2px] rounded-full bg-white transition-[width] duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
          <div
            className="absolute bottom-[2px] transition-[left] duration-700 ease-out"
            style={{ left: `${progress}%`, transform: "translateX(-50%)" }}
          >
            <div key={questionIndex} className="dino-step text-white">
              {/* !bg-white: globals' .dino-sprite would otherwise force the dark color. */}
              <DinoSprite size={34} tone="inherit" className="!bg-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
