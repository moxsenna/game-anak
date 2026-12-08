export const FREE_LEVELS_PER_WORLD = 5;

type LevelAccess = { id: number; free?: boolean };

export function isFreeLevel(level: LevelAccess): boolean {
  return level.free ?? level.id <= FREE_LEVELS_PER_WORLD;
}

export function getPlayableLevelIndex(
  levels: readonly LevelAccess[],
  nextUnfinished: number,
  chosenLevel: number | null,
  paid: boolean
): number {
  const requested = chosenLevel ?? Math.max(0, nextUnfinished);
  if (paid || isFreeLevel(levels[requested])) return requested;

  // Keep a completed demo level playable while the next level requires payment.
  const lastFree = levels.map(isFreeLevel).lastIndexOf(true);
  return Math.max(0, lastFree);
}
