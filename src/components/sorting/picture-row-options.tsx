"use client";

import Image from "next/image";
import type { PublicQuestion } from "@/lib/sorting/types";
import { cn } from "@/lib/utils";

/** Delay before the first card, then one new card every STEP_MS. */
const FIRST_MS = 300;
const STEP_MS = 1500;

/**
 * Options as big picture cards that appear one at a time (2×2 on phones,
 * one row on wider screens). Cards light up on hover and turn solid white
 * when chosen.
 */
export function PictureRowOptions({
  question,
  selected,
  formId,
  onSelect,
}: {
  question: PublicQuestion;
  selected: string | undefined;
  formId: string;
  onSelect: (optionId: string) => void;
}) {
  return (
    <fieldset className="mt-8 grid grid-cols-2 gap-3 border-0 p-0 sm:grid-cols-4 sm:gap-4">
      <legend className="sr-only">Choose one answer</legend>
      {question.options.map((option, index) => {
        const optionId = `${formId}-${option.id}`;
        const isSelected = selected === option.id;
        return (
          <label
            key={option.id}
            htmlFor={optionId}
            style={{ animationDelay: `${FIRST_MS + index * STEP_MS}ms` }}
            className={cn(
              "quiz-card-in flex cursor-pointer flex-col items-center gap-3 rounded-3xl border p-3 text-center transition-[transform,background-color,border-color,color] duration-200 hover:z-10 hover:scale-105",
              "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-white/70",
              isSelected
                ? "border-white bg-white text-black"
                : "border-white/15 bg-white/5 text-white/75 hover:border-white/60 hover:bg-white/10 hover:text-white"
            )}
          >
            <input
              id={optionId}
              type="radio"
              name={question.id}
              value={option.id}
              checked={isSelected}
              onChange={() => onSelect(option.id)}
              className="sr-only"
            />
            <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-white">
              {option.image ? (
                <Image
                  src={option.image}
                  alt=""
                  width={360}
                  height={360}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              ) : (
                <span aria-hidden="true" className="text-6xl sm:text-7xl">
                  {option.emoji}
                </span>
              )}
            </span>
            <span className="text-sm leading-snug sm:text-base">
              {option.label}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
