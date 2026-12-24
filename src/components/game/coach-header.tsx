"use client";

import { useState } from "react";
import { useSpeech } from "@/hooks/use-speech";
import type { CoachHints } from "@/lib/coach-hints";
import { GameAssetIcon, GameAssetText } from "./assets";
import { useGameAudio } from "./game-audio-provider";
import styles from "./game-stage-card.module.css";
import { KikoMascot, type KikoPose } from "./kiko-mascot";
import { NarrationButton, ROUND_BUTTON, useAutoNarration } from "./narration";

/** Kiko starts helping at this many mistakes and says a little more after each one that follows. */
export const HELP_AFTER_MISTAKES = 2;

export interface CoachHelp {
  hints: () => CoachHints;
  mistakes: number;
}

export function CoachHeader({ levelTag, hint, mascotPose, narration, autoPlay, help }: {
  levelTag: string;
  hint?: string;
  mascotPose: KikoPose;
  narration?: string;
  autoPlay: boolean;
  help?: CoachHelp;
}) {
  const { isMuted, playTap, stopNarration } = useGameAudio();
  const speak = useSpeech();
  useAutoNarration(autoPlay ? narration : undefined);
  const [asked, setAsked] = useState(0);
  const helping = help !== undefined && help.mistakes >= HELP_AFTER_MISTAKES;
  const hints = helping ? help.hints() : [];
  const step = helping ? Math.min(hints.length, help.mistakes - HELP_AFTER_MISTAKES + 1 + asked) : 0;
  const text = step ? hints[step - 1] : hint;

  return (
    <header className={styles.coach}>
      <KikoMascot pose={mascotPose} size={58} className="size-[58px] shrink-0 object-contain drop-shadow-[0_4px_4px_rgba(43,31,22,0.22)]" />
      <div className={styles.bubble}>
        <p className={styles.tag}>{step ? `Bantuan Kiko ${step}/${hints.length}` : `Kiko · ${levelTag}`}</p>
        <div role="status" aria-atomic="true">
          {text ? <p className={styles.hint}><GameAssetText text={text} /></p> : null}
        </div>
        {step > 0 && step < hints.length ? (
          <button type="button" className={styles.more} onClick={() => {
            playTap();
            setAsked(asked + 1);
          }}>
            Bantu lagi, Kiko
          </button>
        ) : null}
      </div>
      {step && text ? speak ? (
        <button
          type="button"
          aria-label="Dengar bantuan Kiko"
          disabled={isMuted}
          className={ROUND_BUTTON}
          onClick={() => {
            stopNarration();
            speak(text);
          }}
        >
          <GameAssetIcon token="🔊" className="size-6" />
        </button>
      ) : null : narration ? <NarrationButton clip={narration} label="Dengar lagi petunjuk" /> : null}
    </header>
  );
}
