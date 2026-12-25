/**
 * Makes the 200 cases of Detektif Kiko for each age. Repeatable: the same settings give the same file.
 *
 *   JITI_ALIAS='{"@":"<repo>/src"}' node node_modules/.pnpm/jiti@2.7.0/node_modules/jiti/lib/jiti-cli.mjs scripts/generate-detective-levels.ts
 *
 * Every case has one answer that `deduce` reaches without guessing, and no clue that could be left out.
 * EXPLORE=1 only prints how hard the cases of each chapter can get, which helps to choose `CURVE`.
 */
import { writeFileSync } from "node:fs";
import type { AgeGroup } from "../src/lib/age-group";
import { allAnswers, CASE_LETTERS, clueText, decodeCase, deduce } from "../src/lib/detective-rules";

type Kind = "gift" | "not" | "neither" | "hat" | "nohat" | "with" | "without" | "either" | "whose" | "bigger" | "left" | "beside" | "next" | "end";
interface Recipe {
  /** Number of animals. */
  size: readonly number[];
  /** What this chapter is about: at least one clue is of these kinds. */
  about: readonly Kind[];
  /** Kinds that fill up the case. */
  also: readonly Kind[];
  /** Not more than this many clues that simply tell who gets what. */
  told: number;
  boxes?: boolean;
  hats?: boolean;
  lie?: boolean;
  clues?: number;
}

const AGES = ["5-6", "7-8", "9+"] as const satisfies readonly AgeGroup[];
const STREET: readonly Kind[] = ["left", "beside", "next", "end"];

const RECIPES: readonly Record<AgeGroup, readonly Recipe[]>[] = [
  { // Bab 1: sure pairs, and what is left over
    "5-6": [{ size: [2, 3, 4], about: ["gift"], also: ["gift"], told: 3 }, { size: [2], about: ["not"], also: ["not"], told: 0 }, { size: [3], about: ["gift"], also: ["not"], told: 1 }],
    "7-8": [{ size: [3, 4], about: ["gift"], also: ["gift", "not"], told: 2 }],
    "9+": [{ size: [3, 4, 5], about: ["not"], also: ["gift", "not"], told: 1 }],
  },
  { // Bab 2: "tidak mendapat" in chains
    "5-6": [{ size: [3], about: ["not"], also: ["not", "gift"], told: 1 }, { size: [3, 4], about: ["not"], also: ["not", "gift", "neither"], told: 1, clues: 4 }],
    "7-8": [{ size: [3, 4], about: ["not"], also: ["not"], told: 0 }, { size: [4], about: ["neither"], also: ["neither", "not"], told: 0 }, { size: [4, 5], about: ["neither"], also: ["neither", "not", "gift"], told: 1 }],
    "9+": [{ size: [4], about: ["not"], also: ["not"], told: 0 }, { size: [4, 5, 5, 5], about: ["neither"], also: ["neither", "not"], told: 0 }],
  },
  { // Bab 3: bigger and smaller boxes
    "5-6": [{ size: [2, 3], about: ["bigger"], also: ["gift", "bigger", "not"], told: 1, boxes: true }],
    "7-8": [{ size: [3, 4], about: ["bigger"], also: ["bigger", "not"], told: 1, boxes: true }],
    "9+": [{ size: [4, 5], about: ["bigger"], also: ["bigger", "not"], told: 0, boxes: true }],
  },
  { // Bab 4: places in the street
    "5-6": [{ size: [3], about: ["end", "beside", "left"], also: ["gift", ...STREET], told: 1 }],
    "7-8": [{ size: [3, 4], about: STREET, also: [...STREET, "not"], told: 0 }],
    "9+": [{ size: [4, 5], about: STREET, also: [...STREET, "not"], told: 0 }],
  },
  { // Bab 5: a present and a hat
    "5-6": [{ size: [2, 3], about: ["with"], also: ["gift", "hat", "with"], told: 3, hats: true }, { size: [2, 3], about: ["with", "without"], also: ["gift", "not", "hat", "nohat", "with"], told: 2, hats: true }],
    "7-8": [{ size: [3], about: ["with"], also: ["gift", "not", "hat", "nohat", "with", "without"], told: 1, hats: true }],
    "9+": [{ size: [3, 4], about: ["with"], also: ["not", "nohat", "with", "without", "hat"], told: 1, hats: true, clues: 9 }],
  },
  { // Bab 6: one or the other
    "5-6": [{ size: [3], about: ["either", "whose"], also: ["either", "whose", "not"], told: 0 }, { size: [4], about: ["either", "whose"], also: ["gift", "either", "whose", "not"], told: 1 }],
    "7-8": [{ size: [4], about: ["either", "whose"], also: ["either", "whose", "not"], told: 0 }, { size: [4, 5], about: ["either", "whose"], also: ["either", "whose", "not", "end", "beside"], told: 1 }],
    "9+": [{ size: [4, 5], about: ["either", "whose"], also: ["either", "whose", "not", ...STREET], told: 0 }],
  },
  { // Bab 7: one clue is wrong
    "5-6": [{ size: [3], about: ["gift"], also: ["gift", "not"], told: 4, lie: true }],
    "7-8": [{ size: [3, 4], about: ["gift", "not"], also: ["gift", "not", "either", "whose"], told: 3, lie: true }],
    "9+": [{ size: [4], about: ["gift", "not"], also: ["gift", "not", "either", "whose", ...STREET], told: 2, lie: true }],
  },
  { // Bab 8: everything together
    "5-6": [
      { size: [3], about: STREET, also: ["either", "not", "gift", ...STREET], told: 1, lie: true },
      { size: [3], about: ["bigger"], also: ["either", "not", "gift", "bigger"], told: 1, boxes: true, lie: true },
      { size: [3], about: ["with"], also: ["either", "hat", "gift", "end", "with"], told: 1, hats: true },
    ],
    "7-8": [
      { size: [3, 4], about: STREET, also: ["either", "whose", "not", ...STREET], told: 1, lie: true },
      { size: [3, 4], about: ["bigger"], also: ["either", "whose", "not", "end", "beside"], told: 1, boxes: true, lie: true },
      { size: [3, 4], about: ["with"], also: ["either", "whose", "nohat", "without", "end", "left", "with"], told: 0, hats: true },
    ],
    "9+": [
      { size: [4, 5], about: STREET, also: ["either", "whose", "not", ...STREET], told: 0, lie: true },
      { size: [4, 5], about: ["bigger"], also: ["either", "whose", "not", "bigger", ...STREET], told: 0, boxes: true, lie: true },
      { size: [4], about: ["with"], also: ["either", "whose", "nohat", "without", "with", ...STREET], told: 0, hats: true },
      { size: [3], about: ["with"], also: ["either", "not", "nohat", "without", "with", ...STREET], told: 0, hats: true, lie: true },
    ],
  },
];

