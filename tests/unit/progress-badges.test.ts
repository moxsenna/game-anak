import { describe, expect, it } from "vitest";
import { GAME_MODULE_IDS, type GameModuleId } from "@/lib/game-types";
import { getNewProgressAchievement, getProgressBadges, LEVELS_PER_CHAPTER } from "@/lib/progress-badges";

function consecutiveLevels(first: number, length = LEVELS_PER_CHAPTER): number[] {
  return Array.from({ length }, (_, index) => first + index);
}

function completed(overrides: Partial<Record<GameModuleId, number[]>> = {}) {
  return Object.fromEntries(GAME_MODULE_IDS.map((id) => [id, overrides[id] ?? []])) as Record<GameModuleId, number[]>;
}

describe("Kiko's sticker album", () => {
  it.each([[0, 0], [14, 0], [15, 1], [29, 1], [30, 2], [60, 3], [99, 3], [100, 4]])(
    "unlocks the expected star stickers at %i stars",
    (stars, expected) => {
      expect(getProgressBadges(stars, completed()).filter(({ unlocked }) => unlocked)).toHaveLength(expected);
    }
  );

  it("derives chapter stickers from the selected snapshot, including later chapters", () => {
    const firstProfile = completed({ detective: consecutiveLevels(1) });
    const secondProfile = completed({ maze: consecutiveLevels(26) });
    const anotherProfile = completed({ rainbow: consecutiveLevels(2), machine: [1] });

    expect(getProgressBadges(0, firstProfile).at(-1)?.unlocked).toBe(true);
    expect(getProgressBadges(0, secondProfile).at(-1)?.unlocked).toBe(true);
    expect(getProgressBadges(0, anotherProfile).at(-1)?.unlocked).toBe(false);
  });

  it("celebrates a crossed threshold only when the best score increases", () => {
    expect(getNewProgressAchievement(14, 1, 2, [1], 1)).toBe("sticker");
    expect(getNewProgressAchievement(14, 2, 2, [1], 1)).toBeUndefined();
    expect(getNewProgressAchievement(15, 1, 2, [1], 1)).toBeUndefined();
  });

  it("celebrates completing the entire chapter, including when a missing earlier level is last", () => {
    const chapter = consecutiveLevels(26);
    expect(getNewProgressAchievement(59, 0, 3, chapter.filter((level) => level !== 30), 30)).toBe("chapter");
    expect(getNewProgressAchievement(63, 3, 3, chapter, 30)).toBeUndefined();
    expect(getNewProgressAchievement(66, 0, 2, consecutiveLevels(1, 23), 25)).toBeUndefined();
  });
});
