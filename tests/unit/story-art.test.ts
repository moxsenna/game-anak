import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { levelsForAge } from "@/data/levels-for-age";
import { STORY_LIBRARY } from "@/data/levels/story-library";
import drawnStories from "@/data/story-art.json";
import { AGE_GROUPS } from "@/lib/age-group";
import { isFreeLevel } from "@/lib/level-access";
import { isStoryDrawn, storyArt } from "@/lib/story-art";

describe("story drawings", () => {
  // The other stories show icons until scripts/generate-story-art.py has drawn them.
  it("has a file for every card of every story in story-art.json", () => {
    const missing = STORY_LIBRARY.filter(({ id }) => drawnStories.includes(id)).flatMap(({ id, steps, distractors = [] }) =>
      [...steps, ...distractors].flatMap((text, card) =>
        storyArt(id, text) === `/images/story/${id}-${card}.webp` && existsSync(join(process.cwd(), "public", storyArt(id, text)!)) ? [] : [`${id}: ${text}`]));
    expect(missing).toEqual([]);
  });

  it.each(AGE_GROUPS)("draws the free levels completely for ages %s", (age) => {
    expect(levelsForAge("story", age).filter((level) => isFreeLevel(level) && !isStoryDrawn(level)).map(({ id }) => id)).toEqual([]);
  });

  it("shows icons for the whole level when one card has no drawing, so the odd card does not stand out", () => {
    const [level] = levelsForAge("story", "7-8");
    expect(isStoryDrawn({ ...level, distractors: ["Kartu tanpa gambar"] })).toBe(false);
  });

  it.each(AGE_GROUPS)("never repeats a text within one level, so every card finds its own drawing, for ages %s", (age) => {
    for (const { id, steps, distractors = [] } of levelsForAge("story", age)) {
      const cards = [...steps, ...distractors];
      expect(new Set(cards).size, `Level ${id}`).toBe(cards.length);
    }
  });
});