/** From the first to the last level of each chapter, on the scale of `deduce`. */
const CURVE: Record<AgeGroup, readonly (readonly [from: number, to: number])[]> = {
  "5-6": [[2.5, 6], [6, 11.5], [6.25, 12], [6.5, 12.5], [9, 13], [9.5, 14], [10.25, 14.75], [12.25, 21]],
  "7-8": [[2.75, 10], [9.75, 16], [11, 17.5], [11.5, 19], [12.5, 20], [13, 21], [14, 23], [18, 32]],
  "9+": [[4.75, 15], [14, 21.5], [14.5, 24], [15, 26], [15.5, 28], [16, 29], [17.5, 31], [25, 46]],
};

function seeded(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)];
  const shuffle = <T,>(items: readonly T[]) => items.map((item) => [next(), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
  return { next, pick, shuffle };
}
type Random = ReturnType<typeof seeded>;

/** The animals of the first case stay the same in every age, because Kiko explains that one. */
const FIRST: Record<AgeGroup, string> = { "5-6": "cr BA - c=B,r=A", "7-8": "cr BA - c=B", "9+": "cr BA - r!B" };

interface Case { code: string; cost: number; feel: string }

const kindOf = (clue: string): Kind => {
  const [first, sign, second] = clue;
  const isAnimal = /[a-z]/.test(first);
  if (sign === "|") return isAnimal ? "either" : "whose";
  if (sign === "-") return "neither";
  if (sign === ">") return "bigger";
  if (sign === "<") return "left";
  if (sign === "~") return /[a-z]/.test(second) ? "beside" : "next";
  if (sign === "^") return "end";
  if (/\d/.test(first)) return sign === "=" ? "with" : "without";
  if (/\d/.test(second)) return sign === "=" ? "hat" : "nohat";
  return sign === "=" ? "gift" : "not";
};

/** Every clue that can be written about this street, by whether it is true. */
function allClues(animals: string[], gifts: string[], hats: string[], given: string[], worn: string[]) {
  const right: string[] = [];
  const wrong: string[] = [];
  const add = (clue: string, isTrue: boolean) => (isTrue ? right : wrong).push(clue);
  const at = (gift: string) => given.indexOf(gift);
  animals.forEach((animal, place) => {
    for (const gift of gifts) {
      add(`${animal}=${gift}`, given[place] === gift);
      add(`${animal}!${gift}`, given[place] !== gift);
      add(`${gift}~${animal}`, Math.abs(at(gift) - place) === 1);
      for (const other of gifts) if (gift < other) {
        add(`${animal}|${gift}${other}`, [gift, other].includes(given[place]));
        add(`${animal}-${gift}${other}`, ![gift, other].includes(given[place]));
      }
      for (const [index, other] of animals.entries()) if (index > place) add(`${gift}|${animal}${other}`, [place, index].includes(at(gift)));
    }
    for (const hat of hats) {
      add(`${animal}=${hat}`, worn[place] === hat);
      add(`${animal}!${hat}`, worn[place] !== hat);
    }
    animals.forEach((other, index) => { if (index !== place) add(`${animal}>${other}`, gifts.indexOf(given[place]) > gifts.indexOf(given[index])); });
  });
  for (const gift of gifts) {
    add(`${gift}^`, [0, animals.length - 1].includes(at(gift)));
    for (const other of gifts) {
      if (gift !== other) add(`${gift}<${other}`, at(gift) < at(other));
      if (gift < other) add(`${gift}~${other}`, Math.abs(at(gift) - at(other)) === 1);
    }
    for (const hat of hats) {
      const together = worn[at(gift)] === hat;
      add(`${hat}=${gift}`, together);
      add(`${hat}!${gift}`, !together);
    }
  }
  return { right, wrong };
}

function makeCase(random: Random, recipe: Recipe): Case | null {
  const size = random.pick(recipe.size);
  const animals = random.shuffle(CASE_LETTERS.animals).slice(0, size);
  const gifts = recipe.boxes ? CASE_LETTERS.boxes.slice(...(size === 2 ? [1, 4] : [size > 4 ? 0 : 1, size > 4 ? 5 : 1 + size])).filter((_, index) => size !== 2 || index !== 1) : random.shuffle(CASE_LETTERS.gifts).slice(0, size);
  const hats = recipe.hats ? CASE_LETTERS.hats.slice(0, size) : [];
  const given = random.shuffle(gifts);
  const worn = random.shuffle(hats);
  const { right, wrong } = allClues(animals, gifts, hats, given, worn);
  // A pair next to each other in a street of two, or anybody at the end of it, says nothing.
  const useful = (clue: string) => size > 2 || !STREET.includes(kindOf(clue));
  const byKind = (kinds: readonly Kind[], clues: string[]) => {
    const kind = random.pick(kinds);
    return clues.filter((clue) => kindOf(clue) === kind && useful(clue));
  };
  const most = recipe.clues ?? 8;
  const write = (clues: readonly string[]) => `${animals.join("")} ${recipe.boxes ? "+" : ""}${gifts.join("")} ${hats.join("") || "-"} ${clues.join(",")}${recipe.lie ? " ?" : ""}`;
  const solve = (clues: readonly string[]) => clues.length ? deduce(decodeCase(write(clues))) : null;

  const lie = recipe.lie ? random.pick(byKind(recipe.also, wrong)) : undefined;
  if (recipe.lie && !lie) return null;
  let clues: string[] = lie ? [lie] : [];
  const first = random.pick(byKind(recipe.about, right));
  if (!first) return null;
  clues.push(first);
  while (!solve(clues)) {
    if (clues.length >= most + 3) return null;
    const next = random.pick(byKind(recipe.also, right));
    if (!next || clues.includes(next)) { if (random.next() < .05) return null; continue; }
    if (kindOf(next) === "gift" && clues.filter((clue) => kindOf(clue) === "gift").length >= recipe.told) continue;
    clues.push(next);
  }
  for (const clue of random.shuffle(clues)) {
    if (clue === lie) continue;
    const rest = clues.filter((item) => item !== clue);
    if (solve(rest)) clues = rest;
  }
  if (clues.length > most || !clues.some((clue) => clue !== lie && recipe.about.includes(kindOf(clue)))) return null;
  clues = random.shuffle(clues);
  const code = write(clues);
  if (allAnswers(decodeCase(code)).length !== 1) throw new Error(`${code}: the solver and the check disagree`);
  // Two cases feel the same when they ask for the same kinds of clues in a street of the same length.
  return { code, cost: Math.round(solve(clues)!.cost * 100) / 100, feel: `${size}${clues.map(kindOf).sort().join()}` };
}

const TRIES = 2200;
function pool(chapter: number, age: AgeGroup): Case[] {
  const random = seeded(9000 + chapter * 100 + AGES.indexOf(age));
  const cases = new Map<string, Case>();
  for (let index = 0; index < TRIES; index++) {
    const made = makeCase(random, random.pick(RECIPES[chapter][age]));
    if (made) cases.set(made.code, made);
  }
  return [...cases.values()].sort((a, b) => a.cost - b.cost);
}

const pools = RECIPES.map((_, chapter) => Object.fromEntries(AGES.map((age) => [age, pool(chapter, age)])) as Record<AgeGroup, Case[]>);
if (process.env.EXPLORE) {
  for (const age of AGES) pools.forEach((cases, chapter) => {
    const costs = cases[age].map(({ cost }) => cost);
    console.log(age, `Bab ${chapter + 1}`, costs.length, [0, .05, .25, .5, .75, .95, 1].map((part) => costs[Math.min(costs.length - 1, Math.floor(part * costs.length))]).join(" "), cases[age].at(-1)?.code);
  });
  process.exit();
}

/** Walks up the curve. Takes the case that is closest to it, and sooner one that does not feel like those before. */
function climb(chapter: number, age: AgeGroup, before: readonly Case[] | undefined, middle?: readonly Case[]): Case[] {
  const cases = pools[chapter][age];
  // Every chapter starts and ends a little harder than the one before.
  const from = Math.max(CURVE[age][chapter][0], (before?.[0].cost ?? 0) + 0.25);
  const to = Math.max(CURVE[age][chapter][1], (before?.[24].cost ?? 0) + 0.5);
  const seen = new Map<string, number>();
  const lineUps = new Set<string>();
  const chosen: Case[] = [];
  for (let place = 0; place < 25; place++) {
    if (chapter === 0 && place === 0) {
      const code = FIRST[age];
      chosen.push({ code, cost: deduce(decodeCase(code))!.cost, feel: "first" });
      continue;
    }
    const target = from + (to - from) * place / 24;
    const last = chosen.at(-1)?.cost ?? 0;
    const strain = (item: Case) => Math.abs(item.cost - target) + 0.35 * (seen.get(item.feel) ?? 0) + (lineUps.has(item.code.split(" ")[0]) ? 1 : 0);
    const near = (slack: number) => cases.filter((item) => item.cost >= last && item.cost <= Math.max(target + slack, last) && (place > 0 || item.cost > (before?.[0].cost ?? 0)) && (place < 24 || item.cost > (before?.[24].cost ?? 0)) && (!middle || (age === "9+" ? item.cost > middle[place].cost : item.cost < middle[place].cost))).sort((a, b) => strain(a) - strain(b))[0];
    // Some costs do not exist, then the next one up has to do.
    const best = near(1.5) ?? near(3) ?? near(5);
    if (!best) throw new Error(`Bab ${chapter + 1} ${age}, level ${place + 1}: nothing near ${target}`);
    chosen.push(best);
    seen.set(best.feel, (seen.get(best.feel) ?? 0) + 1);
    lineUps.add(best.code.split(" ")[0]);
  }
  return chosen;
}

// --- Words ---

const combine = (heads: readonly string[], places: readonly string[]) =>
  Array.from({ length: 25 }, (_, index) => `${heads[index % 5]} ${places[(index + Math.floor(index / 5)) % 5]}`);
const TITLES: readonly string[] = [
  "Hadiah Pertama", "Siapa Dapat Apa?", "Pesta Teman Kiko", "Piknik di Hutan", "Hadiah dari Keranjang", "Pesta di Bawah Pohon", "Kejutan di Tepi Sungai",
  "Bingkisan Sahabat", "Petunjuk di Balik Pita", "Pesta Kebun", "Meja Bingkisan", "Hadiah di Balik Daun", "Teka-teki Kotak Kayu", "Tamu di Rumah Kiko",
  "Kotak Pesta Burung Hantu", "Piknik Para Sahabat", "Bingkisan Pasar Hutan", "Paket di Tepi Danau", "Jejak Hadiah", "Karnaval Hutan", "Siapa Membawa Apa?",
  "Hadiah Tertukar", "Paket Tanpa Nama", "Meja Pesta Terakhir", "Kasus Pertama Detektif Kiko",
  ...combine(["Pesta", "Kiriman", "Rahasia", "Kejutan", "Misteri"], ["Kebun Stroberi", "Rumah Pohon", "Bukit Angin", "Jembatan Bambu", "Danau Teratai"]),
  ...combine(["Tumpukan Kado", "Truk Kado", "Gudang Kado", "Pita Kado", "Timbangan Kado"], ["di Pagi Hari", "di Malam Minggu", "di Stasiun", "di Pasar", "di Pelabuhan"]),
  ...combine(["Barisan", "Antrean", "Parade", "Foto Bersama", "Bangku Panjang"], ["di Taman", "di Bioskop", "di Pantai", "di Halte", "di Sekolah"]),
  ...combine(["Pesta Topi", "Toko Topi", "Parade Topi", "Kotak Topi", "Lemari Topi"], ["di Desa", "di Kota", "di Hutan", "di Gunung", "di Tepi Laut"]),
  ...combine(["Dua Pilihan", "Ini atau Itu", "Simpang Dua", "Dua Pintu", "Dua Jalan"], ["di Hutan Bambu", "di Kebun Teh", "di Rumah Kaca", "di Menara Jam", "di Pulau Kecil"]),
  ...combine(["Catatan Keliru", "Saksi Bingung", "Surat Keliru", "Petunjuk Nakal", "Jejak Palsu"], ["di Perpustakaan", "di Dapur", "di Loteng", "di Taman Bermain", "di Kapal"]),
  ...combine(["Kasus Besar", "Berkas Rahasia", "Teka-teki", "Misi Detektif", "Penyelidikan"], ["Istana Awan", "Kereta Malam", "Museum Tua", "Pulau Harta", "Festival Lampion"]).slice(0, 24),
  "Kasus Terakhir Detektif Kiko",
];

/** {c} the first clue that helps, {x} the animal that is settled first. Both come from `deduce`, so the hint is true for this case. */
const HINTS: readonly (readonly string[])[] = [
  ["{c}. Apa yang tersisa untuk teman lain?", "Mulai dari {x}, lalu lihat hadiah yang tersisa.", "{x} paling mudah ditebak. Siapa berikutnya?", "Pakai petunjuk ini dulu: {c}."],
  ["{c}. Jadi hadiah apa yang masih mungkin?", "Coret yang tidak mungkin. {x} yang pertama tinggal punya satu pilihan.", "Mulai dari {x}, lalu cari hewan yang pilihannya tinggal satu.", "Baca pelan-pelan: {c}. Apa artinya?"],
  ["{c}. Jadi kado mana yang tidak mungkin?", "Bandingkan ukuran kadonya. {x} bisa kamu temukan lebih dulu.", "Bayangkan kadonya berjajar dari kecil ke besar. Mulai dari {x}.", "Pakai petunjuk ini dulu: {c}."],
  ["{c}. Tempat mana saja yang mungkin?", "Lihat urutan berdirinya. {x} bisa kamu temukan lebih dulu.", "Tunjuk tempatnya di jalan sambil membaca. Mulai dari {x}.", "Pakai petunjuk ini dulu: {c}."],
  ["{c}. Topi dan hadiahnya saling membantu.", "Cari topi dan hadiah {x} dulu.", "Kalau tahu topinya, kamu bisa tahu hadiahnya. Mulai dari {x}.", "Pakai petunjuk ini dulu: {c}."],
  ["{c}. Pilihan mana yang bisa dicoret?", "Kata “atau” berarti salah satunya benar. Mulai dari {x}.", "Cari petunjuk lain yang mencoret satu pilihan. {x} bisa kamu temukan lebih dulu.", "Pakai petunjuk ini dulu: {c}."],
  ["Satu petunjuk keliru. Cari dua petunjuk yang tidak bisa benar bersama. Lihat petunjuk tentang {l}.", "Coba anggap satu petunjuk keliru, lalu lihat apakah sisanya cocok. Mulai dari {l}.", "Ada satu petunjuk yang keliru. Periksa petunjuk tentang {l} dulu."],
  ["{c}. Gabungkan dengan petunjuk lain.", "Pakai semua cara detektifmu. Mulai dari {x}.", "Cari yang sudah pasti dulu. {x} bisa kamu temukan lebih dulu.", "Pakai petunjuk ini dulu: {c}."],
];

const usedHints: Record<AgeGroup, Set<string>> = { "5-6": new Set(), "7-8": new Set(), "9+": new Set() };
function hintFor(code: string, index: number, age: AgeGroup): string {
  const chapter = Math.floor(index / 25);
  const puzzle = decodeCase(code);
  const { steps, lie } = deduce(puzzle)!;
  const animal = (key: string) => puzzle.animals.find(({ id }) => id === key.replace("+hat", ""))!.label;
  const settled = animal(steps.find((step) => step.settled.length)!.settled[0]);
  const clue = steps.find((step) => step.clue)?.clue ?? puzzle.clues[0];
  const about = lie && ("animal" in lie && lie.animal ? animal(lie.animal)
    : "gift" in lie ? puzzle.gifts.find(({ id }) => id === lie.gift)!.label.toLowerCase()
      : "animals" in lie && lie.animals.length === 1 ? animal(lie.animals[0]) : "gifts" in lie ? puzzle.gifts.find(({ id }) => id === lie.gifts[0])!.label.toLowerCase() : settled);
  // With a wrong clue around, the first thing to find out is which one that is.
  const templates = lie ? HINTS[6] : HINTS[chapter];
  const options = [...templates.slice(index % templates.length), ...templates.slice(0, index % templates.length), ...HINTS[7].slice(1, 3).filter(() => !lie), "Baca semua petunjuk dulu. Lalu pakai yang ini: {o}."];
  for (const option of options) for (const other of [undefined, ...puzzle.clues]) {
    if (other && !option.includes("{o}")) continue;
    if (!other && option.includes("{o}")) continue;
    const hint = option.replace("{c}", clueText(puzzle, clue)).replace("{x}", settled).replace("{l}", about || settled).replace("{o}", other && other !== lie ? clueText(puzzle, other) : clueText(puzzle, clue));
    if (usedHints[age].has(hint)) continue;
    usedHints[age].add(hint);
    return hint;
  }
  throw new Error(`Level ${index + 1}: no hint left`);
}

const walk = (age: AgeGroup, middles?: readonly Case[][]) =>
  RECIPES.reduce<Case[][]>((chapters, _, chapter) => [...chapters, climb(chapter, age, chapters.at(-1), middles?.[chapter])], []);
const middles = walk("7-8");
const climbs: Record<AgeGroup, Case[]> = { "5-6": walk("5-6", middles).flat(), "7-8": middles.flat(), "9+": walk("9+", middles).flat() };
const wrongWay = TITLES.flatMap((_, index) => {
  const [young, middle, old] = AGES.map((age) => climbs[age][index].cost);
  return young < middle && middle < old ? [] : [`${index + 1}: ${young} ${middle} ${old}`];
});
if (wrongWay.length) throw new Error(`Ages out of order at ${wrongWay.join("; ")}`);

writeFileSync(new URL("../src/data/challenges/detective.ts", import.meta.url), `// Written by scripts/generate-detective-levels.ts. Do not edit by hand.
import { decodeCase, type DetectiveLevel } from "@/lib/detective-rules";

type Case = readonly [code: string, hint: string];

/** The codes are explained at \`decodeCase\`. */
const CASES: readonly (readonly [title: string, young: Case, middle: Case, old: Case])[] = [
${TITLES.map((title, index) => `${index % 25 ? "" : `  // Bab ${index / 25 + 1}\n`}  [${JSON.stringify(title)}, ${AGES.map((age) => {
  const { code } = climbs[age][index];
  return JSON.stringify([code, hintFor(code, index, age)]);
}).join(", ")}],`).join("\n")}
];

export const DETECTIVE_LEVELS: readonly DetectiveLevel[] = CASES.map(([title, young, middle, old], index) => ({
  id: index + 1,
  kind: "detective",
  title,
  hint: middle[1],
  ...decodeCase(middle[0]),
  ages: { "5-6": { code: young[0], hint: young[1] }, "9+": { code: old[0], hint: old[1] } },
}));
`);
console.log(`${TITLES.length} levels`);
