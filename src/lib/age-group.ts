import { LEVELS_PER_CHAPTER } from "./progress-badges";
import { FREE_LEVELS_PER_WORLD } from "./level-access";

export const AGE_GROUPS = ["5-6", "7-8", "9+"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const AGE_GROUP_LABELS: Record<AgeGroup, string> = { "5-6": "5–6", "7-8": "7–8", "9+": "9+" };

export function isAgeGroup(value: unknown): value is AgeGroup {
  return AGE_GROUPS.includes(value as AgeGroup);
}

export function ageGroupFromAge(age: number): AgeGroup {
  return age <= 6 ? "5-6" : age <= 8 ? "7-8" : "9+";
}

/**
 * Finds the level a child should play next, or -1 when every level is done.
 * Ages 9+ begin at Bab 2 once it is unlocked, unless they are already partway through Bab 1.
 */
export function findNextLevelIndex(
  levelIds: readonly number[],
  completed: readonly number[],
  ageGroup: AgeGroup | null,
  paid: boolean,
): number {
  const done = new Set(completed);
  const startedChapterOne = completed.some((id) => id > FREE_LEVELS_PER_WORLD && id <= LEVELS_PER_CHAPTER);
  const startedLater = completed.some((id) => id > LEVELS_PER_CHAPTER);
  if (ageGroup === "9+" && paid && (startedLater || !startedChapterOne)) {
    const later = levelIds.findIndex((id) => id > LEVELS_PER_CHAPTER && !done.has(id));
    if (later >= 0) return later;
  }
  return levelIds.findIndex((id) => !done.has(id));
}
