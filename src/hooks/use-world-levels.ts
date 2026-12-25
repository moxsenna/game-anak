"use client";

import { useMemo, useState } from "react";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { findNextLevelIndex, type AgeGroup } from "@/lib/age-group";
import type { GameModuleId } from "@/lib/game-types";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import type { LevelTuning } from "@/lib/level-tuning";

/** Which level a world shows, which one follows, and what may be opened. `level` is the version for the child's age. */
export function useWorldLevels<Level extends { id: number; free?: boolean }>({ world, levels, tuning, age }: {
  world: GameModuleId;
  levels: readonly Level[];
  tuning: LevelTuning<Level>;
  age: AgeGroup;
}) {
  const access = useEntitlements();
  const { isPaidUnlocked } = access;
  const tracking = useLocalProgress();
  const { progress } = tracking;
  const [chosenLevel, setChosenLevel] = useState<number | null>(null);
  const [lockedLevelIndex, setLockedLevelIndex] = useState<number | null>(null);

  const completed = progress.completed[world];
  const firstUnfinished = findNextLevelIndex(levels.map(({ id }) => id), completed);
  const currentIndex = getPlayableLevelIndex(levels, firstUnfinished, chosenLevel, isPaidUnlocked);
  const level = useMemo(() => tuning.forAge(levels[currentIndex], age), [age, currentIndex, levels, tuning]);
  const nextIndex = currentIndex + 1 < levels.length
    ? currentIndex + 1
    : levels.findIndex(({ id }, index) => index < currentIndex && !completed.includes(id));
  const nextLevel = levels[nextIndex] as Level | undefined;

  return {
    access,
    tracking,
    level,
    currentIndex,
    nextIndex,
    nextLevel,
    /** False at the end of the world and in front of a level that needs full access. */
    canMoveOn: nextLevel !== undefined && (isFreeLevel(nextLevel) || isPaidUnlocked),
    /** Keeps this level on screen when its result is saved. */
    stay: () => setChosenLevel(currentIndex),
    choose: setChosenLevel,
    lockedLevelIndex,
    setLockedLevelIndex,
    lockedLabel: lockedLevelIndex === null ? undefined : `Level ${levels[lockedLevelIndex].id}`,
    /** For the level map. */
    steps: levels.map((item) => ({
      levelNumber: item.id,
      isFree: isFreeLevel(item),
      isCompleted: completed.includes(item.id),
      stars: progress.starsByModule[world][item.id],
    })),
    indexOf: (id: number) => levels.findIndex((item) => item.id === id),
  };
}
