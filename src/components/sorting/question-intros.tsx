"use client";

import Image from "next/image";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import type { QuestionIntro } from "@/lib/sorting/types";
import { cn } from "@/lib/utils";

/** Extra time after an intro's expected length before the safety net fires. */
const FALLBACK_SLACK_MS = 4000;

/**
 * Returns a `finish` that calls onDone exactly once: when the animation
 * reports it ended, or after `expectedMs` + slack as a safety net (e.g. a
 * phone paused animations in the background), so nobody gets stuck.
 */
function useFinishOnce(onDone: () => void, expectedMs: number) {
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDoneRef.current();
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(finish, expectedMs + FALLBACK_SLACK_MS);
    return () => window.clearTimeout(timer);
  }, [finish, expectedMs]);
  return finish;
}

const BILL_COUNT = 30;
/**
 * Bills use a few fixed sizes (not random ones) so the emoji is drawn only a
 * few times; the quiz pre-draws these sizes so the rain starts without a hitch.
 */
export const MONEY_SIZES = [30, 38, 46] as const;
const RAIN_MS = 4200;

type Bill = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  spin: number;
  sway: number;
};

/** Random layout for one rain; called once via the useState initializer. */
function makeBills(): Bill[] {
  return Array.from({ length: BILL_COUNT }, (_, index) => ({
    id: index,
    left: Math.random() * 100,
    delay: Math.random() * 1100,
    duration: 1900 + Math.random() * 1300,
    size: MONEY_SIZES[Math.floor(Math.random() * MONEY_SIZES.length)]!,
    spin: (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 300),
    sway: 12 + Math.random() * 26,
  }));
}

