import { describe, expect, it } from "vitest";
import { ALL_WORLD_LEVELS } from "@/data/all-levels";
import { AGE_GROUPS } from "@/lib/age-group";
import { GAME_MODULE_IDS, type GameModuleId } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";

const CHAPTER = 25;
type AnyLevel = { id: number; title?: string; hint: string };

/** `WORLD=trains npx vitest run difficulty-curve` checks a single world. */
const worlds = GAME_MODULE_IDS.filter((world) => !process.env.WORLD || process.env.WORLD.split(",").includes(world));

describe.each(worlds)("%s", (world: GameModuleId) => {
  async function load() {
    const { tuning } = await import(`../../src/lib/tuning/${world}.ts`) as { tuning: LevelTuning<AnyLevel> };
    return { tuning, levels: ALL_WORLD_LEVELS[world] as readonly AnyLevel[] };
  }

  it("has 200 levels, and no two puzzles are the same", async () => {
    const { levels } = await load();
    expect(levels.map(({ id }) => id)).toEqual(Array.from({ length: 200 }, (_, index) => index + 1));
    const seen = new Map<string, number>();
    const repeated: string[] = [];
    for (const level of levels) {
      const key = JSON.stringify({ ...level, id: 0, title: "", hint: "", free: undefined, artId: undefined });
      if (seen.has(key)) repeated.push(`${seen.get(key)} = ${level.id}`);
      seen.set(key, level.id);
    }
    expect(repeated).toEqual([]);
  });

  it.each(AGE_GROUPS)("gets harder level by level for ages %s", async (age) => {
    const { tuning, levels } = await load();
    const scores = levels.map((level) => tuning.difficulty(tuning.forAge(level, age)));
    expect(scores.every((score) => Number.isFinite(score) && score > 0)).toBe(true);
    // A chapter starts a new idea, so its first level may be easier than the end of the chapter before.
    // Inside a chapter no level is easier than the one before it.
    const drops = scores.flatMap((score, index) =>
      index % CHAPTER !== 0 && score < scores[index - 1] ? [`Level ${index + 1}: ${scores[index - 1]} -> ${score}`] : []);
    expect(drops).toEqual([]);
    for (let start = 0; start < scores.length; start += CHAPTER) {
      // At least five real steps up per chapter, not one flat line.
      expect(new Set(scores.slice(start, start + CHAPTER)).size, `steps in Bab ${start / CHAPTER + 1}`).toBeGreaterThanOrEqual(5);
      if (start === 0) continue;
      expect(scores[start], `start of Bab ${start / CHAPTER + 1}`).toBeGreaterThan(scores[start - CHAPTER]);
      expect(scores[start + CHAPTER - 1], `end of Bab ${start / CHAPTER + 1}`).toBeGreaterThan(scores[start - 1]);
    }
  });

  it("is easier for ages 5–6 and harder for ages 9+", async () => {
    const { tuning, levels } = await load();
    const rows = levels.map((level) => ({ id: level.id, young: tuning.difficulty(tuning.forAge(level, "5-6")), middle: tuning.difficulty(level), old: tuning.difficulty(tuning.forAge(level, "9+")) }));
    expect(levels.every((level) => tuning.forAge(level, "7-8") === level)).toBe(true);
    expect(rows.filter(({ young, middle, old }) => young > middle || middle > old)).toEqual([]);
    // The age has to be felt from the first free level on.
    expect(rows.slice(0, 5).filter(({ young, old }) => young >= old)).toEqual([]);
    expect(rows.filter(({ young, middle }) => young < middle).length).toBeGreaterThanOrEqual(180);
    expect(rows.filter(({ middle, old }) => middle < old).length).toBeGreaterThanOrEqual(180);
  });
});
