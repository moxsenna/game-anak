import { writeFileSync } from "node:fs";
import { lookupGameAsset } from "../src/components/game/assets/game-asset-registry";
import type { AgeGroup } from "../src/lib/age-group";
import type { PatternLevelConfig, PatternToken } from "../src/lib/game-types";
import { completeRow, findRule, findRules, isMirror, ruleEffort, writeSteps } from "../src/lib/pattern-rules";
import { tuning } from "../src/lib/tuning/pattern";
import { between, buildWorld, levelFile, pick, shuffle, type Puzzle, type Random, type Spot } from "./age-level-builder";

/**
 * Makes the 200 levels of Jembatan Pola for all three ages.
 * Run: node scripts/run-ts.mjs scripts/generate-pattern-levels.ts
 */

type Pattern = Puzzle<PatternLevelConfig>;

/** Pieces that belong together. A title names its family, so the picture fits the title at every age. */
const FAMILIES = {
  fruit: ["🍎", "🍌", "🍇", "🍊", "🍓", "🍉", "🍍", "🥭"],
  pets: ["🐶", "🐱", "🐰", "🐻", "🦊", "🐼"],
  zoo: ["🦁", "🐘", "🦒", "🦓", "🐼", "🐸"],
  sea: ["🐟", "🐙", "🦀", "🐳", "🐢", "🐚"],
  garden: ["🌸", "🌻", "🌷", "🌹", "🍀", "🍁"],
  bugs: ["🦋", "🐝", "🐞", "🐛"],
  sky: ["⭐", "🌙", "☀️", "☁️", "🌧️", "🌈"],
  balls: ["⚽", "🏀", "🎾", "⚾", "🏐"],
  cars: ["🚗", "🚌", "🚲", "🚂", "🚀", "🚕"],
  squares: ["🟥", "🟦", "🟨", "🟩", "🟪"],
  circles: ["🔴", "🔵", "🟢", "🟡", "🟣"],
  cakes: ["🍩", "🍪", "🧁", "🍰", "🥧"],
  music: ["🎵", "🎸", "🥁", "🔔"],
  shapes: ["🔺", "🔵", "🟩", "⭐"],
  party: ["🎈", "🎁", "🎂", "🎉", "👑"],
  toys: ["🧸", "🪁", "🚂", "🎾", "🎈"],
} as const satisfies Record<string, readonly string[]>;
type Family = keyof typeof FAMILIES;
type Titled = readonly [title: string, family?: Family];

