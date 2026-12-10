"use client";

import { useId, useState, type ReactNode } from "react";
import type { LevelStepItem } from "@/lib/game-types";
import { LEVELS_PER_CHAPTER } from "@/lib/progress-badges";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { GameAssetIcon } from "./assets";

export interface LevelStepperProps {
  levels: LevelStepItem[];
  currentLevel: number;
  isPaidUnlocked: boolean;
  renderHud?: (control: ReactNode) => ReactNode;
  onOpenMap?: () => void;
  onSelectLevel: (levelNumber: number, isLocked: boolean) => void;
}

const LOCKED_STONE = "border-[#9A7AD6] bg-[#F3ECFA] text-[#5C2DC2] shadow-[0_3.5px_0_#7C52B8]";
const CHAPTER_OFFSETS: Partial<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -4, ArrowDown: 4 };
const WAITING_STONE = "border-[#B4A286] bg-[#E7DCC8] text-[#6A5847] shadow-[0_3.5px_0_#9D7943]";

export function LevelStepper({
  levels,
  currentLevel,
  isPaidUnlocked,
  renderHud,
  onOpenMap,
  onSelectLevel,
}: LevelStepperProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [chapter, setChapter] = useState(0);
  const chapterCount = Math.ceil(levels.length / LEVELS_PER_CHAPTER);
  const currentIndex = Math.max(0, levels.findIndex((level) => level.levelNumber === currentLevel));
  const activeChapter = Math.floor(currentIndex / LEVELS_PER_CHAPTER);
  const activeStart = activeChapter * LEVELS_PER_CHAPTER;
  const activeLevels = levels.slice(activeStart, activeStart + LEVELS_PER_CHAPTER);
  const completedInChapter = activeLevels.filter((level) => level.isCompleted).length;
  const selectedChapter = Math.min(chapter, Math.max(0, chapterCount - 1));
  const chapterStart = selectedChapter * LEVELS_PER_CHAPTER;
  const visibleLevels = levels.slice(chapterStart, chapterStart + LEVELS_PER_CHAPTER);

  const control = (
    <button
      type="button"
      aria-label="Buka Peta Level"
      aria-haspopup="dialog"
      onClick={() => {
        onOpenMap?.();
        setChapter(activeChapter);
        setOpen(true);
      }}
      className="storybook-level-pill toy-face toy-cream toy-press font-display inline-flex min-h-11 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[13.5px] max-[350px]:px-1.5 font-bold whitespace-nowrap text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:gap-1.5 sm:px-3"
    >
      <span aria-hidden="true" className="storybook-map-icon"><GameAssetIcon token="🗺️" className="size-4" /></span> Bab {activeChapter + 1} · Lv {currentLevel}
      <span aria-hidden="true">▾</span>
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {renderHud ? renderHud(control) : <div className="flex justify-center">{control}</div>}
      {activeLevels.length > 0 ? (
        <div
          role="progressbar"
          aria-label={`Progres Bab ${activeChapter + 1}`}
          aria-valuemin={0}
          aria-valuemax={activeLevels.length}
          aria-valuenow={completedInChapter}
          className="mx-0.5 h-[7px] overflow-hidden rounded-full border-[1.5px] border-[#C8B084] bg-cream/75"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-[var(--emerald-top)] to-[var(--emerald-mid)] motion-safe:transition-[width]"
            style={{ width: `${completedInChapter / activeLevels.length * 100}%` }}
          />
        </div>
      ) : null}

      <ModalDialog open={open} onClose={() => setOpen(false)} title="Peta Petualangan" titleDecoration={<GameAssetIcon token="🗺️" />} appearance="sheet" maxWidthClass="max-w-[344px]" align="left">
        {chapterCount > 1 ? (
          <div role="tablist" aria-label="Pilih bab" className="mb-4 grid grid-cols-4 gap-2">
            {Array.from({ length: chapterCount }, (_, index) => (
              <button
                key={index}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-controls={`${id}-levels`}
                aria-selected={selectedChapter === index}
                tabIndex={selectedChapter === index ? 0 : -1}
                onClick={() => setChapter(index)}
                onKeyDown={(event) => {
                  const offset = CHAPTER_OFFSETS[event.key];
                  if (offset === undefined && event.key !== "Home" && event.key !== "End") return;
                  event.preventDefault();
                  const next = offset !== undefined
                    ? (index + offset % chapterCount + chapterCount) % chapterCount
                    : event.key === "Home" ? 0 : chapterCount - 1;
                  setChapter(next);
                  document.getElementById(`${id}-tab-${next}`)?.focus();
                }}
                className="font-display min-h-11 cursor-pointer rounded-[11px] border-2 border-sand bg-cream-warm text-xs font-bold text-muted aria-selected:border-[var(--gold-outline)] aria-selected:bg-linear-to-b aria-selected:from-[var(--gold-top)] aria-selected:to-[var(--gold-mid)] aria-selected:text-[var(--accent-ink)] aria-selected:shadow-[0_2.5px_0_var(--gold-outline)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
              >
                Bab {index + 1}
              </button>
            ))}
          </div>
        ) : null}

        <div
          id={`${id}-levels`}
          role={chapterCount > 1 ? "tabpanel" : "group"}
          aria-labelledby={chapterCount > 1 ? `${id}-tab-${selectedChapter}` : undefined}
          aria-label={chapterCount <= 1 ? "Pilih level" : undefined}
          className="grid grid-cols-5 gap-2 pb-1"
        >
          {visibleLevels.map((level, index) => {
            const previous = levels[chapterStart + index - 1];
            const progressLocked = Boolean(previous && !previous.isCompleted && !level.isCompleted);
            const paywalled = !level.isFree && !isPaidUnlocked;
            const active = level.levelNumber === currentLevel;
            const stars = Math.min(3, Math.max(0, Math.trunc(level.stars ?? 0)));
            const stone = active ? "toy-face toy-gold ring-2 ring-[var(--gold-mid)]/60"
              : paywalled ? LOCKED_STONE
                : level.isCompleted ? "toy-face toy-green"
                  : progressLocked ? WAITING_STONE : "toy-face toy-cream";
            const label = progressLocked
              ? `Level ${level.levelNumber} terkunci, selesaikan level sebelumnya`
              : paywalled ? `Buka akses Level ${level.levelNumber}` : `Pilih Level ${level.levelNumber}`;

            return (
              <button
                key={level.levelNumber}
                type="button"
                disabled={progressLocked}
                onClick={() => {
                  setOpen(false);
                  onSelectLevel(level.levelNumber, paywalled);
                }}
                aria-label={label}
                aria-description={level.isCompleted && stars > 0 ? `${stars} dari 3 bintang` : undefined}
                aria-current={active ? "step" : undefined}
                className={`font-display flex h-[52px] min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[15px] border-[2.5px] text-base leading-none font-bold disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${stone}`}
              >
                <span aria-hidden="true">{level.levelNumber}</span>
                {paywalled || progressLocked ? (
                  <GameAssetIcon token="🔒" className="size-3.5" />
                ) : stars > 0 ? (
                  <span aria-hidden="true" className="flex text-amber-900">
                    {Array.from({ length: stars }, (_, star) => <GameAssetIcon key={star} token="★" className="size-2.5" />)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </ModalDialog>
    </div>
  );
}
