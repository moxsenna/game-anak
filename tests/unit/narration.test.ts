import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { getNarrationLines } from "../../scripts/narration-lines";
import { CHALLENGE_WORLDS } from "../../src/data/challenge-worlds";
import { CHALLENGE_WORLD_IDS, GAME_MODULE_IDS } from "../../src/lib/game-types";
import { getLevelNarration } from "../../src/lib/narration";

const publicDir = join(__dirname, "../../public");
const lines = getNarrationLines();

it("has a recording for all of Bab 1 and none for later levels", () => {
  for (const world of GAME_MODULE_IDS) {
    for (let level = 1; level <= 25; level++) expect(lines).toHaveProperty([getLevelNarration(world, level)!]);
    expect(getLevelNarration(world, 26)).toBeUndefined();
  }
});

it("keeps the recordings in step with the on-screen words (run pnpm generate:narration)", () => {
  expect(JSON.parse(readFileSync(join(publicDir, "audio/narration/manifest.json"), "utf8"))).toEqual(lines);
  for (const clip of Object.keys(lines)) {
    expect(existsSync(join(publicDir, clip)), clip).toBe(true);
    expect(statSync(join(publicDir, clip)).size, clip).toBeGreaterThan(2_000);
  }
});

it("speaks complete sentences without symbols a voice cannot read", () => {
  for (const [clip, text] of Object.entries(lines)) expect(text, clip).toMatch(/^[\p{L}\d .,:!?-]+$/u);
});

it.each(CHALLENGE_WORLD_IDS)("gives every %s level its own hint", (world) => {
  const hints = CHALLENGE_WORLDS[world].levels.map(({ hint }) => hint);
  expect(hints.filter((hint, index) => hints.indexOf(hint) !== index)).toEqual([]);
});