const TITLES: readonly (readonly Titled[])[] = [
  // Bab 1: satu celah
  [["Jembatan Pertama", "shapes"], ["Buah Bergantian", "fruit"], ["Langit Malam", "sky"], ["Barisan Hewan", "pets"], ["Kotak Warna", "squares"],
    ["Taman Bunga", "garden"], ["Parade Mobil", "cars"], ["Toko Kue", "cakes"], ["Kolam Ikan", "sea"], ["Bola Berjajar", "balls"],
    ["Irama Lagu", "music"], ["Kebun Binatang", "zoo"], ["Pasar Buah", "fruit"], ["Serangga Terbang", "bugs"], ["Kancing Warna", "circles"],
    ["Pesta Kiko", "party"], ["Kotak Mainan", "toys"], ["Cuaca Berganti", "sky"], ["Laut Dangkal", "sea"], ["Ubin Istana", "squares"],
    ["Roti dan Kue", "cakes"], ["Sahabat Hutan", "pets"], ["Garasi Ajaib", "cars"], ["Rangkaian Bunga", "garden"], ["Juara Pola Gambar", "shapes"]],
  // Bab 2: celah di mana saja
  [["Celah di Depan", "circles"], ["Mundur ke Awal", "fruit"], ["Siapa di Depan?", "pets"], ["Kue yang Dimakan", "cakes"], ["Bintang Hilang", "sky"],
    ["Papan Lepas", "squares"], ["Celah di Tengah", "sea"], ["Bunga Tertiup Angin", "garden"], ["Bola Menggelinding", "balls"], ["Kado Terselip", "party"],
    ["Dua Papan Hilang", "shapes"], ["Dua Tamu Terlambat", "zoo"], ["Nada yang Lupa", "music"], ["Parkiran Kosong", "cars"], ["Kepik Bersembunyi", "bugs"],
    ["Boneka di Kolong", "toys"], ["Panen Bolong", "fruit"], ["Awan Menutupi", "sky"], ["Ombak Menghapus", "sea"], ["Mozaik Retak", "squares"],
    ["Santai di Taman", "garden"], ["Lampu Pesta", "circles"], ["Antrean Hewan", "pets"], ["Dapur Berantakan", "cakes"], ["Juara Tambal Jembatan", "shapes"]],
  // Bab 3: lompatan angka
  [["Angka Berbaris"], ["Lompat Katak"], ["Hitung Langkah"], ["Tangga Angka"], ["Lompat Lagi"],
    ["Hitung Mundur"], ["Batu Loncatan"], ["Turun Tangga"], ["Kanguru Kecil"], ["Rumah Bernomor"],
    ["Langkah Raksasa"], ["Kereta Angka"], ["Tanpa Petunjuk"], ["Jejak di Pasir"], ["Lompat Jauh"],
    ["Angka Tersembunyi"], ["Pagar Bernomor"], ["Roket Meluncur"], ["Lift Gedung"], ["Lompatan Rahasia"],
    ["Jalan Santai"], ["Papan Skor"], ["Kalender Ajaib"], ["Lompat Tinggi"], ["Juara Lompat Angka"]],
  // Bab 4: aturan bergantian
  [["Dua Langkah Bergantian"], ["Kaki Kiri Kaki Kanan"], ["Besar Kecil Besar"], ["Langkah Menari"], ["Irama Angka"],
    ["Maju Lalu Mundur"], ["Ombak Angka"], ["Naik Turun Tangga"], ["Zig-Zag"], ["Tarian Kepiting"],
    ["Dua Aturan"], ["Ketukan Drum"], ["Jalan Berliku"], ["Tebak Iramanya"], ["Tali Kepang"],
    ["Langkah Berubah"], ["Kode Rahasia"], ["Sandi Pelaut"], ["Mesin Angka"], ["Kunci Brankas"],
    ["Dansa Pelan"], ["Lagu Baru"], ["Mercusuar Berkedip"], ["Sandi Terakhir"], ["Juara Dua Aturan"]],
  // Bab 5: cermin
  [["Cermin Pertama", "shapes"], ["Bayangan di Air", "sea"], ["Sayap Kupu-Kupu", "bugs"], ["Kiri Sama Kanan", "circles"], ["Taman Kembar", "garden"],
    ["Danau Tenang", "sky"], ["Lipat Kertas", "squares"], ["Meja Makan", "fruit"], ["Topeng Pesta", "party"], ["Dua Sisi Kue", "cakes"],
    ["Lorong Cermin", "pets"], ["Pantulan Bulan", "sky"], ["Istana Kembar", "shapes"], ["Kereta Berhadapan", "cars"], ["Angka Bercermin"],
    ["Cermin Ajaib"], ["Kaca Berhitung"], ["Bayangan Angka"], ["Rumah Kaca"], ["Cermin Penambah"],
    ["Air yang Jernih", "sea"], ["Karpet Simetris", "squares"], ["Kaca Berembun"], ["Cermin Sihir"], ["Juara Cermin"]],
  // Bab 6: dua ciri
  [["Warna dan Bentuk"], ["Baju Berwarna"], ["Dua Hal Sekaligus"], ["Manik-Manik"], ["Kalung Pertama"],
    ["Permen Warna-Warni"], ["Bendera Kecil"], ["Lampu Taman"], ["Kancing Baju"], ["Gelang Kiko"],
    ["Stiker Dinding"], ["Layangan Hias"], ["Kaca Patri"], ["Tirai Manik"], ["Selimut Perca"],
    ["Bentuk Menipu"], ["Warna Menipu"], ["Mahkota Ratu"], ["Batik Kecil"], ["Lampion Festival"],
    ["Gantungan Kunci"], ["Hiasan Pintu"], ["Kembang Api"], ["Mosaik Raja"], ["Juara Dua Ciri"]],
  // Bab 7: keping yang salah
  [["Ada yang Aneh", "circles"], ["Tamu Tak Diundang", "pets"], ["Salah Pasang", "squares"], ["Buah Tertukar", "fruit"], ["Siapa yang Salah?", "sea"],
    ["Periksa Jembatan", "shapes"], ["Kue Salah Tempat", "cakes"], ["Mobil Nyasar", "cars"], ["Bunga Tersesat", "garden"], ["Nada Sumbang", "music"],
    ["Angka Nakal"], ["Papan Salah Nomor"], ["Detektif Jembatan"], ["Hitung Ulang"], ["Satu yang Keliru"],
    ["Penyamar Ulung"], ["Periksa Teliti"], ["Jejak Palsu"], ["Montir Jembatan"], ["Kode Rusak"],
    ["Paku Kendur"], ["Papan Longgar"], ["Inspektur Kiko"], ["Kasus Terakhir"], ["Juara Pemeriksa"]],
  // Bab 8: pilih jalur
  [["Dua Jembatan"], ["Pilih Jalurmu"], ["Baca Petunjuk Arah"], ["Kiri atau Kanan"], ["Persimpangan"],
    ["Peta Kiko"], ["Papan Penunjuk"], ["Jalur Hutan"], ["Jalur Sungai"], ["Jalan Pulang"],
    ["Tiga Jembatan"], ["Jalur Rahasia"], ["Hitung Sampai Ujung"], ["Jalan Buntu"], ["Tebak Ujungnya"],
    ["Kompas Berputar"], ["Pengembara"], ["Simpang Tiga"], ["Pemandu Jalan"], ["Surat Petunjuk"],
    ["Jalan Setapak"], ["Kabut Pagi"], ["Gerbang Terakhir"], ["Menuju Rumah Kiko"], ["Juara Jembatan Pola"]],
];

const GOALS = ["🏁", "🏝️", "🏆", "🧺", "🏡", "🎁", "🏰", "🎪", "🌳", "👑", "🧸", "🎈"];

const CURVE = {
  "5-6": [[1.9, 3.2], [2.3, 3.6], [2.4, 3.8], [2.8, 4.3], [2.9, 4.7], [3, 5], [3.8, 5.3], [3.9, 5.7]],
  "7-8": [[2.3, 3.9], [2.6, 5.2], [2.9, 5.6], [3.6, 6.4], [3.7, 6.9], [4.2, 7], [4.4, 7.7], [4.7, 8.4]],
  "9+": [[3.4, 5.2], [4.8, 7], [4.9, 7.3], [5.8, 7.9], [5.9, 8.1], [6, 8.3], [6.1, 9.3], [6.3, 10.6]],
} as const satisfies Record<AgeGroup, readonly (readonly [number, number])[]>;

/** Groups of pieces from easy to hard. */
const UNITS: Record<AgeGroup, readonly (readonly string[])[]> = {
  "5-6": [["AB"], ["AB", "AAB"], ["AAB", "ABB", "ABC"], ["ABC", "AAB", "AABB"], ["ABC", "AABB", "ABAC"]],
  "7-8": [["AB", "ABC"], ["AAB", "ABB", "ABC"], ["ABC", "AABB", "ABAC"], ["AABB", "ABAC", "AABC", "ABBC"], ["ABAC", "AABC", "ABBC", "ABCD"]],
  "9+": [["ABC", "AABB"], ["AABB", "ABAC", "ABBC"], ["AABC", "ABCB", "ABCD", "grow"], ["ABCD", "ABCC", "AAAB", "grow"], ["ABCD", "ABACC", "AABCC", "grow"]],
};

