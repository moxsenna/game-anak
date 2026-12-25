/**
 * Makes all 200 Gudang Bentuk levels and overwrites src/data/levels/sorting.ts: node scripts/run-ts.mjs scripts/generate-sorting-levels.ts
 * The same script always gives the same levels. Every level has three puzzles: ages 5–6, 7–8 and 9+.
 * After a change to levels 1–25, record their hints again with `npm run generate:narration`.
 *
 * `rulesFor` holds the ideas of the chapters. For every level many sets of cards are tried. A set only counts when
 * - every card has one right crate, all crates are used, and Ya and Tidak are both needed under every rule,
 * - after "Aturan berganti!" at least one card would get another answer under the old rule,
 * - for Tebak Aturan: every rule that a child could read from the examples gives the same answers for all cards.
 * Then the set whose measured difficulty (src/lib/tuning/sorting.ts) is closest to the climb of the chapter is taken.
 */
import { writeFileSync } from "node:fs";
import type { ShapeCard, SortingLevel, SortingRule } from "../src/data/logic-levels";
import type { AgeGroup } from "../src/lib/age-group";
import { readPuzzle, readRule, readTraits } from "../src/lib/sorting-codes";
import { crateFor, isAccepted, matchesRule, ruleAt, secondBins } from "../src/lib/sorting-rules";
import { tuning } from "../src/lib/tuning/sorting";

const TITLES = [
  ["Kotak Lingkaran", "Hari Merah", "Mencari Segitiga", "Kecil Saja", "Truk Biru", "Baju Bergaris", "Muatan Besar", "Mencari Bintang", "Titik-Titik", "Paket Kuning", "Banyak Rupa", "Mata Jeli", "Kiriman Pagi", "Jangan Terkecoh", "Gudang Sibuk", "Aturan Berganti!", "Ganti Pesanan", "Kabar dari Kantor", "Dua Pesanan", "Berubah Pikiran", "Bos Gudang Datang", "Bel Berbunyi", "Tiga Kabar", "Sibuk Sekali", "Penjaga Gudang Hebat"],
  ["Rak Warna", "Rak Bentuk", "Rak Ukuran", "Rak Corak", "Kotak Pelangi", "Kaleng Cat", "Bola dan Teman-Temannya", "Kecil, Sedang, Besar", "Kaus Kaki Belang", "Kiriman Campur", "Kotak Lainnya", "Tidak Punya Rumah", "Kartu Asing", "Sisa Gudang", "Siapa Tersisa?", "Kotak Berganti Nama", "Papan Baru", "Tukar Label", "Geser Rak", "Label Ajaib", "Pindah Gudang", "Hari Bongkar Muat", "Kotak Ramai", "Antrean Panjang", "Kepala Rak"],
  ["Dua Syarat", "Dua Sekaligus", "Harus Keduanya", "Hampir Cocok", "Kembar Tapi Beda", "Pasangan Ciri", "Pesanan Khusus", "Teliti Dulu", "Sedikit Berbeda", "Satu Ciri Kurang", "Pilih-Pilih", "Pesanan Pak Kelinci", "Penyamar", "Cocok Semuanya?", "Dua Kali Periksa", "Kotak Berlabel Panjang", "Paket Istimewa", "Rumah Dua Nama", "Alamat Lengkap", "Salah Alamat?", "Tiga Syarat", "Pesanan Paling Rumit", "Kaca Pembesar", "Tiga Kali Teliti", "Ahli Dua Syarat"],
  ["Salah Satu Boleh", "Ini atau Itu", "Satu Saja Cukup", "Banyak yang Boleh", "Pintu Lebar", "Pilihan Longgar", "Boleh Dua-Duanya", "Pintu Samping", "Mana Saja Boleh", "Tamu Pesta", "Undangan Baru", "Daftar Tamu", "Pintu Berganti", "Pesta Pindah", "Tamu Terlambat", "Dan Menjadi Atau", "Kata Kecil, Beda Besar", "Dan? Atau?", "Baca Pelan-Pelan", "Papan Berubah", "Tiga Pilihan", "Pesta Besar", "Undangan Terbuka", "Siapa yang Tidak?", "Penjaga Pintu Pesta"],
  ["Semua Kecuali Satu", "Satu Tidak Boleh", "Yang Ini Jangan", "Satu Dilarang", "Boleh, Asal Bukan", "Boleh, Kecuali", "Larangan Kecil", "Pengecualian", "Hampir Boleh", "Ada Tapinya", "Kembaran Dilarang", "Yang Persis Itu", "Jangan yang Itu", "Satu Kartu Nakal", "Lolos atau Tidak?", "Larangan Berganti", "Papan Larangan", "Papan Baru di Pintu", "Larangan Baru", "Penjaga Teliti", "Larangan Panjang", "Tapi Kalau Begini", "Jebakan Larangan", "Gerbang Terakhir", "Raja Kecuali"],
  ["Dua Tahap", "Dua Langkah", "Kotak dalam Kotak", "Pilah Lagi", "Jalur Ganda", "Tiga Lalu Dua", "Lorong Gudang", "Pilah Rapi", "Rak dan Laci", "Laci Kecil", "Tiga Kali Tiga", "Laci Bertingkat", "Lemari Besar", "Gudang Bertingkat", "Lantai Dua", "Jalan Bercabang", "Kalau Begini, Begitu", "Persimpangan Ban", "Cabang Kiri, Cabang Kanan", "Ikuti Papan", "Pohon Pilihan", "Ranting Pilihan", "Simpang Gudang", "Labirin Laci", "Pengatur Jalur"],
  ["Gudang Berantakan", "Salah Tempat", "Kartu Tersesat", "Bantu Beres-Beres", "Siapa Salah Kotak?", "Tiga Rak Kacau", "Habis Gempa Kecil", "Kucing Lewat", "Rak Tersenggol", "Tertukar!", "Periksa Semua", "Kembali ke Rumah", "Kotak Usil", "Angin Masuk Gudang", "Label Panjang Kacau", "Nyaris Benar", "Penyusup", "Mencari Penyusup", "Periksa Dua Kali", "Tikus Iseng", "Rak Kembar", "Beda Tipis", "Semua Kacau", "Lembur Kiko", "Gudang Kembali Rapi"],
  ["Tebak Aturan", "Rahasia Kotak", "Apa Persamaannya?", "Aturan Tersembunyi", "Detektif Gudang", "Contoh Bicara", "Petunjuk Kartu", "Kotak Misterius", "Cari Persamaan", "Banyak Pengecoh", "Dua Rahasia", "Aturan Kembar", "Sandi Gudang", "Teka-Teki Rak", "Harus Dua-Duanya", "Rahasia Longgar", "Ini atau Itu, ya?", "Dua Jalan Masuk", "Alasan yang Berbeda", "Sandi Ganda", "Ada yang Dilarang", "Rahasia Kecuali", "Mengapa Ditolak?", "Sandi Terakhir", "Detektif Hebat"],
];