/** Bills fall from the top of the screen once; never blocks the options. */
export function MoneyRain({ onDone }: { onDone: () => void }) {
  const [bills] = useState(makeBills);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  useEffect(() => {
    const timer = window.setTimeout(() => onDoneRef.current(), RAIN_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Portal: the question wrapper is transformed, which would trap `fixed`.
  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
    >
      {bills.map((bill) => (
        <span
          key={bill.id}
          className="money-fall absolute top-0"
          style={
            {
              left: `${bill.left}%`,
              animationDelay: `${bill.delay}ms`,
              animationDuration: `${bill.duration}ms`,
              "--money-spin": `${bill.spin}deg`,
            } as CSSProperties
          }
        >
          <span
            className="money-sway block"
            style={
              {
                fontSize: bill.size,
                "--money-sway": `${bill.sway}px`,
              } as CSSProperties
            }
          >
            💵
          </span>
        </span>
      ))}
    </div>,
    document.body
  );
}

/**
 * Photo fades in, zooms to (focusX, focusY), then fades out. Calls onDone
 * when finished so the caller can reveal the options. If the image fails to
 * load, it calls onDone right away so the quiz is never stuck.
 */
export function PhotoZoomIntro({
  intro,
  onDone,
}: {
  intro: Extract<QuestionIntro, { kind: "photo-zoom" }>;
  onDone: () => void;
}) {
  const finish = useFinishOnce(onDone, intro.finish === "black" ? 3600 : 3200);
  const [loaded, setLoaded] = useState(false);
  const style = {
    transformOrigin: `${intro.focusX}% ${intro.focusY}%`,
    "--zoom": intro.zoom ?? 3.2,
  } as CSSProperties;

  if (intro.finish === "black") {
    // Full screen on black, zoom into the
    // focus point, cover with black. The question underneath is already in
    // its black theme, so removing this layer is seamless.
    return createPortal(
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black"
      >
        <Image
          src={intro.src}
          alt=""
          width={intro.width}
          height={intro.height}
          unoptimized
          priority
          onLoad={() => setLoaded(true)}
          onError={finish}
          onAnimationEnd={finish}
          className={cn(
            "h-auto max-h-[80vh] w-auto max-w-[92vw]",
            loaded ? "photo-zoom-black" : "opacity-0"
          )}
          style={style}
        />
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-black",
            loaded ? "fade-to-black" : "opacity-0"
          )}
        />
      </div>,
      document.body
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mt-6 flex h-[min(55vh,480px)] w-full items-center justify-center overflow-hidden rounded-2xl"
    >
      <Image
        src={intro.src}
        alt=""
        width={intro.width}
        height={intro.height}
        unoptimized
        priority
        onLoad={() => setLoaded(true)}
        onError={finish}
        onAnimationEnd={finish}
        // Image box matches the image's aspect, so % origin hits the focus point.
        className={
          loaded ? "photo-zoom h-full w-auto" : "h-full w-auto opacity-0"
        }
        style={style}
      />
    </div>
  );
}

/** How far the cutout grows/lifts when stepping out of the photo. */
const POP_SCALE = 1.34;
const POP_LIFT = -3; // % of its own height
/** Heart width as a fraction of the photo width. */
const HEART_WIDTH = 70;
const HEART_PATH =
  "M50 88 C 20 68, 4 50, 4 32 C 4 16, 16 6, 29 6 C 39 6, 46 12, 50 20 C 54 12, 61 6, 71 6 C 84 6, 96 16, 96 32 C 96 50, 80 68, 50 88 Z";

/**
 * Photo → person steps out of it → a single heart outline draws itself
 * around their face → everything fades away (≈4.6s), then finish.
 */
export function PopOutKissIntro({
  intro,
  onDone,
}: {
  intro: Extract<QuestionIntro, { kind: "pop-out-kiss" }>;
  onDone: () => void;
}) {
  const finish = useFinishOnce(onDone, 4600);
  const [loadedCount, setLoadedCount] = useState(0);
  const ready = loadedCount >= 2;
  const markLoaded = () => setLoadedCount((count) => count + 1);

  // Where the face ends up after the cutout scales from bottom-center.
  const faceX = 50 + (intro.faceX - 50) * POP_SCALE;
  const faceY = 100 + (intro.faceY - 100) * POP_SCALE + POP_LIFT * POP_SCALE;

  return createPortal(
    <div
      aria-hidden="true"
      onAnimationEnd={(event) => {
        // Children animate too; only the layer's own fade-out ends the intro.
        if (event.target === event.currentTarget) finish();
      }}
      className={cn(
        "fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black",
        ready ? "pop-layer" : "opacity-0"
      )}
    >
      <div
        className="relative mt-[14vh]"
        style={{
          width: "min(64vw, 44vh)",
          aspectRatio: `${intro.width} / ${intro.height}`,
        }}
      >
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={intro.photo}
            alt=""
            fill
            unoptimized
            priority
            sizes="64vw"
            onLoad={markLoaded}
            onError={finish}
            className={cn("object-cover", ready && "pop-photo")}
          />
        </div>

        {/* Cutout sits exactly over the photo, then grows out of it. */}
        <Image
          src={intro.cutout}
          alt=""
          fill
          unoptimized
          priority
          sizes="90vw"
          onLoad={markLoaded}
          onError={finish}
          className={cn("object-cover", ready ? "pop-cutout" : "opacity-0")}
          style={{
            transformOrigin: "50% 100%",
            ["--pop-scale" as string]: POP_SCALE,
            ["--pop-lift" as string]: `${POP_LIFT}%`,
          }}
        />

        {ready && (
          <svg
            viewBox="0 0 100 94"
            className="pointer-events-none absolute overflow-visible"
            style={{
              left: `${faceX}%`,
              top: `${faceY}%`,
              width: `${HEART_WIDTH}%`,
              // Heart's visual middle sits a little above its box center.
              transform: "translate(-50%, -46%)",
            }}
          >
            <path
              d={HEART_PATH}
              className="heart-draw"
              fill="none"
              stroke="#ff4f8b"
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray={1}
              style={{ filter: "drop-shadow(0 0 6px rgba(255, 79, 139, 0.8))" }}
            />
          </svg>
        )}
      </div>
    </div>,
    document.body
  );
}

/**
 * Picture appears full screen on black and zooms in until it disappears
 * (≈2.4s); finish lets the question and options fade in.
 */
export function ZoomAwayIntro({
  intro,
  onDone,
}: {
  intro: Extract<QuestionIntro, { kind: "zoom-away" }>;
  onDone: () => void;
}) {
  const finish = useFinishOnce(onDone, 2400);
  const [loaded, setLoaded] = useState(false);

  return createPortal(
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-black p-6"
    >
      <Image
        src={intro.src}
        alt=""
        width={intro.width}
        height={intro.height}
        unoptimized
        priority
        onLoad={() => setLoaded(true)}
        onError={finish}
        onAnimationEnd={finish}
        className={cn(
          "h-auto max-h-[75vh] w-auto max-w-[min(90vw,640px)] rounded-3xl",
          loaded ? "zoom-away" : "opacity-0"
        )}
      />
    </div>,
    document.body
  );
}

/**
 * Black screen; each slide fades in, holds, and fades out in turn. After the
 * last slide the black layer fades away, revealing the question and options.
 */
export function SlideshowIntro({
  intro,
  onDone,
}: {
  intro: Extract<QuestionIntro, { kind: "slideshow" }>;
  onDone: () => void;
}) {
  const finish = useFinishOnce(onDone, intro.slides.length * 2400 + 700);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const finished = index >= intro.slides.length;
  const slide = intro.slides[index];

  function next() {
    setLoaded(false);
    setIndex((current) => current + 1);
  }

  return createPortal(
    <div
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (finished && event.target === event.currentTarget) finish();
      }}
      className={cn(
        "fixed inset-0 z-[70] flex items-center justify-center bg-black p-6",
        finished && "slideshow-out"
      )}
    >
      {slide && (
        <Image
          key={index}
          src={slide.src}
          alt=""
          width={slide.width}
          height={slide.height}
          unoptimized
          priority
          onLoad={() => setLoaded(true)}
          // A slide that fails to load is skipped, never blocks the quiz.
          onError={next}
          onAnimationEnd={next}
          className={cn(
            "h-auto max-h-[70vh] w-auto max-w-[90vw]",
            loaded ? "slideshow-slide" : "opacity-0"
          )}
        />
      )}
    </div>,
    document.body
  );
}