const repeat = (unit: readonly PatternToken[], length: number) => Array.from({ length }, (_, index) => unit[index % unit.length]);
const key = (row: readonly unknown[]) => JSON.stringify(row);

/** Every other way to fill the gaps must break the rule, or at least need a much stranger one. */
function hasOneAnswer(sequence: readonly (PatternToken | null)[], answers: readonly PatternToken[], choices: readonly PatternToken[], fits: (row: PatternToken[]) => number | undefined): boolean {
  let fillings: PatternToken[][] = [[]];
  for (let gap = 0; gap < answers.length; gap++) fillings = fillings.flatMap((filling) => choices.map((choice) => [...filling, choice]));
  const complete = (filling: readonly PatternToken[]) => completeRow({ sequence, answer: filling[0], answers: [...filling] });
  const right = fits(complete(answers));
  return right !== undefined && fillings.every((filling) => {
    if (key(filling) === key(answers)) return true;
    const other = fits(complete(filling));
    return other === undefined || other >= right + 1;
  });
}
/** The pieces that are still there must show that the group starts again, and must not look like a mirror instead. */
function isProven(row: readonly PatternToken[], sequence: readonly (PatternToken | null)[], choices: readonly PatternToken[]): boolean {
  const rule = findRule(row);
  const units = rule?.kind === "repeat" ? [rule.unit.length] : rule?.kind === "traits" ? [rule.colors.length, rule.shapes.length] : [];
  const seenTwice = (length: number) => sequence.filter((token, index) => index >= length && token !== null && sequence[index - length] !== null).length;
  if (units.some((length) => seenTwice(length) < Math.min(2, length - 1))) return false;
  const couldMirror = sequence.every((token, index) => {
    const partner = sequence[sequence.length - 1 - index];
    return token === null || (partner === null ? choices.includes(token) : partner === token);
  });
  return !couldMirror || isMirror(row);
}
const easiest = (row: PatternToken[]) => {
  const rule = findRule(row);
  return rule && ruleEffort(rule);
};

