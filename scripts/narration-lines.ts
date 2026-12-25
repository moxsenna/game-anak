import { CHAPTER_STORIES } from "../src/data/chapter-stories";
import { getWalkthrough } from "../src/data/kiko-walkthroughs";
import { levelsForAge } from "../src/data/levels-for-age";
import { AGE_GROUPS, type AgeGroup } from "../src/lib/age-group";
import { clueText } from "../src/lib/detective-rules";
import { GAME_MODULE_IDS, type GameModuleId } from "../src/lib/game-types";
import { FREE_LEVELS_PER_WORLD } from "../src/lib/level-access";
import { DEFAULT_AGE_GROUP } from "../src/lib/level-tuning";
import { describeSignals, describeTraits, describeWhen } from "../src/lib/machine-words";
import { ageClip, AGE_QUESTION_NARRATION, clipUrl, getChapterNarration, getStoryCardNarration, levelClip, NARRATED_LEVELS_PER_WORLD, walkthroughClip } from "../src/lib/narration";

const sentence = (text: string) => /[.!?]$/.test(text) ? text : `${text}.`;
/** Turns on-screen symbols into words. */
const spoken = (text: string) => text
  .replace(/[‘’]/g, "")
  .replace(/\s*—\s*/g, ", ")
  .replace(/ \((\d+)\)/g, ", $1,")
  .replace(/ \+ /g, " ditambah ")
  .replace(/ = /g, " sama dengan ")
  .replace(/,,/g, ",");
const listWith = (items: readonly (string | number)[], joiner: string) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${joiner} ${items.at(-1)}`;
/** Reads out the on-board text a child needs in order to answer without reading. */
function boardText(world: GameModuleId, index: number, age: AgeGroup): string[] {
  // The cards of a story speak for themselves when they are tapped.
  if (world === "story") {
    const { clue } = levelsForAge("story", age)[index];
    return [...(clue ? [clue] : []), "Ketuk kartunya untuk mendengar."];
  }
  if (world === "detective") {
    const level = levelsForAge("detective", age)[index];
    return [...(level.lies ? ["Awas, satu petunjuk keliru."] : []), ...level.clues.map((clue) => `${clueText(level, clue)}.`)];
  }
  if (world === "machine") {
    const level = levelsForAge("machine", age)[index];
    if (level.kind !== "machine") return [];
    const rules = level.rules.map((rule) => `Kalau ada ${describeWhen(rule)}, ${describeSignals([rule.signal])}.`);
    const { task } = level;
    // Bab 1 only predicts, or asks which card went in.
    if (task.direction === "predict") return [...rules, `Kartu yang masuk bergambar ${describeTraits(task.card.traits)}.`];
    return task.direction === "reverse" ? [...rules, `Hasilnya, ${describeSignals(task.result)}. Kartu mana yang masuk?`] : rules;
  }
  if (world === "trains") {
    const level = levelsForAge("trains", age)[index];
    if (level.kind !== "trains") return [];
    const names = level.target.map((id) => level.cars.find((car) => car.id === id)!.label);
    return [`Urutan contohnya, ${names.join(", ")}.`];
  }
  if (world === "stars") {
    const level = levelsForAge("stars", age)[index];
    // The free levels already explain their moves in the hint.
    if (level.kind !== "stars" || level.id <= FREE_LEVELS_PER_WORLD) return [];
    return [`Ada ${level.total} bintang. Sekali giliran, boleh ambil ${listWith(level.moves, "atau")}.`];
  }
  return [];
}

const otherAges = AGE_GROUPS.filter((age) => age !== DEFAULT_AGE_GROUP);

/** The words of a world, by clip name without the age. */
function wordsFor(world: GameModuleId, age: AgeGroup): Map<string, string> {
  const words = new Map<string, string>();
  levelsForAge(world, age).slice(0, NARRATED_LEVELS_PER_WORLD).forEach((level, index) => {
    words.set(levelClip(world, level.id), spoken([sentence(level.hint), ...boardText(world, index, age)].join(" ")));
  });
  getWalkthrough(world, age).forEach((step, index) => words.set(walkthroughClip(world, index), step.message));
  return words;
}

function build() {
  const lines: Record<string, string> = {
    [AGE_QUESTION_NARRATION]: "Umurmu berapa tahun? Ketuk angka yang cocok, ya!",
  };
  const ageClips: string[] = [];
  CHAPTER_STORIES.forEach(({ opening, ending }, index) => {
    lines[getChapterNarration(index + 1, "opening")] = opening;
    lines[getChapterNarration(index + 1, "ending")] = ending;
  });
  for (const world of GAME_MODULE_IDS) {
    const shared = wordsFor(world, DEFAULT_AGE_GROUP);
    for (const [clip, words] of shared) lines[clipUrl(clip)] = words;
    for (const age of otherAges) {
      for (const [clip, words] of wordsFor(world, age)) {
        if (words === shared.get(clip)) continue;
        ageClips.push(ageClip(clip, age));
        lines[clipUrl(ageClip(clip, age))] = words;
      }
    }
  }
  for (const age of AGE_GROUPS) {
    for (const level of levelsForAge("story", age)) {
      const cards = [...level.steps, ...level.distractors ?? [], ...level.branches?.flatMap(({ steps }) => steps) ?? []];
      for (const text of cards) lines[getStoryCardNarration(text)] = spoken(sentence(text));
    }
  }
  return { lines, ageClips };
}

/** Maps every narration URL to the exact words Kiko says. */
export const getNarrationLines = () => build().lines;

/** Clips that exist because another age hears other words: the content of src/data/narration-age-clips.json. */
export const getAgeClips = () => build().ageClips;