function randomFrom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
type Random = () => number;
const pick = <T,>(items: readonly T[], random: Random) => items[Math.floor(random() * items.length)];
function shuffle<T>(items: readonly T[], random: Random): T[] {
  const list = [...items];
  for (let index = list.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [list[index], list[other]] = [list[other], list[index]];
  }
  return list;
}

/** Shape, colour, size and pattern, with the letters of lib/sorting-codes.ts. */
const LETTERS = { S: "lspb", C: "muhk", Z: "cdg", P: "ori" };
type Trait = keyof typeof LETTERS;
const TRAITS = Object.keys(LETTERS) as Trait[];
const traitOf = (letter: string) => TRAITS.find((trait) => LETTERS[trait].includes(letter))!;

interface Plan {
  /** The rule at the start and after every "Aturan berganti!". */
  rules: string[];
  /** Fewest and most cards. */
  count: [number, number];
  /** Fewest cards that lie in the wrong crate, for "Benahi gudang". */
  wrong: number;
  /** Traits on every card, also the ones that no rule asks for. */
  traits: Trait[];
  /** Cards that must come first. The guide of Level 1 talks about them. */
  lead?: string[];
}

const PAIRS: readonly (readonly [Trait, Trait])[] = [["S", "C"], ["Z", "S"], ["C", "Z"], ["P", "S"], ["C", "P"], ["S", "C"], ["P", "Z"]];

