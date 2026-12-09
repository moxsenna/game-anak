"use client";

import { useEffect, useRef, useState } from "react";
import type { LevelStepItem } from "@/lib/game-types";
import { LEVELS_PER_CHAPTER } from "@/lib/progress-badges";
import { GameAssetIcon } from "./assets";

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
  const trailRef = useRef<HTMLElement | null>(null);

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
    const trail = trailRef.current;
    if (!trail) return;

    const active = activeRef.current;
    trail.scrollLeft = active
      ? active.offsetLeft + (active.offsetWidth - trail.clientWidth) / 2
      : 0;
  }, [currentLevel, safeChapterIdx]);

  return (
    <div className="flex flex-col gap-1.5">
      {hasChapters ? (
        <div className="flex justify-center px-2">
          <div className="relative max-w-full">
            <select
              aria-label="Pilih bab"
              value={safeChapterIdx}
              onChange={(event) =>
                setManualSelection({
                  forLevel: currentLevel,
                  chapter: Number(event.currentTarget.value),
                })
              }
              className="font-display min-h-11 max-w-full cursor-pointer appearance-none rounded-full border-2 border-slate-400/70 bg-white/95 py-2 pr-9 pl-4 text-sm font-bold text-[var(--text)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 forced-colors:appearance-auto"
            >
              {Array.from({ length: chapterCount }, (_, chapterIdx) => {
                const start = chapterIdx * LEVELS_PER_CHAPTER;
                const end = Math.min(start + LEVELS_PER_CHAPTER, levels.length) - 1;
                const first = levels[start].levelNumber;
                const last = levels[end].levelNumber;

                return (
                  <option key={chapterIdx} value={chapterIdx}>
                    Bab {chapterIdx + 1} · Level {first === last ? first : `${first}–${last}`}
                  </option>
                );
              })}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-4 size-2 -translate-y-2/3 rotate-45 border-r-2 border-b-2 border-[var(--text)] forced-colors:hidden"
            />
          </div>
        </div>
      ) : null}

      <p className="flex flex-wrap items-center justify-center gap-1 text-center text-xs font-bold text-slate-800">
        <GameAssetIcon token="🔒" className="size-3.5" />
        <span>Lanjutkan level sebelumnya</span>
        {levels.some((level) => !level.isFree) && !isPaidUnlocked ? (
          <span className="inline-flex items-center gap-1">
            · <GameAssetIcon token="★" className="size-3 text-violet-700" /> Akses berbayar
          </span>
        ) : null}
      </p>
      <nav
        ref={trailRef}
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
          } else if (isPaywalled) {
            nodeClass = "border-violet-400 bg-violet-100 text-violet-950 shadow-[0_4px_0_#7c3aed]";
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
                  <span aria-hidden="true" className="inline-flex items-center gap-0.5">
                    {lvl.levelNumber}
                    {isLocked ? (
                      <GameAssetIcon token={isPaywalled ? "★" : "🔒"} className="size-3" />
                    ) : null}
                  </span>
                </span>
                {!isLocked && stars > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 z-20 inline-flex items-center gap-0.5 whitespace-nowrap rounded-full bg-slate-800 px-1.5 py-0.5 text-amber-300"
                  >
                    {Array.from({ length: 3 }, (_, sIdx) => (
                      <GameAssetIcon key={sIdx} token={sIdx < stars ? "★" : "☆"} className="size-2.5" />
                    ))}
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