function make(random: Random, spot: Spot): Pattern | undefined {
  const { age, chapter, position, beat, progress } = spot;
  const young = age === "5-6";
  const old = age === "9+";
  const stage = Math.max(0, Math.min(4, Math.round(progress * 4 + random() * 1.6 - 0.8)));
  const family = TITLES[chapter][position][1];
  const goalIcon = GOALS[(position * 5 + chapter) % GOALS.length];
  const choiceCount = young ? (stage < 2 && chapter < 2 ? 2 : 3) : old ? 4 : stage < 2 ? 3 : between(random, 3, 4);

  function pictures(shapes = UNITS[age][stage]): PatternToken[] | undefined {
    const pieces = shuffle(random, FAMILIES[family ?? pick(random, Object.keys(FAMILIES) as Family[])]);
    const shape = pick(random, shapes);
    if (shape === "grow") {
      const [many, one] = pieces;
      const row: PatternToken[] = [];
      for (let group = pick(random, [1, 1, 2]); row.length < 8; group++) row.push(...Array<PatternToken>(group).fill(many), one);
      return row.slice(0, between(random, 7, 8));
    }
    const unit = Array.from(shape, (letter) => pieces["ABCD".indexOf(letter)]);
    if (unit.includes(undefined as never)) return undefined;
    const shortest = Math.max(4, unit.length + Math.max(2, Math.ceil(unit.length / 2)));
    return repeat(unit, between(random, shortest, Math.min(8, young ? unit.length * 2 + 1 : 8)));
  }

  function numbers(kind: "same" | "turns" | "clever"): number[] | undefined {
    const highest = young ? 20 : old ? 150 : 60;
    const length = young ? between(random, 4, 5) : between(random, 5, stage > 2 ? 7 : 6);
    const step = () => young ? pick(random, stage < 1 ? [1, 1, 2] : [1, 2, 3, 2]) : old ? between(random, 3 + stage, 8 + stage * 2) : between(random, stage < 2 ? 2 : 3, 4 + stage * 2);
    const sign = () => random() < (beat === 0 && chapter === 2 ? 0 : 0.35) ? -1 : 1;
    let row: number[] = [];
    const walk = (steps: readonly number[], size = length) => {
      const total = Array.from({ length: size - 1 }, (_, index) => steps[index % steps.length]);
      let low = 0;
      total.reduce((sum, part) => (low = Math.min(low, sum + part), sum + part), 0);
      row = [between(random, 1, young ? 4 : old ? 30 : 12) - low];
      for (const part of total) row.push(row.at(-1)! + part);
    };
    if (kind === "same") walk([step() * sign()]);
    else if (kind === "turns") {
      const [first, second] = [step(), step()];
      const down = random() < (beat === 0 ? 0.1 : 0.5);
      if (first === second && !down) return undefined;
      const steps = down ? shuffle(random, [first + second, -second]) : [first, second];
      if (old && random() < 0.35) steps.push(step());
      walk(steps, Math.max(steps.length * 2 + 1, length));
    } else {
      const which = pick(random, ["double", "widening", "interleaved", "add-previous"] as const);
      if (which === "double") {
        row = [between(random, 1, 5)];
        while (row.length < 6) row.push(row.at(-1)! * 2);
      } else if (which === "widening") {
        const change = between(random, 1, 3);
        row = [between(random, 1, 12)];
        for (let part = between(random, 1, 4); row.length < 6; part += change) row.push(row.at(-1)! + part);
      } else if (which === "interleaved") {
        const [a, b] = [between(random, 1, 5), between(random, 1, 10) * (random() < 0.5 ? -1 : 1)];
        const [start, other] = [between(random, 1, 9), between(random, 30, 60)];
        row = Array.from({ length: 7 }, (_, index) => index % 2 ? other + b * (index - 1) / 2 : start + a * index / 2);
      } else {
        row = [between(random, 1, 5), between(random, 2, 7)];
        while (row.length < 6) row.push(row.at(-1)! + row.at(-2)!);
      }
    }
    return row.every((value) => value > 0 && value <= highest) ? row : undefined;
  }

  function traits(): PatternToken[] | undefined {
    const colors = shuffle(random, ["🔴", "🔵", "🟢", "🟡"]);
    const shapes = shuffle(random, ["▲", "●", "■", "★"]);
    const cycles = (young ? [[["AB", "AB"], ["AB", "A"], ["A", "AB"]], [["AB", "AB"], ["AAB", "A"], ["A", "AAB"], ["ABC", "A"]], [["ABC", "A"], ["AB", "AB"], ["AAB", "AB"], ["AB", "AAB"]], [["AAB", "AB"], ["AB", "AAB"], ["AB", "AABB"], ["ABC", "AB"]], [["ABC", "AB"], ["ABC", "ABC"]]]
      : old ? [[["ABC", "AB"], ["AB", "ABC"]], [["ABC", "AABB"], ["AAB", "AB"], ["ABC", "AAB"], ["ABB", "ABC"]], [["AABB", "ABC"], ["ABC", "AAB"]], [["ABCD", "ABC"], ["AAB", "AABB"]], [["ABCD", "AAB"], ["ABAC", "ABC"], ["ABBC", "AAB"]]]
        : [[["AB", "AABB"], ["AB", "AB"]], [["AABB", "AB"], ["AB", "AABB"]], [["ABC", "AB"], ["AB", "ABC"]], [["ABC", "AABB"], ["AAB", "AB"]], [["AABB", "ABC"], ["ABC", "AAB"], ["ABCD", "AB"]]])[stage];
    const [color, shape] = pick(random, cycles);
    const at = (cycle: string, index: number) => "ABCD".indexOf(cycle[index % cycle.length]);
    const length = Math.min(8, Math.max(young ? 5 : 6, Math.max(color.length, shape.length) + 3) + (stage > 2 || random() < 0.4 ? 1 : 0));
    return Array.from({ length }, (_, index) => colors[at(color, index)] + shapes[at(shape, index)]);
  }

  /** Mistakes a child could really make with this row. */
  function mistakes(row: readonly PatternToken[], gaps: readonly number[]): PatternToken[] {
    const result: PatternToken[] = [];
    for (const gap of gaps) {
      const answer = row[gap];
      if (typeof answer === "number") {
        const [before, after] = [row[gap - 1] as number | undefined, row[gap + 1] as number | undefined];
        const steps = row.slice(1).map((value, index) => (value as number) - (row[index] as number));
        // One off, the step of the other rule, or the number that is already next to the gap.
        result.push(answer + 1, answer - 1, ...(before === undefined ? [] : steps.slice(0, 3).map((step) => before + step)),
          ...(before !== undefined && after !== undefined ? [Math.round((before + after) / 2)] : []), answer + 2, answer - 2);
      } else {
        const [color, shape] = Array.from(answer);
        if ("▲●■★".includes(shape ?? "?")) {
          result.push(...row.filter((token) => String(token).startsWith(color)), ...row.filter((token) => String(token).endsWith(shape)), ...row,
            ...["▲", "●", "■", "★"].map((other) => color + other), ...["🔴", "🔵", "🟢", "🟡"].map((other) => other + shape));
        } else {
          const relatives = (Object.values(FAMILIES) as readonly (readonly string[])[]).find((list) => row.every((token) => list.includes(String(token)))) ?? [];
          result.push(...shuffle(random, [...new Set(row)]), ...shuffle(random, relatives));
        }
      }
    }
    const numbers = gaps.map((gap) => row[gap]).filter((value) => typeof value === "number");
    return result.filter((value) => typeof value !== "number" || value > 0 && numbers.some((answer) => Math.abs(value - answer) <= Math.max(12, answer / 3)));
  }

  function choicesFor(row: readonly PatternToken[], gaps: readonly number[], count = choiceCount): PatternToken[] | undefined {
    const answers = [...new Set(gaps.map((gap) => row[gap]))];
    const wrong = [...new Set(mistakes(row, gaps))].filter((value) => !answers.includes(value));
    const near = typeof row[0] === "number" ? shuffle(random, wrong.slice(0, 6)) : wrong;
    const choices = [...answers, ...near].slice(0, Math.max(count, answers.length));
    if (choices.length < count) return undefined;
    return typeof row[0] === "number" ? (choices as number[]).sort((a, b) => a - b) : shuffle(random, choices);
  }

  /** Takes pieces out of a complete row. */
  function withGaps(row: readonly PatternToken[] | undefined, gaps: readonly number[], fits = easiest): Pattern | undefined {
    if (!row || gaps.some((gap) => gap < 0 || gap >= row.length)) return undefined;
    const sorted = [...gaps].sort((a, b) => a - b);
    const choices = choicesFor(row, sorted);
    if (!choices) return undefined;
    const sequence = row.map((token, index) => sorted.includes(index) ? null : token);
    const answers = sorted.map((gap) => row[gap]);
    if (!hasOneAnswer(sequence, answers, choices, fits)) return undefined;
    if (fits === easiest && typeof row[0] !== "number" && !isProven(row, sequence, choices)) return undefined;
    return { sequence, answer: answers[0], ...(answers.length > 1 ? { answers } : {}), choices, goalIcon };
  }
  const somewhere = (row: readonly unknown[], count: number, from = 0) => shuffle(random, row.map((_, index) => index).slice(from)).slice(0, count);

  if (chapter === 0) {
    const row = pictures();
    if (!row) return undefined;
    if (old && stage > 2 && random() < 0.5) return withGaps(row, somewhere(row, 2, Math.floor(row.length / 2)));
    return withGaps(row, [young && stage < 3 ? row.length - 1 : between(random, Math.ceil(row.length / 2), row.length - 1)]);
  }
  if (chapter === 1) {
    const row = pictures();
    if (!row) return undefined;
    if (stage < 2 && !old) return withGaps(row, [between(random, 0, Math.floor(row.length / 2))]);
    return withGaps(row, somewhere(row, young ? between(random, 1, 2) : old ? (stage < 2 ? 2 : between(random, 2, 3)) : 2));
  }
  if (chapter === 2 || chapter === 3) {
    const clever = old && (chapter === 2 ? beat > 2 && random() < 0.3 : stage > 0 && random() < 0.6);
    const row = numbers(clever ? "clever" : chapter === 2 ? "same" : "turns");
    if (!row) return undefined;
    const gaps = old && (stage > 1 || random() < 0.5) || !young && stage > 0 && random() < 0.4 ? somewhere(row, 2) : [young && stage < 2 ? row.length - 1 : between(random, stage < 2 ? 1 : 0, row.length - 1)];
    const level = withGaps(row, gaps);
    const rule = findRule(row);
    // The jump is written on the sign at first. Later the child has to find it.
    const isTold = young ? stage < (chapter === 2 ? 3 : 4) : !old && (beat === 0 || random() < 0.6 - progress);
    return level && { ...level, ...(isTold && rule?.kind === "steps" ? { stepClue: writeSteps(rule.steps) } : {}) };
  }

  if (chapter === 4) {
    const half = young ? between(random, 2, stage > 2 ? 3 : 2) : between(random, 3, stage > 1 ? 4 : 3);
    const middle = half < 4 && random() < 0.6 ? 1 : 0;
    const useNumbers = !family;
    const pieces = shuffle(random, FAMILIES[family ?? "fruit"]) as PatternToken[];
    const add = useNumbers && !young && (old || beat > 3 || beat === 3 && random() < 0.5) ? between(random, old ? 3 : 1, old ? 12 : 5) : useNumbers && young && beat > 3 && random() < 0.5 ? 1 : 0;
    const left = useNumbers ? Array.from({ length: half }, () => between(random, 1, young ? 9 : old ? 60 : 20))
      : Array.from({ length: half }, () => pick(random, pieces.slice(0, Math.min(pieces.length, half + (old ? 0 : 1)))));
    if (new Set(left).size < Math.min(half, old && half > 3 ? 3 : 2)) return undefined;
    const center = middle ? [useNumbers ? between(random, 1, young ? 9 : 40) : pieces.at(-1)!] : [];
    const row = [...left, ...center, ...left.map((token) => typeof token === "number" ? token + add : token).reverse()];
    const rightSide = row.map((_, index) => index).slice(half + middle);
    // Older children also work from right to left.
    const from = old && stage > 1 ? row.map((_, index) => index).filter((index) => index < half || index >= half + middle) : rightSide;
    const gaps = shuffle(random, from).slice(0, Math.min(half, young ? (stage < 3 ? 1 : between(random, 1, 2)) : old ? between(random, 2, stage > 2 ? 4 : 3) : stage < 2 ? 1 : 2));
    if (gaps.some((gap) => gaps.includes(row.length - 1 - gap))) return undefined;
    const level = withGaps(row, gaps, (filled) => isMirror(filled, add) ? 1 : undefined);
    return level && { mode: "mirror", ...level, ...(add ? { mirrorAdd: add } : {}) };
  }

  if (chapter === 5) {
    const row = traits();
    if (!row) return undefined;
    const gaps = young && stage < 3 ? [row.length - 1] : old && (stage > 1 || random() < 0.6) || !young && stage > 2 && random() < 0.6 ? somewhere(row, 2) : [between(random, Math.floor(row.length / 2), row.length - 1)];
    const level = withGaps(row, gaps);
    return level && { mode: "dual-trait", ...level };
  }

  if (chapter === 6) {
    const kind = family ? "pictures" : young ? pick(random, ["same", "pictures"] as const) : pick(random, old ? ["same", "turns", "clever", "traits"] as const : ["same", "turns", "traits", "pictures"] as const);
    const row = kind === "pictures" ? pictures(young ? (stage < 2 ? ["AB"] : ["AB", "ABC", "AAB"]) : old || stage > 2 ? ["AABB", "ABAC", "grow", "grow"] : ["AB", "ABC", "AAB", "ABB", "AABB"]) : kind === "traits" ? traits() : numbers(kind);
    if (!row) return undefined;
    const wrongIndex = between(random, 1, row.length - 1);
    const answer = row[wrongIndex];
    const around = mistakes(row, [wrongIndex]).filter((value) => value !== answer);
    // Small children look for a stranger. Later the wrong piece is one that also belongs elsewhere in the row.
    const strangers = around.filter((value) => !row.includes(value));
    const wrong = pick(random, young && stage < 3 && strangers.length ? strangers : around);
    const sequence = row.map((token, index) => index === wrongIndex ? wrong : token);
    const choices = choicesFor(row, [wrongIndex], Math.max(3, choiceCount));
    // A row that also reads as a mirror looks right to a careful child.
    if (!wrong || !choices || findRules(sequence).length || isMirror(sequence)) return undefined;
    // No other single repair may give a row that also follows a rule.
    const pieces = [...new Set([...row, ...choices, wrong])];
    const limit = easiest(row)! + 1;
    const isClear = row.every((_, index) => pieces.every((piece) => {
      if (index === wrongIndex && piece === answer) return true;
      const other = easiest(sequence.map((token, at) => at === index ? piece : token));
      return other === undefined || other >= limit;
    }));
    return isClear ? { mode: "fix-wrong", sequence, wrongIndex, answer, choices, goalIcon } : undefined;
  }

  return branches();

  function branches(): Pattern | undefined {
    const count = young ? (stage < 3 ? 2 : between(random, 2, 3)) : old ? 3 : stage < 2 ? 2 : between(random, 2, 3);
    const rows = Array.from({ length: count }, () => random() < (young ? 0.6 : 0.25) && beat !== 2 ? undefined : numbers(old ? pick(random, ["same", "turns", "clever"] as const) : young || stage < 2 ? "same" : pick(random, ["same", "turns"] as const)));
    const usePictures = rows.some((row) => !row);
    const paths = usePictures ? rows.map(() => {
      const pieces = shuffle(random, FAMILIES[pick(random, Object.keys(FAMILIES) as Family[])]) as PatternToken[];
      const shape = pick(random, UNITS[age][Math.max(1, stage)].filter((unit) => unit !== "grow"));
      const unit = Array.from(shape, (letter) => pieces["ABCD".indexOf(letter)]);
      return unit.includes(undefined as never) ? undefined : repeat(unit, Math.min(7, Math.max(unit.length + 2, 5)));
    }) : rows;
    if (paths.some((row) => !row)) return undefined;
    const full = paths as PatternToken[][];
    const length = Math.min(6, ...full.map((row) => row.length));
    const cut = full.map((row) => row.slice(0, length));
    const gap = young ? length - 1 : between(random, Math.max(1, length - 3), length - 1);
    const levels = cut.map((row) => ({ row, level: withGaps(row, [gap]) }));
    if (levels.some(({ level }) => !level) || new Set(cut.map(key)).size < count) return undefined;
    const target = Math.floor(random() * count);
    const clue = clueFor(cut, target, gap);
    if (!clue) return undefined;
    const chosen = levels[target].level!;
    const others = levels.filter((_, index) => index !== target).map(({ level }) => level!.answer);
    const mixed = [...new Set([chosen.answer, ...others, ...mistakes(cut[target], [gap])])].slice(0, young ? 3 : 4);
    const isNumber = typeof chosen.answer === "number";
    const choices = mixed.every((value) => typeof value === "number") ? (mixed as number[]).sort((a, b) => a - b) : shuffle(random, mixed);
    if (mixed.length < 3 || !hasOneAnswer(chosen.sequence, [chosen.answer], choices.filter((value) => (typeof value === "number") === isNumber), easiest)) return undefined;
    const list = levels.map(({ level }, index) => ({
      label: `Jalur ${"ABC"[index]}: ${level!.sequence.map((token) => token ?? "?").join(usePictures ? " " : ", ")}`,
      sequence: level!.sequence, answer: level!.answer,
    }));
    return { mode: "branch", branchClue: clue[0], branchBy: clue[1], branches: list, sequence: chosen.sequence, answer: chosen.answer, choices, goalIcon };
  }

  /** A sentence that is true for exactly one path. */
  function clueFor(rows: readonly PatternToken[][], target: number, gap: number): readonly [string, "look" | "rule" | "solve"] | undefined {
    const only = (test: (row: readonly PatternToken[]) => boolean) => rows.every((row, index) => test(row) === (index === target));
    const options: [string, "look" | "rule" | "solve"][] = [];
    const row = rows[target];
    if (rows.every((path) => path.every((token) => typeof token === "number"))) {
      const values = row as number[];
      const all = rows as number[][];
      const steps = (path: readonly PatternToken[]) => (path as number[]).slice(1).map((value, index) => value - (path as number[])[index]);
      const rule = findRule(row)!;
      if (rule.kind === "steps") {
        const text = writeSteps(rule.steps);
        if (only((path) => { const other = findRule(path); return other?.kind === "steps" && writeSteps(other.steps) === text; })) {
          options.push([rule.steps.length > 1 ? `Pilih jalur yang lompatannya ${text}, lalu berulang.` : `Pilih jalur yang setiap lompatannya ${text}.`, "rule"]);
        }
      }
      if (only((path) => steps(path).every((step) => step < 0))) options.push(["Pilih jalur yang angkanya terus mengecil.", "look"]);
      if (only((path) => steps(path).every((step) => step > 0))) options.push(["Pilih jalur yang angkanya terus membesar.", "look"]);
      if (only((path) => (path as number[]).every((value) => value % 2 === 0))) options.push(["Pilih jalur yang semua angkanya genap.", "look"]);
      if (only((path) => findRule(path)?.kind === "double")) options.push(["Pilih jalur yang angkanya selalu menjadi dua kali lipat.", "rule"]);
      if (only((path) => findRule(path)?.kind === "widening")) options.push(["Pilih jalur yang lompatannya makin lama makin besar.", "rule"]);
      if (only((path) => findRule(path)?.kind === "add-previous")) options.push(["Pilih jalur yang angkanya jumlah dari dua angka sebelumnya.", "rule"]);
      if (!young && beat > (old ? 0 : 1)) {
        // The clue is about the missing number, so every path has to be worked out first.
        const hidden = values[gap];
        const rest = all.filter((_, index) => index !== target).map((path) => path[gap]);
        const solve: string[] = [];
        if (rest.every((value) => value < hidden)) solve.push("Pilih jalur yang angka hilangnya paling besar.");
        if (rest.every((value) => value > hidden)) solve.push("Pilih jalur yang angka hilangnya paling kecil.");
        if (rest.every((value) => value % 2 !== hidden % 2)) solve.push(`Pilih jalur yang angka hilangnya ${hidden % 2 ? "ganjil" : "genap"}.`);
        if (solve.length && random() < 0.7) return [pick(random, solve), "solve"];
      }
    } else {
      const distinct = new Set(row).size;
      const [first] = row;
      const name = (token: PatternToken) => lookupGameAsset(token)!.label.toLowerCase();
      if (only((path) => path[0] === first)) options.push([`Pilih jalur yang dimulai dari ${name(first)}.`, "look"]);
      const special = [...new Set(row)].find((token) => only((path) => path.includes(token)));
      if (special) options.push([`Kiko mau lewat jalur yang ada ${name(special)}.`, "look"]);
      if (only((path) => new Set(path).size === distinct)) options.push([`Pilih jalur yang punya ${distinct} macam gambar.`, "rule"]);
      const group = findRule(row);
      if (group?.kind === "repeat" && only((path) => { const other = findRule(path); return other?.kind === "repeat" && other.unit.length === group.unit.length; })) {
        options.push([`Pilih jalur yang berulang setiap ${group.unit.length} keping.`, "rule"]);
      }
    }
    return options.length ? pick(random, options) : undefined;
  }
}

