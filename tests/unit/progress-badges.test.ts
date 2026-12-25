import { describe, expect, it } from "vitest";
import { CHAPTER_STORIES } from "@/data/chapter-stories";
import { GAME_LEVEL_IDS } from "@/lib/game-catalog";
import { GAME_MODULE_IDS, type GameModuleId } from "@/lib/game-types";
import { COSTUMES, getNewPresents, getNextPresent, ROOM_ITEMS } from "@/lib/kiko-rewards";
import { getLevelRewards, getStickerAlbum, LEVELS_PER_CHAPTER } from "@/lib/progress-badges";

function consecutiveLevels(first: number, length = LEVELS_PER_CHAPTER): number[] {
  return Array.from({ length }, (_, index) => first + index);
}

function completed(overrides: Partial<Record<GameModuleId, number[]>> = {}) {
  return Object.fromEntries(GAME_MODULE_IDS.map((id) => [id, overrides[id] ?? []])) as Record<GameModuleId, number[]>;
}

const WORLDS = GAME_MODULE_IDS.map((id) => ({ id, title: id, levelIds: GAME_LEVEL_IDS[id] }));

function rewards(totalStars: number, previousStars: number, earnedStars: 1 | 2 | 3, completedInWorld: number[], level: number) {
  return getLevelRewards({ totalStars, previousStars, earnedStars, completedInWorld, level });
}

describe("Kiko's sticker album", () => {
  it.each([[0, 0], [14, 0], [15, 1], [29, 1], [30, 2], [60, 3], [99, 3], [100, 4]])(
    "unlocks the expected star stickers at %i stars",
    (stars, expected) => {
      expect(getStickerAlbum(stars, completed(), WORLDS).unlockedCount).toBe(expected);
    },
  );

  it("has a sticker for every chapter of every world, plus one for its free levels", () => {
    const album = getStickerAlbum(0, completed({ maze: consecutiveLevels(26), garden: [1, 2, 3, 4, 5] }), WORLDS);
    const maze = album.worlds.find(({ id }) => id === "maze")!;
    expect(maze.started).toBe(false);
    expect(maze.chapters).toEqual([false, true, false, false, false, false, false, false]);
    expect(album.worlds.find(({ id }) => id === "garden")).toMatchObject({ started: true, chapters: Array(8).fill(false) });
    expect(album.unlockedCount).toBe(2);
    for (const { chapters } of album.worlds) expect(chapters.length).toBeLessThanOrEqual(CHAPTER_STORIES.length);
  });

  it("celebrates a crossed threshold only when the best score increases", () => {
    expect(rewards(14, 1, 2, [1], 1).stickers).toEqual(["Tunas Petualang"]);
    expect(rewards(14, 2, 2, [1], 1).achievement).toBeUndefined();
    expect(rewards(15, 1, 2, [1], 1).achievement).toBeUndefined();
  });

  it("celebrates the last of a world's free levels once, in any order", () => {
    expect(rewards(31, 0, 1, [1, 2, 4, 5], 3)).toMatchObject({ achievement: "sticker", stickers: ["Penjelajah Dunia"] });
    expect(rewards(31, 1, 1, [1, 2, 3, 4, 5], 3).achievement).toBeUndefined();
  });

  it("celebrates completing the entire chapter, including when a missing earlier level is last", () => {
    const chapter = consecutiveLevels(26);
    expect(rewards(101, 0, 3, chapter.filter((level) => level !== 30), 30)).toMatchObject({ achievement: "chapter", finishedChapter: 2 });
    expect(rewards(63, 3, 3, chapter, 30).achievement).toBeUndefined();
    expect(rewards(66, 0, 2, consecutiveLevels(1, 23), 25).achievement).toBeUndefined();
  });
});

describe("Kiko's presents", () => {
  it("opens one present at a time, most of them within the free levels", () => {
    const goals = [...COSTUMES, ...ROOM_ITEMS].map(({ goal }) => goal).toSorted((a, b) => a - b);
    for (const [index, goal] of goals.entries()) if (index) expect(goal - goals[index - 1]).toBeGreaterThanOrEqual(3);
    expect(goals.filter((goal) => goal <= 180).length).toBeGreaterThan(goals.length / 2);
  });

  it("reports what was just opened and what comes next", () => {
    expect(getNewPresents(8, 11).map(({ name }) => name)).toEqual(["Bunga Telinga"]);
    expect(getNewPresents(10, 13)).toEqual([]);
    expect(getNextPresent(10)?.name).toBe("Lentera");
    expect(getNextPresent(400)).toBeUndefined();
    expect(rewards(8, 0, 3, [1], 2).presents).toEqual(["Bunga Telinga"]);
  });
});
