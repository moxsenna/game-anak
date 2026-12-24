import { CHAPTER_STORIES } from "../src/data/chapter-stories";
import { CHALLENGE_WORLDS } from "../src/data/challenge-worlds";
import { BEGINNER_WALKTHROUGHS, KIKO_WALKTHROUGHS } from "../src/data/kiko-walkthroughs";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS, PATTERN_LEVELS, TARGET_BEGINNER_LEVELS, TARGET_LEVELS } from "../src/data/levels";
import { LOGIC_WORLDS } from "../src/data/logic-levels";
import type { GameModuleId } from "../src/lib/game-types";
import { FREE_LEVELS_PER_WORLD } from "../src/lib/level-access";
import { AGE_QUESTION_NARRATION, getChapterNarration, getLevelNarration, getWalkthroughNarration } from "../src/lib/narration";

/** Hints that trail off on screen need a complete question when spoken. */
const SPOKEN_HINTS: Record<string, string> = {
  "pattern-1": "Isi keping yang hilang. Segitiga, lingkaran, segitiga, lalu apa?",
  "pattern-2": "Polanya bergantian, apel lalu pisang. Setelah pisang, apa ya?",
  "pattern-3": "Lihat polanya. Bintang, bulan, bintang, lalu apa?",
  "pattern-4": "Setiap warna muncul dua kali berturut-turut. Merah, merah. Biru, biru. Merah, lalu apa?",
  "pattern-6": "Polanya bergantian, sakura dan matahari. Keping ketiga apa ya?",
  "pattern-9": "Urutannya mobil, bus, sepeda, lalu mulai lagi dari apa?",
  "balance-10": "Hitung dulu 12 ditambah 9. Lalu kurangi dengan jumlah 6 dan 5!",
};

const TRAIT_WORDS: Record<string, string> = {
  daun: "daun", bintang: "bintang", garis: "garis", titik: "titik",
};
const SIGNAL_WORDS: Record<string, string> = { lampu: "lampu menyala", bel: "bel berbunyi" };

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
const traits = (items: readonly string[], joiner: string) =>
  items.map((item) => TRAIT_WORDS[item] ?? item).join(` ${joiner} `);
const signals = (items: readonly string[]) => items.map((item) => SIGNAL_WORDS[item] ?? item).join(" dan ");

/** Reads out the on-board text a child needs in order to answer without reading. */
function boardText(world: GameModuleId, index: number): string[] {
  if (world === "story") {
    const { steps, displayOrder } = LOGIC_WORLDS.story.levels[index];
    return ["Ini kartunya.", ...displayOrder.map((step) => sentence(steps[step]))];
  }
  if (world === "detective") {
    const level = CHALLENGE_WORLDS.detective.levels[index];
    if (level.kind !== "detective") return [];
    const groups: { animal: string; excludes: boolean; gifts: string[] }[] = [];
    for (const { animal, gift, excludes = false } of level.clues) {
      const what = level.gifts.find(({ id }) => id === gift)!.label.toLowerCase();
      const last = groups.at(-1);
      // Long clue lists are easier to follow when each animal is named once.
      if (level.clues.length > 4 && last?.animal === animal && last.excludes && excludes) last.gifts.push(what);
      else groups.push({ animal, excludes, gifts: [what] });
    }
    return groups.map(({ animal, excludes, gifts }) => {
      const who = level.animals.find(({ id }) => id === animal)!.label;
      return `${who} ${excludes ? "tidak mendapat" : "mendapat"} ${listWith(gifts, "atau")}.`;
    });
  }
  if (world === "machine") {
    const level = CHALLENGE_WORLDS.machine.levels[index];
    if (level.kind !== "machine") return [];
    const rules = level.rules.map((rule) =>
      `Kalau ada ${traits(rule.traits, rule.match === "any" ? "atau" : "dan")}, ${signals([rule.signal])}.`);
    const { task } = level;
    return [...rules, task.direction === "predict"
      ? `Kartu yang masuk bergambar ${traits(task.card.traits, "dan")}.`
      : `Hasilnya, ${task.result.length ? signals(task.result) : "tidak ada reaksi"}. Kartu mana yang masuk?`];
  }
  if (world === "trains") {
    const level = CHALLENGE_WORLDS.trains.levels[index];
    if (level.kind !== "trains") return [];
    const names = level.target.map((id) => level.cars.find((car) => car.id === id)!.label);
    return [`Urutan contohnya, ${names.join(", ")}.`];
  }
  if (world === "stars") {
    const level = CHALLENGE_WORLDS.stars.levels[index];
    // The free levels already explain their moves in the hint.
    if (level.kind !== "stars" || level.id <= FREE_LEVELS_PER_WORLD) return [];
    return [`Ada ${level.total} bintang. Sekali giliran, boleh ambil ${listWith(level.moves, "atau")}.`];
  }
  return [];
}

const WORLD_LEVELS: Record<GameModuleId, readonly { id: number; hint: string }[]> = {
  balance: BALANCE_LEVELS,
  pattern: PATTERN_LEVELS,
  target: TARGET_LEVELS,
  maze: LOGIC_WORLDS.maze.levels,
  sorting: LOGIC_WORLDS.sorting.levels,
  story: LOGIC_WORLDS.story.levels,
  detective: CHALLENGE_WORLDS.detective.levels,
  shapes: CHALLENGE_WORLDS.shapes.levels,
  machine: CHALLENGE_WORLDS.machine.levels,
  trains: CHALLENGE_WORLDS.trains.levels,
  rainbow: CHALLENGE_WORLDS.rainbow.levels,
  stars: CHALLENGE_WORLDS.stars.levels,
};

/** Maps every narration URL to the exact words Kiko says. */
export function getNarrationLines(): Record<string, string> {
  const lines: Record<string, string> = {
    [AGE_QUESTION_NARRATION]: "Umurmu berapa tahun? Ketuk angka yang cocok, ya!",
  };
  CHAPTER_STORIES.forEach(({ opening, ending }, index) => {
    lines[getChapterNarration(index + 1, "opening")] = opening;
    lines[getChapterNarration(index + 1, "ending")] = ending;
  });
  for (const [id, levels] of Object.entries(WORLD_LEVELS)) {
    const world = id as GameModuleId;
    levels.forEach((level, index) => {
      const clip = getLevelNarration(world, level.id);
      if (!clip) return;
      const hint = SPOKEN_HINTS[`${world}-${level.id}`] ?? level.hint;
      lines[clip] = spoken([sentence(hint), ...boardText(world, index)].join(" "));
    });
    KIKO_WALKTHROUGHS[world].forEach((step, index) => {
      lines[getWalkthroughNarration(world, index)] = step.message;
    });
  }
  for (const [world, levels] of [["balance", BALANCE_BEGINNER_LEVELS], ["target", TARGET_BEGINNER_LEVELS]] as const) {
    for (const { id, hint, beginner } of levels) {
      if (beginner) lines[getLevelNarration(world, id, true)!] = spoken(sentence(hint));
    }
    BEGINNER_WALKTHROUGHS[world]!.forEach((step, index) => {
      lines[getWalkthroughNarration(world, index, true)] = step.message;
    });
  }
  return lines;
}