function hints(puzzle: Pattern, { age, chapter }: Spot): string[] {
  const { sequence, answers, answer, wrongIndex, stepClue, mirrorAdd, branches, branchBy } = puzzle;
  const row = completeRow(puzzle);
  const rule = findRule(row);
  const name = (token: PatternToken) => typeof token === "number" ? String(token) : lookupGameAsset(token)?.label.toLowerCase() ?? String(token);
  const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
  const gaps = sequence.flatMap((token, index) => token === null ? [index] : []);
  const young = age === "5-6";
  const read = (tokens: readonly (PatternToken | null)[]) => upper(tokens.map((token) => token === null ? "kosong" : name(token)).join(", "));
  const two = answers !== undefined && answers.length > 1 ? `Ada ${answers.length} celah. ` : "";

  if (chapter < 2) {
    const [gap] = gaps;
    const before = sequence.slice(Math.max(0, gap - 4), gap);
    const unit = rule?.kind === "repeat" ? rule.unit : [];
    return [
      ...(gap > 1 ? [`${two}${read(before)}, lalu apa?`] : [`${two}Baca dulu keping setelah celah: ${read(sequence.slice(gap + 1, gap + 4)).toLowerCase()}.`]),
      ...(unit.length ? [`${two}Satu kelompok berisi ${unit.length} keping, lalu berulang dari awal.`] : [`${two}Kelompok ${name(row[0])} makin lama makin panjang.`]),
      `${two}Mulai dari ${name(row[0])}. Sebutkan semuanya dengan suara keras.`,
      `${two}Ada ${new Set(row).size} macam keping. Siapa yang datang bergiliran?`,
      gap > 0 && gap < sequence.length - 1 ? `${two}Lihat keping di kiri dan kanan celah: ${name(row[gap - 1])} dan ${name(row[gap + 1])}.` : `${two}Cari bagian lain yang sama persis, lalu tiru.`,
    ];
  }
  if (chapter === 2 || chapter === 3) {
    const numbers = row as number[];
    const [gap] = gaps;
    const turns = chapter === 3;
    return [
      ...(stepClue ? [`Papan petunjuk menulis ${stepClue}. Ikuti lompatannya.`, `Mulai dari ${numbers[0]}, lalu lompat ${stepClue}${turns ? " bergantian" : ""}.`] : [
        `${two}Cari dua angka yang bersebelahan. Berapa selisihnya?`,
        `${two}Dari ${gap > 1 ? `${numbers[0]} ke ${numbers[1]}` : `${numbers.at(-2)} ke ${numbers.at(-1)}`}, lompatannya berapa?`,
      ]),
      gap > 0 ? `${two}Sebelum celah ada ${numbers[gap - 1]}. Kiko melompat berapa langkah?` : `${two}Hitung mundur dari angka ${numbers[1]}.`,
      numbers[1] < numbers[0] ? `${two}Angkanya mulai dengan turun. Hitung mundur pelan-pelan.` : `${two}Tulis lompatan di antara setiap dua angka, lalu lihat apakah berulang.`,
      ...(rule?.kind === "interleaved" ? ["Ada dua barisan yang bergiliran. Baca satu angka, lewati satu angka."] : []),
      ...(rule?.kind === "widening" ? ["Lompatannya tidak sama. Lihat bagaimana lompatannya bertambah."] : []),
      ...(rule?.kind === "double" ? ["Bandingkan setiap angka dengan dua kalinya angka sebelumnya."] : []),
      ...(rule?.kind === "add-previous" ? ["Coba jumlahkan dua angka yang bersebelahan. Lihat angka sesudahnya."] : []),
      ...(turns ? [`${two}Lompatannya tidak selalu sama. Bandingkan lompatan kesatu dan ketiga.`] : [`${two}Lompatannya selalu sama besar. Coba cek dengan angka ${numbers[2]}.`].filter(() => rule?.kind === "steps")),
    ];
  }
  if (chapter === 4) {
    const half = Math.floor(row.length / 2);
    return mirrorAdd ? [
      `Setiap angka di kanan lebih besar ${mirrorAdd} dari pasangannya di kiri.`,
      `Cermin ini menambah ${mirrorAdd}. Cari pasangannya dari ujung ke ujung.`,
      `Keping paling kiri berpasangan dengan yang paling kanan. Tambah ${mirrorAdd}.`,
      `Kalau yang kosong di kiri, kurangi ${mirrorAdd} dari pasangannya.`,
    ] : [
      "Bayangkan jembatannya dilipat di tengah. Keping mana yang bertemu?",
      `Ada ${half} keping di setiap sisi. Kanan adalah bayangan kiri.`,
      `Keping paling kiri ${sequence[0] === null ? "bertemu" : `adalah ${name(row[0])}. Pasangannya`} di ujung kanan.`,
      "Mulai dari tengah, lalu berjalan ke kedua ujung bersama-sama.",
      `${two}Cari pasangan setiap keping dengan menghitung dari ujung.`,
    ];
  }
  if (chapter === 5) {
    return [
      `${two}Baca warnanya saja dulu. Setelah itu baca bentuknya saja.`,
      `${two}Tutup bentuknya dengan bayanganmu. Warna apa yang berikutnya?`,
      `${two}Warna dan bentuk punya iramanya sendiri.`,
      `${two}Pilih keping yang cocok warnanya dan juga cocok bentuknya.`,
      `${two}Keping pertama ${colorShape(row[0])}. Kapan keping itu muncul lagi?`,
      rule?.kind === "traits" ? `${two}Warnanya berulang setiap ${rule.colors.length} keping.${young ? "" : " Bentuknya bagaimana?"}` : `${two}Baca pelan-pelan dari kiri.`,
    ];
  }
  if (chapter === 6) {
    const isNumber = typeof answer === "number";
    return isNumber ? [
      "Hitung lompatan di antara setiap dua angka. Lompatan mana yang aneh?",
      `Barisannya mulai dari ${row[wrongIndex === 0 ? 1 : 0]}. Satu angka merusak lompatannya.`,
      "Satu angka salah membuat dua lompatan jadi aneh. Cari angka di antaranya.",
      `Ada ${row.length} angka. Hanya satu yang keliru.`,
      "Coba lompat dari depan, lalu periksa lagi dari belakang.",
    ] : [
      "Baca dari kiri dengan suara keras. Berhenti kalau iramanya terasa salah.",
      `Ada ${row.length} keping. Hanya satu yang salah tempat.`,
      `Cari dulu kelompok yang berulang, lalu cocokkan satu per satu.`,
      rule?.kind === "repeat" ? `Satu kelompok berisi ${rule.unit.length} keping. Keping mana yang tidak ikut?` : "Periksa warnanya dulu, lalu periksa bentuknya.",
      "Setelah ketemu, pikirkan keping apa yang seharusnya di situ.",
    ];
  }
  const paths = branches!.length;
  return [
    ...(branchBy === "look" ? ["Baca petunjuknya, lalu lihat setiap jalur dari awal.", `Ada ${paths} jalur. Coret yang tidak cocok dengan petunjuk.`] : []),
    ...(branchBy === "rule" ? ["Cari aturan setiap jalur dulu. Baru cocokkan dengan petunjuk.", `Dari ${paths} jalur, hanya satu yang aturannya cocok.`] : []),
    ...(branchBy === "solve" ? ["Cari dulu angka yang hilang di setiap jalur, lalu bandingkan.", `Hitung angka hilang di ${paths} jalur itu. Setelah itu baru pilih.`] : []),
    "Setelah memilih jalur, lengkapi kepingnya seperti biasa.",
    "Baca petunjuknya dua kali. Kata mana yang penting?",
    "Kalau ragu, mulai dari jalur yang paling mudah diperiksa.",
  ];
}

