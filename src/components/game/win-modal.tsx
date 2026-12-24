"use client";

import type { LevelStars } from "@/lib/game-types";
import { ModalDialog, TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";
import styles from "./win-modal.module.css";
import { CHAPTER_STORIES } from "@/data/chapter-stories";
import { getChapterNarration } from "@/lib/narration";
import type { LevelRewards } from "@/lib/progress-badges";
import { DressedKiko } from "./dressed-kiko";
import { NarrationButton, useAutoNarration } from "./narration";
import { ProgressSaveNotice } from "./progress-save-notice";

const CONFETTI_COLORS = ["var(--gold-mid)", "var(--emerald-mid)", "var(--coral-mid)", "var(--sky-mid)", "var(--berry-mid)"];
const CONFETTI_PIECES = Array.from({ length: 16 }, (_, index) => ({
  left: `${4 + index * 6}%`,
  backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
  animationDelay: `${(index % 7) * 110}ms`,
}));

export interface WinModalProps {
  open: boolean;
  onClose: () => void;
  onNextLevel: () => void;
  nextLevelLabel?: string;
  onReplay?: () => void;
  title?: string;
  message: string;
  starsEarned: LevelStars | null;
  isLastLevel?: boolean;
  rewards?: LevelRewards;
}

function RewardNotes({ rewards }: { rewards: LevelRewards }) {
  const { finishedChapter, stickers, presents } = rewards;
  const story = finishedChapter ? CHAPTER_STORIES[finishedChapter - 1] : undefined;
  const clip = story && finishedChapter ? getChapterNarration(finishedChapter, "ending") : undefined;
  useAutoNarration(clip);
  if (!stickers.length && !presents.length) return null;

  return (
    <div className={styles.rewards}>
      {stickers.length ? <p><GameAssetIcon token="🏆" className="size-6 shrink-0" /> <span>Stiker baru: <b>{stickers.join(", ")}</b></span></p> : null}
      {presents.length ? <p><GameAssetIcon token="🎁" className="size-6 shrink-0" /> <span>Hadiah di Rumah Kiko: <b>{presents.join(", ")}</b></span></p> : null}
      {story && clip ? (
        <p>
          <GameAssetIcon token={story.token} className="size-6 shrink-0" />
          <span className="flex-1">{story.ending}</span>
          <NarrationButton clip={clip} label="Dengar akhir cerita" />
        </p>
      ) : null}
    </div>
  );
}

export function WinResultButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mx-auto mt-2 flex min-h-11 cursor-pointer items-center rounded-xl border border-current/25 bg-white px-4 font-bold text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      Lihat Hasil Level
    </button>
  );
}

export function WinModal({
  open,
  onClose,
  onNextLevel,
  nextLevelLabel,
  onReplay,
  title = "Hebat! Jawaban Benar!",
  message,
  starsEarned,
  isLastLevel = false,
  rewards,
}: WinModalProps) {
  if (starsEarned === null) return null;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      maxWidthClass="max-w-[356px]"
      appearance="win"
      icon={
        <div className={styles.celebration}>
          {open ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden overflow-hidden rounded-[25px] motion-safe:block">
              {CONFETTI_PIECES.map((style) => (
                <span key={style.left} style={style} className="absolute -top-4 h-3.5 w-[9px] rounded-[3px] motion-safe:animate-[confettiFall_2.4s_ease-out_infinite]" />
              ))}
            </div>
          ) : null}
          <div className={styles.mascot}>
            <div className={`${styles.rays} pointer-events-none motion-safe:animate-[spinSlow_14s_linear_infinite]`} />
            <DressedKiko pose="merayakan" size={104} className="motion-safe:animate-[bounceCelebrate_1.6s_ease-in-out_infinite]" />
          </div>
          <div className={`${styles.ribbon} toy-face toy-green`}>
            <GameAssetIcon token="✨" className="inline-block size-4 align-middle" /> LEVEL SELESAI!
          </div>
        </div>
      }
      title={title}
      subtitle={message}
      showCloseButton={false}
      closeOnBackdrop={false}
    >
      <div
        role="img"
        aria-label={`Mendapatkan ${starsEarned} bintang`}
        className={styles.stars}
      >
        {Array.from({ length: 3 }).map((_, idx) => {
          const earned = idx < starsEarned;
          return (
            <span
              key={idx}
              aria-hidden="true"
              style={{ animationDelay: `${idx * 160}ms` }}
              className={styles.star}
            >
              <GameAssetIcon
                token="⭐"
                className={earned ? "drop-shadow-[0_3px_0_#B45309]" : "opacity-30 grayscale"}
              />
            </span>
          );
        })}
      </div>

      {open && rewards ? <RewardNotes rewards={rewards} /> : null}
      {open ? <ProgressSaveNotice /> : null}
      <div className={styles.actions}>
        <TactileButton variant="success" size="md" className="rounded-[18px] py-3" fullWidth onClick={onNextLevel}>
          {nextLevelLabel ??
            (isLastLevel ? (
              "Ulangi dari Level 1"
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <span>Lanjut Level Berikutnya</span>
                <GameAssetIcon token="▶" className="size-3.5" />
              </span>
            ))}
        </TactileButton>
        {onReplay ? (
          <TactileButton variant="surface" size="sm" fullWidth className="min-h-11 rounded-[18px] text-sm" onClick={onReplay}>
            Mainkan Ulang Level Ini
          </TactileButton>
        ) : null}
      </div>
    </ModalDialog>
  );
}
