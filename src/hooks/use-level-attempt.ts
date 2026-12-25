"use client";

import { useEffect, useRef, useState } from "react";
import { useGameAudio } from "@/components/game/game-audio-provider";
import type { LocalProgressSnapshot } from "@/hooks/use-local-progress";
import type { AgeGroup } from "@/lib/age-group";
import { starsFor } from "@/lib/age-support";
import type { GameModuleId, LevelStars } from "@/lib/game-types";
import { getLevelRewards, type LevelRewards } from "@/lib/progress-badges";

export function useLevelAttempt(tracking?: {
  moduleId: GameModuleId;
  age: AgeGroup;
  progress: LocalProgressSnapshot;
  totalStars: number;
  recordLevelComplete: (moduleId: GameModuleId, level: number, stars: LevelStars) => void;
}) {
  const audio = useGameAudio();
  const mistakes = useRef(0);
  const winTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [starsEarned, setStarsEarned] = useState<LevelStars | null>(null);
  const [rewards, setRewards] = useState<LevelRewards>();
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

  /** With `onArrive`, the praise waits for `delay` and the board decides what comes next instead of the win dialog. */
  const finish = (delay: number, level?: number, onArrive?: (rewards?: LevelRewards) => void): LevelStars => {
    const stars = starsFor(mistakes.current, tracking?.age);
    let earned: LevelRewards | undefined;
    if (tracking && level !== undefined) {
      if (winTimer.current !== null) return stars;
      const { moduleId, progress, totalStars, recordLevelComplete } = tracking;
      earned = getLevelRewards({
        totalStars,
        previousStars: progress.starsByModule[moduleId][level] ?? 0,
        earnedStars: stars,
        completedInWorld: progress.completed[moduleId],
        level,
      });
      recordLevelComplete(moduleId, level, stars);
    }
    setStarsEarned(stars);
    setRewards(earned);
    audio.playPlace();
    if (!onArrive) audio.playCorrectAnswer(earned?.achievement);
    winTimer.current = setTimeout(() => {
      if (!onArrive) return setShowWin(true);
      audio.playCorrectAnswer(earned?.achievement);
      onArrive(earned);
    }, delay);
    return stars;
  };

  const reset = () => {
    if (winTimer.current !== null) clearTimeout(winTimer.current);
    winTimer.current = null;
    mistakes.current = 0;
    setMistakeCount(0);
    setWinDismissed(false);
    setStarsEarned(null);
    setRewards(undefined);
    setShowWin(false);
  };

  return {
    /** Mistakes so far, or 0 once the level is solved. */
    mistakes: starsEarned === null ? mistakeCount : 0,
    starsEarned,
    rewards,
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
