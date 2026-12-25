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
 * Every age starts at Level 1 of its own version of the levels, so the number never depends on the age.
 */
export function findNextLevelIndex(levelIds: readonly number[], completed: readonly number[]): number {
  const done = new Set(completed);
  return levelIds.findIndex((id) => !done.has(id));
}