const SHAPE_NAMES: Record<string, string> = { "▲": "segitiga", "●": "lingkaran", "■": "persegi", "★": "bintang" };
const COLOR_NAMES: Record<string, string> = { "🔴": "merah", "🔵": "biru", "🟢": "hijau", "🟡": "kuning" };
function colorShape(token: PatternToken) {
  const [color, shape] = Array.from(String(token));
  return `${SHAPE_NAMES[shape]} ${COLOR_NAMES[color]}`;
}

const levels = buildWorld<PatternLevelConfig>({
  seed: 77,
  titles: TITLES.map((list) => list.map(([title]) => title)),
  make,
  difficulty: tuning.difficulty,
  curve: CURVE,
  samples: () => 80,
  look: ({ mode, sequence, wrongIndex, branches, branchClue }) => mode === "branch" ? `${branches!.length} ${branchClue!.replace(/[−+]?\d+/g, "")}`
    // Only the arrangement counts, not which pictures it uses.
    : typeof completeRow({ sequence: sequence.filter((token) => token !== null), answer: 0 })[0] === "number" ? `${sequence.length} ${sequence.indexOf(null)} ${wrongIndex}`
      : `${sequence.map((token) => token === null ? "?" : sequence.indexOf(token))} ${wrongIndex}`,
  hints,
  fixed: {
    // Kiko explains these.
    1: {
      "5-6": { sequence: ["🔺", "🔵", "🔺", null], answer: "🔵", choices: ["⭐", "🔵"], goalIcon: "🏁" },
      "7-8": { sequence: ["🔺", "🔵", "🔺", null, "🔺"], answer: "🔵", choices: ["🔵", "🟩", "⭐"], goalIcon: "🏁" },
      "9+": { sequence: ["🔺", "🔺", "🔵", "🔺", "🔺", "🔵", "🔺", null], answer: "🔺", choices: ["🔵", "🔺", "🟩", "⭐"], goalIcon: "🏁" },
    },
  },
});
writeFileSync("src/data/levels/pattern.ts", levelFile("PATTERN_LEVELS", "PatternLevelConfig", "generate-pattern-levels.ts", levels));
console.log(`pattern: ${levels.length} levels`);
