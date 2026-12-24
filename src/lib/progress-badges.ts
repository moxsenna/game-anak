import type { GameModuleId, LevelStars } from "@/lib/game-types";
import { getNewPresents } from "@/lib/kiko-rewards";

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

function chapterIsComplete(completed: ReadonlySet<number>, firstLevel: number, currentLevel: number): boolean {
  for (let level = firstLevel; level < firstLevel + LEVELS_PER_CHAPTER; level++) {
    if (level !== currentLevel && !completed.has(level)) return false;
  }
  return true;
}

/** The free levels of a world, so every child can earn its first sticker. */
const WORLD_START_LEVELS = [1, 2, 3, 4, 5];

export interface AlbumWorld {
  id: GameModuleId;
  title: string;
  levelIds: readonly number[];
}

export function getStickerAlbum(
  totalStars: number,
  completed: Readonly<Record<GameModuleId, readonly number[]>>,
  worlds: readonly AlbumWorld[],
) {
  const stars = STAR_BADGES.map(({ id, name, token, goal }) => ({
    id, name, token, requirement: `Kumpulkan ${goal} bintang`, unlocked: totalStars >= goal,
  }));
  const worldStickers = worlds.map(({ id, title, levelIds }) => {
    const done = new Set(completed[id]);
    return {
      id,
      title,
      started: WORLD_START_LEVELS.every((level) => done.has(level)),
      chapters: Array.from({ length: Math.ceil(levelIds.length / LEVELS_PER_CHAPTER) }, (_, index) =>
        levelIds.slice(index * LEVELS_PER_CHAPTER, (index + 1) * LEVELS_PER_CHAPTER).every((level) => done.has(level))),
    };
  });
  const all = [
    ...stars.map(({ unlocked }) => unlocked),
    ...worldStickers.flatMap(({ started, chapters }) => [started, ...chapters]),
  ];
  return { stars, worlds: worldStickers, unlockedCount: all.filter(Boolean).length, total: all.length };
}

export interface LevelRewards {
  achievement?: ProgressAchievement;
  /** Set when this level finished a whole chapter. */
  finishedChapter?: number;
  stickers: string[];
  presents: string[];
}

/** Everything a child earns by solving `level`, compared with what they had before. */
export function getLevelRewards({ totalStars, previousStars, earnedStars, completedInWorld, level }: {
  totalStars: number;
  previousStars: number;
  earnedStars: LevelStars;
  completedInWorld: readonly number[];
  level: number;
}): LevelRewards {
  const nextTotal = totalStars + Math.max(0, earnedStars - previousStars);
  const isNew = !completedInWorld.includes(level);
  const done = new Set(completedInWorld);
  const stickers: string[] = STAR_BADGES.filter(({ goal }) => totalStars < goal && nextTotal >= goal).map(({ name }) => name);
  if (isNew && WORLD_START_LEVELS.includes(level) && WORLD_START_LEVELS.every((item) => item === level || done.has(item))) {
    stickers.push("Penjelajah Dunia");
  }
  const finishedChapter = isNew && chapterIsComplete(done, chapterStart(level), level)
    ? Math.ceil(level / LEVELS_PER_CHAPTER) : undefined;
  if (finishedChapter) stickers.push(`Bab ${finishedChapter}`);
  return {
    achievement: finishedChapter ? "chapter" : stickers.length ? "sticker" : undefined,
    finishedChapter,
    stickers,
    presents: getNewPresents(totalStars, nextTotal).map(({ name }) => name),
  };
}
