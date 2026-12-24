"use client";

import { useEffect, useRef, useState } from "react";
import { useGameAudio } from "@/components/game/game-audio-provider";
import type { LocalProgressSnapshot } from "@/hooks/use-local-progress";
import type { GameModuleId, LevelStars } from "@/lib/game-types";
import { getNewProgressAchievement } from "@/lib/progress-badges";

export function useLevelAttempt(tracking?: {
  moduleId: GameModuleId;
  progress: LocalProgressSnapshot;
  totalStars: number;
  recordLevelComplete: (moduleId: GameModuleId, level: number, stars: LevelStars) => void;
}) {
  const audio = useGameAudio();
  const mistakes = useRef(0);
  const winTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [starsEarned, setStarsEarned] = useState<LevelStars | null>(null);
  const [showWin, setShowWin] = useState(false);
  const [winDismissed, setWinDismissed] = useState(false);

  useEffect(() => () => {
    if (winTimer.current !== null) clearTimeout(winTimer.current);
  }, []);

  const recordMistake = () => {
    mistakes.current += 1;
    setMistakeCount(mistakes.current);
    audio.playWrongAnswer(mistakes.current);
  };

  const finish = (delay: number, level?: number): LevelStars => {
    const stars = mistakes.current === 0 ? 3 : mistakes.current === 1 ? 2 : 1;
    let achievement;
    if (tracking && level !== undefined) {
      if (winTimer.current !== null) return stars;
      const { moduleId, progress, totalStars, recordLevelComplete } = tracking;
      achievement = getNewProgressAchievement(
        totalStars,
        progress.starsByModule[moduleId][level] ?? 0,
        stars,
        progress.completed[moduleId],
        level,
      );
      recordLevelComplete(moduleId, level, stars);
    }
    setStarsEarned(stars);
    audio.playPlace();
    audio.playCorrectAnswer(achievement);
    winTimer.current = setTimeout(() => setShowWin(true), delay);
    return stars;
  };

  const reset = () => {
    if (winTimer.current !== null) clearTimeout(winTimer.current);
    winTimer.current = null;
    mistakes.current = 0;
    setMistakeCount(0);
    setWinDismissed(false);
    setStarsEarned(null);
    setShowWin(false);
  };

  return {
    /** Mistakes so far, or 0 once the level is solved. */
    mistakes: starsEarned === null ? mistakeCount : 0,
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
