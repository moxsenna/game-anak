import type { GameModuleId, LevelStars } from "@/lib/game-types";

export const LEVELS_PER_CHAPTER = 25;

const STAR_BADGES = [
  { id: "tunas", name: "Tunas Petualang", token: "🌱", goal: 15 },
  { id: "teka-teki", name: "Sahabat Teka-teki", token: "🧩", goal: 30 },
  { id: "kompas", name: "Penjelajah Hutan", token: "🧭", goal: 60 },
  { id: "juara", name: "Bintang Kiko", token: "🏆", goal: 100 },
] as const;

export type ProgressAchievement = "sticker" | "chapter";

function chapterStart(level: number): number {
  return Math.floor((level - 1) / LEVELS_PER_CHAPTER) * LEVELS_PER_CHAPTER + 1;
}

function chapterIsComplete(completed: ReadonlySet<number>, firstLevel: number, currentLevel?: number): boolean {
  for (let level = firstLevel; level < firstLevel + LEVELS_PER_CHAPTER; level++) {
    if (level !== currentLevel && !completed.has(level)) return false;
  }
  return true;
}

function hasFinishedChapter(completed: readonly number[]): boolean {
  if (completed.length < LEVELS_PER_CHAPTER) return false;
  const levels = new Set(completed);
  return completed.some((level) => level > 0 && level % LEVELS_PER_CHAPTER === 0
    && chapterIsComplete(levels, chapterStart(level)));
}

export function getProgressBadges(totalStars: number, completed: Readonly<Record<GameModuleId, readonly number[]>>) {
  return [
    ...STAR_BADGES.map(({ id, name, token, goal }) => ({
      id, name, token, requirement: `Kumpulkan ${goal} bintang`, unlocked: totalStars >= goal,
    })),
    {
      id: "bab", name: "Penamat Bab", token: "🗺️",
      requirement: `Selesaikan ${LEVELS_PER_CHAPTER} level dalam satu bab`,
      unlocked: Object.values(completed).some(hasFinishedChapter),
    },
  ];
}

export function getNewProgressAchievement(
  totalStars: number,
  previousStars: number,
  earnedStars: LevelStars,
  completedInWorld: readonly number[],
  level: number,
): ProgressAchievement | undefined {
  if (!completedInWorld.includes(level) && completedInWorld.length >= LEVELS_PER_CHAPTER - 1
    && chapterIsComplete(new Set(completedInWorld), chapterStart(level), level)) {
    return "chapter";
  }
  const nextTotal = totalStars + Math.max(0, earnedStars - previousStars);
  if (STAR_BADGES.some(({ goal }) => totalStars < goal && nextTotal >= goal)) return "sticker";
}
