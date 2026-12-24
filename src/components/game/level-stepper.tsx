"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import type { LevelStepItem } from "@/lib/game-types";
import { CHAPTER_STORIES } from "@/data/chapter-stories";
import { getChapterNarration } from "@/lib/narration";
import { LEVELS_PER_CHAPTER } from "@/lib/progress-badges";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { GameAssetIcon } from "./assets";
import { DressedKiko } from "./dressed-kiko";
import { NarrationButton } from "./narration";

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

const COLUMNS = 5;
/** The trail winds: every second row runs from right to left. */
const trailCell = (index: number) => {
  const row = Math.floor(index / COLUMNS);
  const step = index % COLUMNS;
  return { row, column: row % 2 === 0 ? step : COLUMNS - 1 - step };
};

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
  useEffect(() => {
    if (open) document.getElementById(`${id}-current`)?.scrollIntoView({ block: "nearest" });
  }, [open, id]);
  const chapterCount = Math.ceil(levels.length / LEVELS_PER_CHAPTER);
  const currentIndex = Math.max(0, levels.findIndex((level) => level.levelNumber === currentLevel));
  const activeChapter = Math.floor(currentIndex / LEVELS_PER_CHAPTER);
  const activeStart = activeChapter * LEVELS_PER_CHAPTER;
  const activeLevels = levels.slice(activeStart, activeStart + LEVELS_PER_CHAPTER);
  const completedInChapter = activeLevels.filter((level) => level.isCompleted).length;
  const selectedChapter = Math.min(chapter, Math.max(0, chapterCount - 1));
  const chapterStart = selectedChapter * LEVELS_PER_CHAPTER;
  const visibleLevels = levels.slice(chapterStart, chapterStart + LEVELS_PER_CHAPTER);

  const rows = Math.ceil(visibleLevels.length / COLUMNS);
  const story = CHAPTER_STORIES[selectedChapter % CHAPTER_STORIES.length];
  const completedHere = visibleLevels.filter((level) => level.isCompleted).length;
  const chapterDone = visibleLevels.length > 0 && completedHere === visibleLevels.length;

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

        <section aria-label={`Cerita Bab ${selectedChapter + 1}`} className="mb-3 flex items-center gap-2.5 rounded-2xl border-2 border-sand bg-cream-warm px-3 py-2.5">
          <GameAssetIcon token={story.token} className="size-10 shrink-0" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm leading-tight font-bold text-forest">{story.place}</h3>
            <p className="mt-0.5 text-xs leading-snug font-bold">{chapterDone ? story.ending : story.opening}</p>
          </div>
          <NarrationButton clip={getChapterNarration(selectedChapter + 1, chapterDone ? "ending" : "opening")} label="Dengar cerita" />
        </section>

        <div
          id={`${id}-levels`}
          role={chapterCount > 1 ? "tabpanel" : "group"}
          aria-labelledby={chapterCount > 1 ? `${id}-tab-${selectedChapter}` : undefined}
          aria-label={chapterCount <= 1 ? "Pilih level" : undefined}
          className="relative isolate grid grid-cols-5 gap-x-2 gap-y-6 rounded-[22px] border-[2.5px] border-[#C8B084] px-2 pt-8 pb-3.5"
          style={{ backgroundImage: `linear-gradient(${story.colors[0]}, ${story.colors[1]})` }}
        >
          <svg aria-hidden="true" viewBox={`0 0 ${COLUMNS * 10} ${rows * 10}`} preserveAspectRatio="none" className="absolute inset-x-2 top-5 bottom-0.5 -z-10 h-[calc(100%-22px)] w-[calc(100%-16px)]">
            <polyline
              points={visibleLevels.map((_, index) => {
                const { row, column } = trailCell(index);
                return `${column * 10 + 5},${row * 10 + 5}`;
              }).join(" ")}
              fill="none" stroke="#FFFAF0" strokeWidth="9" strokeDasharray="2 13" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
            />
          </svg>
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

            const { row, column } = trailCell(index);

            return (
              <button
                key={level.levelNumber}
                id={active ? `${id}-current` : undefined}
                type="button"
                disabled={progressLocked}
                style={{ gridRow: row + 1, gridColumn: column + 1 }}
                onClick={() => {
                  setOpen(false);
                  onSelectLevel(level.levelNumber, paywalled);
                }}
                aria-label={label}
                aria-description={level.isCompleted && stars > 0 ? `${stars} dari 3 bintang` : undefined}
                aria-current={active ? "step" : undefined}
                className={`font-display relative scroll-my-10 flex h-[50px] min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[15px] border-[2.5px] text-base leading-none font-bold disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${stone}`}
              >
                {active ? <span aria-hidden="true" className="pointer-events-none absolute -top-[31px] left-1/2 -translate-x-1/2"><DressedKiko pose="menyapa" size={38} /></span> : null}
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
        <p className={`mt-3 flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-[13px] leading-snug font-bold ${chapterDone ? "border-[var(--gold-outline)] bg-[#FFF1B8]" : "border-dashed border-sand-shadow bg-[#F4EFE4]"}`}>
          <GameAssetIcon token={story.token} className={`size-8 shrink-0 ${chapterDone ? "" : "opacity-35 grayscale"}`} />
          {chapterDone
            ? `Stiker ${story.place} sudah kamu dapat!`
            : `Tinggal ${visibleLevels.length - completedHere} level lagi untuk stiker ${story.place}.`}
        </p>
      </ModalDialog>
    </div>
  );
}
