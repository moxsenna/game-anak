"use client";

import { useEffect } from "react";
import { GameAssetIcon } from "./assets";
import { useGameAudio } from "./game-audio-provider";

/** Speaks `clip` whenever it changes and goes quiet when the child moves on. */
export function useAutoNarration(clip: string | undefined) {
  const { playNarration, stopNarration } = useGameAudio();
  useEffect(() => {
    if (!clip) return;
    playNarration(clip);
    return stopNarration;
  }, [clip, playNarration, stopNarration]);
}

export const ROUND_BUTTON = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border-2 border-[#8A4504] bg-linear-to-b from-[#FFE07A] to-[#FDBA2D] shadow-[0_3px_0_#8A4504] active:translate-y-0.5 active:shadow-[0_1px_0_#8A4504] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-45";

export function NarrationButton({ clip, label, className = "" }: { clip: string; label: string; className?: string }) {
  const { isMuted, playNarration } = useGameAudio();
  return (
    <button
      type="button"
      aria-label={label}
      title={isMuted ? "Suara sedang dimatikan" : label}
      disabled={isMuted}
      onClick={() => playNarration(clip, true)}
      className={`${ROUND_BUTTON} ${className}`}
    >
      <GameAssetIcon token="🔊" className="size-6" />
    </button>
  );
}
