/** Every world has this many levels; the level files are checked against it in tests/unit/levels.test.ts. */
export const LEVELS_PER_WORLD = 200;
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
  if (levels.length === 0) return 0;
  const rawRequested = chosenLevel ?? Math.max(0, nextUnfinished);
  const requested = Math.min(Math.max(0, rawRequested), levels.length - 1);
  if (paid || isFreeLevel(levels[requested])) return requested;

  // Keep a completed demo level playable while the next level requires payment.
  const lastFree = levels.map(isFreeLevel).lastIndexOf(true);
  return Math.max(0, lastFree);
}