function planFor(id: number, age: AgeGroup): Plan {
  const chapter = Math.ceil(id / 25);
  const place = (id - 1) % 25;
  // The three ages get the same things to look for.
  const theme = randomFrom(id * 6151);
  const values = Object.fromEntries(TRAITS.map((trait) => [trait, shuffle([...LETTERS[trait]], theme)])) as Record<Trait, string[]>;
  if (id === 1) Object.assign(values, { S: ["l", "s", "p", "b"], C: ["m", "u", "h", "k"] });
  // The first titles name what is looked for.
  for (const letter of ({ 2: "m", 3: "s", 4: "c", 5: "u", 6: "r", 7: "g", 8: "b", 9: "i", 10: "k" } as Record<number, string>)[id] ?? "") {
    values[traitOf(letter)] = [letter, ...values[traitOf(letter)].filter((value) => value !== letter)];
  }
  const [young, old] = [age === "5-6", age === "9+"];
  const at = (trait: Trait, index: number) => values[trait][index % values[trait].length];
  const by = <T,>(...options: [young: T, middle: T, old: T]) => options[young ? 0 : old ? 2 : 1];
  const crates = (trait: Trait, count: number, first = 0) => Array.from({ length: count }, (_, index) => at(trait, first + index)).join(",");
  const [a, b] = PAIRS[place % (place < 3 ? 1 : PAIRS.length)];
  const [c, d] = PAIRS[(place + 2) % PAIRS.length];
  const [A, B, A2, B2] = [at(a, 0), at(b, 0), at(a, 1), at(b, 1)];
  const [C, D] = [at(c, 1), at(d, 2)];
  const third = TRAITS.find((trait) => trait !== a && trait !== b)!;
  const E = at(third, 0);
  const single: Trait[] = ["S", "C", "S", "Z", "C", "P", "Z", "S", "P", "C", "S", "Z", "C", "P", "S"];
  const one = single[place % single.length];
  // A new rule sometimes asks for another trait and sometimes for another value of the same trait.
  const other = place % 3 === 2 ? one : single[(place + 1) % single.length];
  const last = single[(place + 3) % single.length];
  const singles = [...new Set([`=${at(one, 0)}`, `=${at(other, 1)}`, `=${at(last, 2)}`, `=${at("S", 3)}`, `=${at("C", 3)}`])];
  const step = Math.floor(place / 5);
  const rules = ((): string[] => {
    switch (chapter) {
      case 1: return singles.slice(0, 1 + by([0, 0, 0, 1, 1], [0, 0, 0, 1, 2], [1, 1, 2, 2, 3])[step]);
      case 2: {
        const wall = (trait: Trait, first: number) => `#${!young && (step === 2 || (step > 2 && place % 2)) ? `${crates(trait, 2, first)},*` : crates(trait, young && step < 3 ? 2 : 3, first)}`;
        const axes: Trait[] = [(["C", "S", "Z", "P", "C"] as const)[place % 5], (["S", "Z", "C", "C", "P"] as const)[place % 5], (["Z", "P", "S", "S", "Z"] as const)[place % 5]];
        return axes.map((trait) => wall(trait, 0)).slice(0, 1 + by([0, 0, 0, 0, 1], [0, 0, 0, 1, 2], [1, 1, 1, 2, 2])[step]);
      }
      case 3: {
        const pair = `=${A}${B}`;
        const next = `=${C}${D}`;
        const triple = `=${A}${B}${E}`;
        const homes = `#${A}${B},${A2}${B2}`;
        return by(
          [[pair], [pair], [pair], [homes], [pair, next]],
          [[pair], [pair], [pair, next], [`${homes},*`], [triple, next]],
          [[pair, next], [triple], [triple, next], [`${homes},*`, `#${A}${B2},${A2}${B},*`], [triple, next, `=${A2}${B2}${E}`]],
        )[step];
      }
      case 4: {
        const [either, both] = [`|${A}${B}`, `=${A}${B}`];
        const triple = `|${A}${B}${E}`;
        return by(
          [[either], [either], [either], [either], [both, either]],
          [[either], [either], [either, `|${C}${D}`], [both, either], [triple, `|${C}${D}`]],
          [[both, either], [triple], [either, both, `|${C}${D}`], [triple, both], [triple, both, `|${A2}${B2}${E}`]],
        )[step];
      }
      case 5: return by(
        [[`!-${A}`], [`!-${A}`], [`!${A}-${B}`], [`!${A}-${B}`], [`!-${A}`, `!-${B}`]],
        [[`!-${A}`], [`!${A}-${B}`], [`!-${A}${B}`], [`!${A}-${B}`, `!${C}-${D}`], [`!${A}-${B}${E}`, `!-${A}${B}`]],
        [[`!-${A}`, `!${A}-${B}`], [`!-${A}${B}`, `!${A}-${B}`], [`!${A}-${B}${E}`], [`!${A}-${B}${E}`, `!${B}-${A}`], [`!${A}-${B}${E}`, `!-${A}${B}`, `!${B}-${A}${E}`]],
      )[step];
      case 6: {
        const both = (first: number, second: number) => `#${crates(a, first)}>${crates(b, second)}`;
        const branch = (...counts: number[]) => `#${crates(a, counts.length)}>${counts.map((count, index) => crates(index % 2 ? third : b, count, index > 1 ? 1 : 0)).join(";")}`;
        return by(
          [[both(2, 2)], [both(2, 2)], [both(3, 2)], [both(3, 2)], [branch(2, 2)]],
          [[both(2, 2)], [both(3, 2)], [both(3, 3)], [branch(2, 2)], [branch(2, 3, 2)]],
          [[both(3, 3)], [branch(3, 2)], [branch(2, 3, 2)], [branch(3, 3, 3)], [branch(3, 3, 3), `#${crates(b, 3)}>${crates(a, 3)}`]],
        )[step];
      }
      case 7: {
        const axis = (["C", "S", "Z", "P", "S"] as const)[place % 5];
        const homes = `${A}${B},${A2}${B2}`;
        return [`~${by(
          [crates(axis, 2), crates(axis, 2), crates(axis, 2), crates(axis, 3), crates(axis, 3)],
          [crates(axis, 2), crates(axis, 3), `${crates(axis, 2)},*`, `${homes},*`, `${homes},${A}${B2}`],
          [crates(axis, 3), `${crates(axis, 2)},*`, `${homes},*`, `${homes},${A}${B2}`, `${A}${B}${E},${A2}${B},*`],
        )[step]}`];
      }
      default: return by(
        [[`?=${at(one, 0)}`], [`?=${at(one, 0)}`], [`?=${at(one, 0)}`], [`?=${A}${B}`], [`?=${A}${B}`]],
        [[`?=${at(one, 0)}`], [`?=${at(one, 0)}`], [`?=${A}${B}`], [`?|${A}${B}`], [`?!${A}-${B}`]],
        [[`?=${A}${B}`], [`?|${A}${B}`], [`?!${A}-${B}`], [`?|${A}${B}`], [`?!${A}-${B}`]],
      )[step];
    }
  })();
  const needed = new Set<Trait>(["S", "C", ...[...rules.join("")].filter((letter) => /[a-z]/.test(letter)).map(traitOf)]);
  const spare = TRAITS.filter((trait) => !needed.has(trait));
  // Examples need something to differ in.
  const extra = by(chapter === 8 && step > 2 ? 1 : 0, step > (chapter === 7 ? 2 : 1) ? 1 : 0, step > 1 ? 2 : 1);
  const [low, high] = by<[number, number]>(
    [[3, 6], [3, 6], [4, 7], [4, 7], [4, 7], [3, 6], [5, 7], [3, 5]][chapter - 1] as [number, number],
    [[4, 9], [5, 9], [5, 9], [5, 9], [5, 9], [4, 8], [6, 10], [4, 8]][chapter - 1] as [number, number],
    [[6, 12], [6, 12], [7, 12], [7, 12], [7, 12], [5, 9], [8, 12], [6, 10]][chapter - 1] as [number, number],
  );
  return { rules, wrong: 1 + Math.ceil(step * by(.25, .5, .5)) + by(0, 0, 1), count: id === 1 ? by([3, 3], [4, 4], [6, 6]) : [low, high], traits: TRAITS.filter((trait) => needed.has(trait) || spare.slice(0, extra).includes(trait)), ...(id === 1 ? { lead: ["lu", "sm"] } : {}) };
}

