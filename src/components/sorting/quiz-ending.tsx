"use client";

import { useEffect, useRef, useState } from "react";
import { DinoSprite } from "@/components/shared/dino-sprite";

/** Question-mark stroke in a 240×380 box; the dot sits below it. */
const VIEW_W = 240;
const VIEW_H = 380;
const HOOK_PATH =
  "M 50 112 C 50 40, 190 40, 190 112 C 190 172, 120 166, 120 232 L 120 262";
const DOT = { x: 120, y: 322, r: 11 };

/** Timeline in ms. */
const FADE_MS = 700; // screen fades to black
const DRAW_MS = 3000; // dino walks the hook, drawing it
const HOP_MS = 550; // dino hops onto the dot
const PAUSE_MS = 350;
const EXIT_MS = 1500; // dino walks off to the right
const DOT_IN_MS = 250;

const DINO_SIZE = 44;

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

/**
 * Quiz ending: fade to black, the dino walks the shape of a big question
 * mark (drawing it as it goes), hops onto the dot, walks off screen, then
 * calls onFinished.
 */
export function QuizEnding({ onFinished }: { onFinished: () => void }) {
  const pathRef = useRef<SVGPathElement>(null);
  const [dino, setDino] = useState({ x: 50, y: 112, flipped: false, bob: 0 });
  const [drawn, setDrawn] = useState(0);
  const [dotVisible, setDotVisible] = useState(false);
  const onFinishedRef = useRef(onFinished);

  useEffect(() => {
    onFinishedRef.current = onFinished;
  });

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const length = path.getTotalLength();
    // Walk far enough right to leave any screen, in view-box units.
    const exitX = VIEW_W + 1400;
    const start = performance.now();
    let frame = 0;
    let lastX = 50;
    let finished = false;

    const tick = (now: number) => {
      const t = now - start - FADE_MS;

      if (t < 0) {
        frame = requestAnimationFrame(tick);
        return;
      }

      if (t < DRAW_MS) {
        const p = easeInOut(t / DRAW_MS);
        const point = path.getPointAtLength(length * p);
        const flipped = point.x < lastX - 0.01;
        lastX = point.x;
        setDrawn(p);
        setDino({ x: point.x, y: point.y, flipped, bob: Math.sin(t / 70) });
      } else if (t < DRAW_MS + HOP_MS) {
        // Parabolic hop from the end of the hook onto the dot.
        const p = (t - DRAW_MS) / HOP_MS;
        const y = 262 + (DOT.y - DOT.r - 262) * p - Math.sin(p * Math.PI) * 40;
        setDrawn(1);
        setDotVisible(true);
        setDino({ x: 120, y, flipped: false, bob: 0 });
      } else if (t < DRAW_MS + HOP_MS + PAUSE_MS) {
        setDino({ x: 120, y: DOT.y - DOT.r, flipped: false, bob: 0 });
      } else if (t < DRAW_MS + HOP_MS + PAUSE_MS + EXIT_MS) {
        const p = (t - DRAW_MS - HOP_MS - PAUSE_MS) / EXIT_MS;
        const x = 120 + (exitX - 120) * p * p;
        setDino({ x, y: DOT.y - DOT.r, flipped: false, bob: Math.sin(t / 60) });
      } else if (!finished) {
        finished = true;
        onFinishedRef.current();
        return;
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    // Solid black immediately (the quiz screen was black); only the stage fades in.
    <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-hidden bg-black">
      <p className="sr-only" role="status">
        You&apos;re in. Your house will be revealed at the sorting ceremony.
      </p>
      <div
        className="quiz-ending-in relative"
        style={{
          height: "min(60vh, 460px)",
          aspectRatio: `${VIEW_W} / ${VIEW_H}`,
        }}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <path
            ref={pathRef}
            d={HOOK_PATH}
            fill="none"
            stroke="white"
            strokeWidth={14}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - drawn}
          />
          <circle
            cx={DOT.x}
            cy={DOT.y}
            r={DOT.r}
            fill="white"
            style={{
              transformOrigin: `${DOT.x}px ${DOT.y}px`,
              transform: `scale(${dotVisible ? 1 : 0})`,
              transition: `transform ${DOT_IN_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1)`,
            }}
          />
        </svg>
        {/* Feet sit on the path: anchor at bottom-center of the sprite. */}
        <div
          className="absolute text-white"
          style={{
            left: `${(dino.x / VIEW_W) * 100}%`,
            top: `${(dino.y / VIEW_H) * 100}%`,
            transform: `translate(-50%, calc(-100% - 6px + ${Math.abs(dino.bob) * -4}px))`,
          }}
        >
          <DinoSprite
            size={DINO_SIZE}
            tone="inherit"
            flipped={dino.flipped}
            className="!bg-white"
          />
        </div>
      </div>
    </div>
  );
}
