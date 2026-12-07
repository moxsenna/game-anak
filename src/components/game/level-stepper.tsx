"use client";

import { useEffect, useRef, useState } from "react";
import type { LevelStepItem } from "@/lib/game-types";

const LEVELS_PER_CHAPTER = 25;

export interface LevelStepperProps {
  levels: LevelStepItem[];
  currentLevel: number;
  isPaidUnlocked: boolean;
  onSelectLevel: (levelNumber: number, isLocked: boolean) => void;
}

/**
 * Adventure-map level trail with connected stepping nodes.
 * Groups levels into chapters of 25 when there are more than 25 levels.
 */
export function LevelStepper({
  levels,
  currentLevel,
  isPaidUnlocked,
  onSelectLevel,
}: LevelStepperProps) {
  const activeRef = useRef<HTMLButtonElement | null>(null);

  const hasChapters = levels.length > LEVELS_PER_CHAPTER;
  const chapterCount = Math.max(1, Math.ceil(levels.length / LEVELS_PER_CHAPTER));
  const currentIdx = levels.findIndex((lvl) => lvl.levelNumber === currentLevel);
  const activeChapterIdx =
    currentIdx >= 0 ? Math.floor(currentIdx / LEVELS_PER_CHAPTER) : 0;

  const [manualSelection, setManualSelection] = useState<{
    forLevel: number;
    chapter: number;
  } | null>(null);

  const selectedChapter =
    manualSelection?.forLevel === currentLevel
      ? manualSelection.chapter
      : activeChapterIdx;

  const safeChapterIdx = hasChapters
    ? Math.min(selectedChapter, chapterCount - 1)
    : 0;
  const chapterStart = safeChapterIdx * LEVELS_PER_CHAPTER;
  const visibleLevels = hasChapters
    ? levels.slice(chapterStart, chapterStart + LEVELS_PER_CHAPTER)
    : levels;

  useEffect(() => {
    activeRef.current?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [currentLevel, safeChapterIdx]);

  return (
    <div className="flex flex-col gap-1.5">
      {hasChapters ? (
        <div
          role="group"
          aria-label="Pilih bab"
          className="flex flex-wrap items-center justify-center gap-1.5 px-2"
        >
          {Array.from({ length: chapterCount }, (_, chapterIdx) => {
            const start = chapterIdx * LEVELS_PER_CHAPTER;
            const slice = levels.slice(start, start + LEVELS_PER_CHAPTER);
            const firstNum = slice[0]?.levelNumber ?? start + 1;
            const lastNum = slice[slice.length - 1]?.levelNumber ?? start + slice.length;
            const isSelected = chapterIdx === safeChapterIdx;

            return (
              <button
                key={chapterIdx}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  setManualSelection({
                    forLevel: currentLevel,
                    chapter: chapterIdx,
                  })
                }
                className={[
                  "font-display cursor-pointer rounded-full border-2 px-2.5 py-1 text-[11px] font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 sm:px-3 sm:text-xs",
                  isSelected
                    ? "border-[var(--accent-deep)] bg-gradient-to-b from-amber-300 to-amber-500 text-[var(--accent-ink)] shadow-[0_3px_0_var(--accent-deep)]"
                    : "border-slate-300 bg-white/90 text-[var(--text)] shadow-[0_2px_0_#94A3B8] hover:bg-white",
                ].join(" ")}
              >
                Bab {chapterIdx + 1}: {firstNum}-{lastNum}
              </button>
            );
          })}
        </div>
      ) : null}

      <nav
        aria-label="Jalur Level"
        className="level-stepper-scroll relative flex items-center justify-center-safe gap-1.5 overflow-x-auto px-2 pt-2 pb-3 sm:gap-2"
      >
        {visibleLevels.map((lvl, idx) => {
          const globalIdx = chapterStart + idx;
          const isPrevCompleted =
            globalIdx === 0 || Boolean(levels[globalIdx - 1]?.isCompleted);
          const isPaywalled = !lvl.isFree && !isPaidUnlocked;
          const isProgressLocked = !isPrevCompleted && !lvl.isCompleted;
          const isLocked = isPaywalled || isProgressLocked;
          const isActive = lvl.levelNumber === currentLevel;
          const isDone = Boolean(lvl.isCompleted);
          const stars = Math.min(3, Math.max(0, Math.trunc(lvl.stars ?? 0)));

          let nodeClass =
            "border-slate-300 bg-gradient-to-b from-white to-slate-100 text-[var(--text)] shadow-[0_4px_0_#94A3B8]";
          if (isActive) {
            nodeClass =
              "border-[var(--accent-deep)] bg-gradient-to-b from-amber-300 to-amber-500 text-[var(--accent-ink)] shadow-[0_5px_0_var(--accent-deep)] ring-4 ring-white/90 scale-110";
          } else if (isDone) {
            nodeClass =
              "border-[var(--success-dark)] bg-gradient-to-b from-emerald-400 to-[var(--success)] text-white shadow-[0_4px_0_var(--success-dark)]";
          } else if (isLocked) {
            nodeClass =
              "border-slate-400/80 bg-gradient-to-b from-slate-200 to-slate-300 text-slate-500 shadow-[0_4px_0_#64748B] opacity-80";
          }

          return (
            <div key={lvl.levelNumber} className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {idx > 0 ? (
                <span
                  aria-hidden="true"
                  className={[
                    "h-1 w-2 rounded-full sm:w-4",
                    isDone || isActive ? "bg-amber-400" : "bg-white/75",
                  ].join(" ")}
                />
              ) : null}

              <button
                ref={isActive ? activeRef : null}
                type="button"
                disabled={isProgressLocked}
                onClick={() => {
                  if (!isProgressLocked) onSelectLevel(lvl.levelNumber, isPaywalled);
                }}
                aria-label={
                  isProgressLocked
                    ? `Level ${lvl.levelNumber} terkunci, selesaikan level sebelumnya`
                    : isPaywalled
                      ? `Buka akses Level ${lvl.levelNumber}`
                      : `Pilih Level ${lvl.levelNumber}${stars > 0 ? `, ${stars} dari 3 bintang` : ""}`
                }
                aria-current={isActive ? "step" : undefined}
                className={[
                  "font-display relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900",
                  isProgressLocked
                    ? "cursor-not-allowed"
                    : "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5",
                  nodeClass,
                ].join(" ")}
              >
                <span className="relative z-10">
                  {isLocked ? "🔒" : lvl.levelNumber}
                </span>
                {!isLocked && stars > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 z-20 whitespace-nowrap rounded-full bg-slate-800 px-1 text-[10px] leading-4 text-amber-300"
                  >
                    {"★".repeat(stars) + "☆".repeat(3 - stars)}
                  </span>
                ) : null}
              </button>
            </div>
          );
        })}
      </nav>
    </div>
  );
}