/** A card that often has what the rule asks for, so that close calls come up. */
function drawCard(rule: string, traits: readonly Trait[], random: Random) {
  return traits.map((trait) => {
    const named = [...rule].filter((letter) => LETTERS[trait].includes(letter));
    return named.length && random() < .62 ? pick(named, random) : pick([...LETTERS[trait]], random);
  }).join("");
}

const card = (code: string) => readTraits(code) as ShapeCard;
/** The answer as one word, for every kind of rule. */
function answer(rule: SortingRule, item: ShapeCard): string | null {
  if (!rule.bins) return isAccepted(rule, item) ? "ya" : "tidak";
  const first = crateFor(rule.bins, item);
  const second = secondBins(rule, first);
  if (first < 0 || (second && crateFor(second, item) < 0)) return null;
  return second ? `${first}/${crateFor(second, item)}` : String(first);
}
const manyAlike = (answers: readonly unknown[], limit: number) => answers.some((value, index) => index >= limit && answers.slice(index - limit, index).every((before) => before === value));

/** Every rule that a child could think of: one trait, two together, one of two, and "ini kecuali itu". */
function guesses(traits: readonly Trait[], withWords: boolean): SortingRule[] {
  const all = traits.flatMap((trait) => [...LETTERS[trait]]);
  const pairs = all.flatMap((x) => all.filter((y) => traitOf(x) !== traitOf(y)).map((y) => [x, y]));
  const words = [...all.map((x) => `=${x}`), ...pairs.filter(([x, y]) => x < y).flatMap(([x, y]) => withWords ? [`=${x}${y}`, `|${x}${y}`] : [`=${x}${y}`]),
    ...(withWords ? [...all.map((x) => `!-${x}`), ...pairs.map(([x, y]) => `!${x}-${y}`)] : [])];
  return words.map(readRule);
}

