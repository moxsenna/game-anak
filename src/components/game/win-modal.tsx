"use client";

import type { LevelStars } from "@/lib/game-types";
import { ModalDialog, TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";
import { KikoMascot } from "./kiko-mascot";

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
}: WinModalProps) {
  if (starsEarned === null) return null;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      icon={<KikoMascot pose="merayakan" size={96} className="mx-auto" />}
      title={title}
      subtitle={message}
      showCloseButton={false}
      closeOnBackdrop={false}
    >
      <div
        role="img"
        aria-label={`Mendapatkan ${starsEarned} bintang`}
        className="mb-4 flex items-center justify-center gap-2.5 rounded-2xl bg-amber-50 py-3"
      >
        {Array.from({ length: 3 }).map((_, idx) => {
          const earned = idx < starsEarned;
          return (
            <span
              key={idx}
              aria-hidden="true"
              className={[
                "inline-flex items-center justify-center transition-transform",
                earned
                  ? "scale-110 drop-shadow-[0_3px_0_#D97706] motion-safe:animate-[popIn_0.35s_ease]"
                  : "opacity-25 grayscale",
              ].join(" ")}
            >
              <GameAssetIcon token="⭐" className="size-9" />
            </span>
          );
        })}
      </div>

      <div className="flex flex-col gap-2.5">
        <TactileButton variant="success" size="md" fullWidth onClick={onNextLevel}>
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
          <TactileButton variant="surface" size="sm" fullWidth className="min-h-11" onClick={onReplay}>
            Mainkan Ulang Level Ini
          </TactileButton>
        ) : null}
      </div>
    </ModalDialog>
  );
}
