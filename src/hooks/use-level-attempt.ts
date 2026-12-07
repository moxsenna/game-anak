"use client";

import { useEffect, useRef, useState } from "react";
import { useGameAudio } from "@/components/game/game-audio-provider";
import type { LevelStars } from "@/lib/game-types";

export function useLevelAttempt() {
  const audio = useGameAudio();
  const mistakes = useRef(0);
  const winTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [starsEarned, setStarsEarned] = useState<LevelStars | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [winDismissed, setWinDismissed] = useState(false);

  useEffect(() => () => {
    if (winTimer.current !== null) clearTimeout(winTimer.current);
  }, []);

  const recordMistake = () => {
    mistakes.current += 1;
    audio.playWrongAnswer(mistakes.current);
  };

  const finish = (delay: number): LevelStars => {
    const stars = mistakes.current === 0 ? 3 : mistakes.current === 1 ? 2 : 1;
    setStarsEarned(stars);
    audio.playPlace();
    audio.playCorrectAnswer();
    winTimer.current = setTimeout(() => setShowWin(true), delay);
    return stars;
  };

  const reset = () => {
    if (winTimer.current !== null) clearTimeout(winTimer.current);
    winTimer.current = null;
    mistakes.current = 0;
    setWinDismissed(false);
    setStarsEarned(null);
    setShowWin(false);
  };

  return {
    starsEarned,
    showWin,
    canReopenWin: winDismissed && !showWin,
    recordMistake,
    finish,
    reset,
    openWin: () => setShowWin(true),
    closeWin: () => {
      setShowWin(false);
      setWinDismissed(true);
    },
  };
}