/** Examples that leave no doubt about any of the cards on the belt. */
function drawExamples(rule: string, cards: readonly string[], traits: readonly Trait[], random: Random): string[] | null {
  const secret = readRule(rule);
  const wide = Boolean(secret.either || secret.excludeRule);
  const all = guesses(traits, wide);
  for (let tries = 0; tries < 12; tries++) {
    let open = all;
    const chosen: string[] = [];
    for (let draws = 0; draws < 40 && chosen.length < 8; draws++) {
      const code = drawCard(rule, traits, random);
      const accepted = isAccepted(secret, card(code));
      if (chosen.some((word) => word.slice(0, -1) === code) || cards.includes(code)) continue;
      if (chosen.filter((word) => word.endsWith(accepted ? "+" : "-")).length === 4) continue;
      const left = open.filter((guess) => isAccepted(guess, card(code)) === accepted);
      if (left.length === open.length && chosen.length > 1) continue;
      open = left;
      chosen.push(code + (accepted ? "+" : "-"));
      const clear = cards.every((item) => open.every((guess) => isAccepted(guess, card(item)) === isAccepted(secret, card(item))));
      if (clear && chosen.filter((word) => word.endsWith("+")).length > 1 && chosen.some((word) => word.endsWith("-"))) return chosen;
    }
  }
  return null;
}

function draw({ rules, count, wrong: least, traits, lead = [] }: Plan, random: Random): string | null {
  const amount = count[0] + Math.floor(random() * (count[1] - count[0] + 1));
  const kind = rules[0][0];
  const starts = rules.map((_, index) => index && Math.max(lead.length + 1, Math.round(amount * index / rules.length)));
  const read = rules.map(readRule);
  const cards: string[] = [];
  const answers: string[] = [];
  const parts: string[] = [];
  for (const [turn, rule] of rules.entries()) {
    if (turn) parts.push(`/${rule}`);
    const here: string[] = [];
    const end = starts[turn + 1] ?? amount;
    for (let tries = 0; cards.length < end; tries++) {
      if (tries > 80) return null;
      const code = lead[cards.length] ?? drawCard(rule, traits, random);
      const right = answer(read[turn], card(code));
      if (right === null || (cards.includes(code) && tries < 40) || cards.at(-1) === code) continue;
      cards.push(code);
      here.push(right);
      parts.push(code);
    }
    const kinds = new Set(here);
    if (kinds.size < 2) return null;
    // All crates of a rule are used, except when there are more ways than cards.
    const crates = read[turn].bins;
    if (crates && here.length >= crates.length && new Set(here.map((value) => value.split("/")[0])).size < crates.length) return null;
    if (turn && !cards.slice(starts[turn], end).some((code) => answer(read[turn - 1], card(code)) !== answer(read[turn], card(code)))) return null;
    answers.push(...here);
  }
  if (manyAlike(answers, 3)) return null;
  if (kind === "~") {
    const bins = read[0].bins!;
    const homes = answers.map(Number);
    const wrong = shuffle(cards.map((_, index) => index), random).slice(0, least + Math.floor(random() * 3));
    const places = homes.map((home, index) => wrong.includes(index) ? (home + 1 + Math.floor(random() * (bins.length - 1))) % bins.length : home);
    // The crates are nearly equally full, so that nothing has to scroll.
    if (bins.some((_, bin) => places.filter((place) => place === bin).length > 5 || homes.filter((home) => home === bin).length > 5)) return null;
    return [rules[0], ...cards.map((code, index) => code + places[index])].join(" ");
  }
  if (kind === "?") {
    const examples = drawExamples(rules[0], cards, traits, random);
    return examples && [rules[0], ...parts, ...examples].join(" ");
  }
  return [rules[0], ...parts].join(" ");
}

const HINTS: Record<string, readonly string[]> = {
  "=1": [
    "Cari satu ciri yang ditanyakan. Ciri lainnya abaikan saja.",
    "Baca pertanyaannya, lalu lihat kartunya sekali lagi.",
    "Ucapkan nama kartunya pelan-pelan. Ada kata yang dicari?",
    "Warna, bentuk, ukuran, atau corak? Ingat apa yang ditanyakan.",
    "Tidak perlu buru-buru. Lihat dulu, baru pilih.",
    "Kartunya boleh berbeda warna atau bentuk. Lihat ciri yang ditanyakan saja.",
    "Kalau ragu, baca nama di bawah kartu.",
    "Papan di atas selalu memberi tahu apa yang dicari. Lihat papannya setiap kali.",
  ],
  "#": ["Lihat nama setiap kotak dulu, baru lihat kartunya.", "Cari satu ciri kartu yang sama dengan nama kotaknya.", "Apa yang membedakan kotak-kotak itu? Cukup lihat ciri itu.", "Baca nama kartu, lalu cari kata yang sama di kotak.", "Lihat juga kartu berikutnya di ban, supaya kamu siap.", "Tunjuk satu per satu kotaknya. Mana yang pas?"],
  "#*": ["Coba kotak yang bernama dulu. Kalau tidak ada yang pas, pilih Lainnya.", "Kotak Lainnya untuk kartu yang tidak punya rumah.", "Periksa semua nama kotak sebelum memilih Lainnya."],
  "=2": ["Periksa ciri pertama. Kalau cocok, baru periksa ciri kedua.", "Satu ciri cocok belum cukup. Semuanya harus cocok.", "Awas, ada kartu yang hampir cocok!", "Sebutkan dua ciri yang dicari sambil melihat kartunya.", "Kalau satu ciri saja beda, jawab Tidak."],
  "#2": ["Kotaknya punya dua ciri. Keduanya harus sama dengan kartunya.", "Cocokkan bentuk, lalu cocokkan ciri satunya.", "Baca nama kotak sampai selesai, baru pilih."],
  "|": ["Kata \"atau\" artinya satu ciri saja sudah cukup.", "Cocok salah satu? Jawab Ya.", "Jawab Tidak hanya kalau tidak ada ciri yang cocok.", "Kalau kedua cirinya cocok, itu juga boleh.", "Cari ciri pertama. Tidak ada? Cari ciri berikutnya."],
  "&|": ["\"Dan\" minta semuanya cocok. \"Atau\" cukup salah satu.", "Baca kata kecil di papan. \"Dan\" atau \"atau\"?", "Kalau papannya berubah, baca lagi dari awal."],
  "!": ["Cari dulu yang dilarang. Selain itu, periksa apakah boleh masuk.", "Baca kata sesudah \"kecuali\". Itu yang tidak boleh.", "Kartunya cocok? Periksa sekali lagi, jangan-jangan dilarang.", "Ada dua pertanyaan. Boleh masuk? Lalu, dilarang atau tidak?", "Ingat larangannya, lalu lihat kartu satu per satu."],
  ">": ["Kerjakan satu tahap dulu, baru pikirkan tahap berikutnya.", "Setelah memilih kotak pertama, lihat kartunya sekali lagi.", "Satu kartu, dua pilihan. Pelan-pelan saja.", "Baca papan lagi setelah pilihan pertama."],
  ">;": ["Pilihan kedua bergantung pada kotak pertama.", "Setiap kotak punya jalan sendiri. Lihat nama kotak yang baru muncul.", "Pilih dulu, lalu lihat ke mana jalannya bercabang."],
  "~": ["Periksa satu kotak sampai selesai, baru pindah ke kotak lain.", "Baca nama kotak, lalu cari kartu yang berbeda sendiri.", "Tunjuk kartunya satu per satu. Cocok dengan nama kotak?", "Kartu yang salah punya rumah di kotak lain. Cari namanya.", "Mulai dari kotak paling kiri."],
  "?": ["Bandingkan kartu yang boleh masuk. Apa yang sama?", "Lihat kartu yang ditolak. Apa yang tidak dimilikinya?", "Tebak aturannya dulu, lalu coba tebakanmu pada semua contoh.", "Kalau tebakanmu salah untuk satu contoh, cari aturan lain."],
  "?2": ["Mungkin ada dua ciri yang harus cocok bersama.", "Cari ciri yang selalu ada pada kartu yang boleh masuk."],
  "?|": ["Kartu yang boleh masuk belum tentu sama semua. Mungkin alasannya berbeda.", "Mungkin ada dua cara untuk boleh masuk."],
  "?!": ["Cari kartu yang mirip tapi ditolak. Apa bedanya?", "Mungkin ada satu ciri yang dilarang."],
  "/": ["Kalau papannya berubah, baca lagi. Aturannya berganti!", "Aturan lama sudah tidak berlaku setelah papannya berubah.", "Lupakan aturan tadi. Sekarang ikuti papan yang baru."],
};

/** The kind of advice that fits a puzzle. */
function hintKinds(code: string): string[] {
  const [rule] = code.split(" ");
  const switches = code.includes("/") ? ["/"] : [];
  if (rule[0] === "?") return ["?", ...(rule[1] === "|" ? ["?|"] : rule[1] === "!" ? ["?!"] : rule.length > 3 ? ["?2"] : [])];
  if (rule[0] === "~") return ["~"];
  if (rule.includes(">")) return [rule.includes(";") ? ">;" : ">", ...switches];
  if (rule[0] === "#") return [rule.includes("*") ? "#*" : /[a-z]{2}/.test(rule) ? "#2" : "#", ...switches];
  if (code.includes(" /|") && rule[0] === "=" || code.includes(" /=") && rule[0] === "|") return ["&|"];
  if (rule[0] === "|") return ["|", ...switches];
  if (rule[0] === "!") return ["!", ...switches];
  return [rule.length > 2 ? "=2" : "=1", ...switches];
}

function hintFor(id: number, code: string, recent: readonly string[]) {
  // Bab 1 is recorded once, so its hints are true for every age. Only the middle of the last levels has a bell.
  const kinds = id <= 15 ? ["=1"] : hintKinds(code);
  const kind = kinds[id % 2 && kinds.length > 1 ? 1 : 0];
  const lines = HINTS[kind];
  const fresh = lines.filter((line) => !recent.slice(-lines.length + 1).includes(line));
  return fresh[id % fresh.length];
}

const AGES: readonly AgeGroup[] = ["7-8", "5-6", "9+"];
const SETS = 300;
/** From the easiest to the hardest level of each chapter, in points of `tuning.difficulty`. */
const CLIMB: Record<AgeGroup, readonly (readonly [number, number])[]> = {
  "5-6": [[3.9, 10], [5.2, 12.5], [8, 14], [9.6, 15], [10.5, 16], [12, 17.5], [13.8, 18.7], [14.8, 20.5]],
  "7-8": [[5.2, 17.5], [9, 22], [10, 24], [12, 26], [13.4, 27.5], [14.4, 29], [15.4, 32], [16.6, 36]],
  "9+": [[10.5, 25], [14.7, 29], [18, 33], [19.5, 36], [21, 38], [22, 40], [23.5, 43], [25, 46]],
};
const measure = (code: string) => tuning.difficulty({ id: 0, title: "", hint: "", ...readPuzzle(code) } as SortingLevel);

interface Puzzle {
  code: string;
  points: number;
}

/** One puzzle per level, never easier than the one before it and as close as possible to an even climb. */
function climb(choices: readonly (readonly Puzzle[])[], [low, high]: readonly [number, number]): Puzzle[] | null {
  type Way = { puzzle: Puzzle; cost: number; before?: Way };
  let ways: Way[] = [];
  for (const [place, puzzles] of choices.entries()) {
    const goal = low + (high - low) * place / 24;
    const sorted = puzzles.toSorted((x, y) => x.points - y.points);
    const next: Way[] = [];
    let best: Way | undefined;
    let reached = 0;
    for (const puzzle of sorted) {
      for (; reached < ways.length && ways[reached].puzzle.points <= puzzle.points; reached++) if (!best || ways[reached].cost < best.cost) best = ways[reached];
      if (place && !best) continue;
      next.push({ puzzle, cost: (best?.cost ?? 0) + (puzzle.points - goal) ** 2 * (place % 24 ? 1 : 50), before: best });
    }
    ways = next;
  }
  let way = ways.toSorted((x, y) => x.cost - y.cost)[0] as Way | undefined;
  if (!way) return null;
  const chosen: Puzzle[] = [];
  for (; way; way = way.before) chosen.unshift(way.puzzle);
  return chosen;
}

const made = {} as Record<AgeGroup, Puzzle[]>;
for (const age of AGES) {
  made[age] = [];
  for (let chapter = 1; chapter <= 8; chapter++) {
    const used = new Set<string>();
    const choices = Array.from({ length: 25 }, (_, place) => {
      const id = chapter * 25 - 24 + place;
      const plan = planFor(id, age);
      const random = randomFrom(id * 7919 + AGES.indexOf(age) * 104_729);
      // Always between the versions for the younger and the older children.
      const middle = made["7-8"][id - 1]?.points;
      const sets: Puzzle[] = [];
      for (let tries = 0; tries < SETS * 40 && sets.length < SETS; tries++) {
        const code = draw(plan, random);
        if (!code || used.has(code)) continue;
        used.add(code);
        const points = measure(code);
        if (age === "7-8" || (age === "5-6" ? points < middle : points > middle)) sets.push({ code, points });
      }
      if (!sets.length) throw new Error(`Tidak ada kartu untuk Level ${id}, umur ${age}, tengah ${middle}: ${JSON.stringify(plan)}`);
      return sets;
    });
    const chosen = climb(choices, CLIMB[age][chapter - 1]);
    if (!chosen) throw new Error(`Bab ${chapter} umur ${age} tidak bisa naik terus: ${choices.map((sets) => `${Math.min(...sets.map(({ points }) => points))}–${Math.max(...sets.map(({ points }) => points))}`).join(", ")}`);
    made[age].push(...chosen);
    if (process.env.SHOW) chosen.forEach(({ code, points }, place) => { if (place % 3 === 0) console.log(age, chapter * 25 - 24 + place, points, code); });
  }
}

// The rules of the game have to agree with the answers used here.
for (const age of AGES) made[age].forEach(({ code }, index) => {
  const level = { id: index + 1, title: "", hint: "", ...readPuzzle(code) } as SortingLevel;
  level.cards.forEach((item, position) => {
    const rule = ruleAt(level, position);
    if (rule.bins && rule.bins.filter((bin) => Object.keys(bin.rule).length && matchesRule(item, bin.rule)).length > 1) throw new Error(`Level ${index + 1}, ${age}: dua kotak cocok`);
  });
});

const recent: Record<AgeGroup, string[]> = { "5-6": [], "7-8": [], "9+": [] };
const lines = made["7-8"].map(({ code }, index) => {
  const id = index + 1;
  const hint = (age: AgeGroup) => {
    const text = hintFor(id, made[age][index].code, recent[age]);
    recent[age].push(text);
    return text;
  };
  const middle = hint("7-8");
  const version = (age: AgeGroup) => {
    const text = id <= 25 ? middle : hint(age);
    return [made[age][index].code, ...(text === middle ? [] : [text])];
  };
  return `  ${JSON.stringify([TITLES[Math.floor(index / 25)][index % 25], middle, code, version("5-6"), version("9+")])},`;
});
writeFileSync("src/data/levels/sorting.ts", `import type { SortingLevel } from "@/data/logic-levels";
import { readPuzzle } from "@/lib/sorting-codes";

type Version = readonly [code: string, hint?: string];

/**
 * Made by scripts/generate-sorting-levels.ts. The codes are explained in lib/sorting-codes.ts.
 * One line per level: title, hint, puzzle for 7–8, for 5–6 and for 9+ (with their own hint when it differs).
 */
const PACKED: readonly (readonly [title: string, hint: string, middle: string, young: Version, old: Version])[] = [
${lines.join("\n")}
];

export const SORTING_LEVELS: SortingLevel[] = PACKED.map(([title, hint, code, young, old], index) => ({
  id: index + 1,
  title,
  hint,
  ...readPuzzle(code),
  ages: { "5-6": young, "9+": old },
}));
`);
console.log(`${lines.length} level ditulis.`);
