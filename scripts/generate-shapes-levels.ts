/**
 * Makes the 200 levels of Bengkel Bentuk and overwrites src/data/challenges/shapes-molds.ts:
 *   node scripts/run-ts.mjs scripts/generate-shapes-levels.ts
 * The same script always gives the same levels. Ages 5–6, 7–8 and 9+ each get a mould of their own size.
 * After a change to levels 1–25, record the voice again with `npm run generate:narration`.
 */
import { writeFileSync } from "node:fs";
import { readMold } from "../src/data/challenges/shapes";
import { cellKey, rotatedPiece, type Cell, type ShapesLevel } from "../src/lib/challenge-rules";
import { bestShapeSolution, findShapeSolutions, shapesDifficulty } from "../src/lib/shapes-rules";
import { between, pick, randomFrom, risingLevels, shuffle, type Candidate, type Random, type Scores } from "./level-chain";

interface Rules { flip?: boolean; marks?: boolean; two?: boolean; limit?: boolean; top?: boolean; spare?: boolean; glue?: boolean }
interface Mold extends Candidate { mold: string; rules: Rules }

const AGES = [0, 1, 2] as const;
type Age = (typeof AGES)[number];
const asLevel = (mold: string): ShapesLevel => ({ kind: "shapes", id: 1, title: "", hint: "", ...readMold(mold) });
const draw = (cells: readonly Cell[], width = 1 + Math.max(...cells.map(({ x }) => x)), height = 1 + Math.max(...cells.map(({ y }) => y))) => {
  const symbols = new Map(cells.map((cell) => [cellKey(cell), cell.mark ?? "#"]));
  return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => symbols.get(cellKey({ x, y })) ?? ".").join("")).join("/");
};
const around = ({ x, y }: Cell): Cell[] => [{ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 }];

/** A figure that is the same on the left and on the right, because those look like a creature. */
function figure(size: number, width: number, height: number, random: Random): Cell[] {
  const start = { x: Math.floor((width - 1) / 2), y: between(0, height - 1, random) };
  const cells = new Map<string, Cell>();
  const add = (cell: Cell) => [cell, { x: width - 1 - cell.x, y: cell.y }].forEach((item) => cells.set(cellKey(item), item));
  add(start);
  while (cells.size < size) {
    const edge = [...cells.values()].flatMap(around).filter((cell) => cell.x >= 0 && cell.y >= 0 && cell.x < width && cell.y < height && !cells.has(cellKey(cell)));
    if (!edge.length) break;
    // Squares with more neighbours first: a sturdy figure instead of a spider.
    const some = [pick(edge, random), pick(edge, random)];
    const touching = (cell: Cell) => around(cell).filter((other) => cells.has(cellKey(other))).length;
    add(touching(some[0]) >= touching(some[1]) ? some[0] : some[1]);
  }
  const [left, top] = [Math.min(...[...cells.values()].map(({ x }) => x)), Math.min(...[...cells.values()].map(({ y }) => y))];
  return [...cells.values()].map(({ x, y }) => ({ x: x - left, y: y - top })).sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Cuts a figure into `count` connected pieces of 2 to 5 squares. */
function cutOnce(cells: readonly Cell[], count: number, random: Random): Cell[][] | null {
  const free = new Map(cells.map((cell) => [cellKey(cell), cell]));
  const pieces: Cell[][] = [];
  while (free.size) {
    const open = (cell: Cell) => around(cell).flatMap((other) => free.get(cellKey(other)) ?? []);
    // The loneliest square first, so no single squares are left behind.
    const start = [...free.values()].sort((a, b) => open(a).length - open(b).length)[0];
    const piece = [start];
    free.delete(cellKey(start));
    const size = Math.min(5, Math.max(2, Math.round(free.size / Math.max(1, count - pieces.length)) + between(-1, 1, random)));
    while (piece.length < size) {
      const next = piece.flatMap(open);
      if (!next.length) break;
      const cell = pick(next, random);
      piece.push(cell);
      free.delete(cellKey(cell));
    }
    if (piece.length < 2) return null;
    pieces.push(piece.sort((a, b) => a.y - b.y || a.x - b.x));
  }
  return pieces.length === count ? pieces : null;
}

function cut(cells: readonly Cell[], count: number, random: Random) {
  for (let tries = 0; tries < 12; tries++) {
    const pieces = cutOnce(cells, count, random);
    if (pieces) return pieces;
  }
  return null;
}

function makeMold(rules: Rules, count: number, age: Age, random: Random): Mold | null {
  let cells: Cell[];
  let column = 0;
  let pieces: Cell[][] | null;
  if (rules.two) {
    const height = between(2, 4, random);
    const first = Math.max(1, Math.floor(count / 2));
    const left = figure(first * 3 + between(0, 2, random), 3, height + 1, random);
    const right = figure((count - first) * 3 + between(0, 2, random), 3, height + 1, random);
    column = 2 + Math.max(...left.map(({ x }) => x));
    const moved = right.map(({ x, y }) => ({ x: x + column, y }));
    const [one, two] = [cut(left, first, random), cut(moved, count - first, random)];
    pieces = one && two && [...one, ...two];
    cells = [...left, ...moved];
  } else {
    const size = Math.min(30, Math.round(count * (2.7 + random() * 1.5)));
    const width = size < 8 ? 3 : size < 15 ? pick([3, 4, 5], random) : pick([4, 5, 6], random);
    cells = figure(size, width, Math.min(6, Math.ceil(size / width) + between(0, 2, random)), random);
    pieces = cut(cells, count, random);
  }
  if (!pieces || cells.length > 30) return null;
  pieces = shuffle(pieces, random);
  const marks = new Map<string, string>();
  if (rules.marks) for (const piece of pieces) {
    // Some pieces stay plain. A mark that every piece has would help no one.
    if (random() < .75) marks.set(cellKey(pick(piece, random)), pick(["1", "2", "3"], random));
  }
  const marked = (list: readonly Cell[]) => list.map((cell) => ({ ...cell, mark: marks.get(cellKey(cell)) }));
  const glue = rules.glue || (age === 0 && count > 3 && random() < .6) ? 1 : 0;
  const lying = pieces.map((piece, index) => {
    const keep = index < glue || random() < [.65, .3, .1][age];
    return draw(rotatedPiece(draw(marked(piece)).split("/"), keep ? 0 : between(1, 3, random), Boolean(rules.flip) && index >= glue && random() < .5));
  });
  const spares = rules.spare ? [1, pick([1, 2], random), pick([2, 3], random)][age] : 0;
  for (let index = 0; index < spares; index++) {
    lying.push(draw(rotatedPiece(draw(figure(between(1, 2, random) * 2, 2, 3, random)).split("/"), between(0, 3, random))));
  }
  if (lying.length > 8) return null;
  // A glued piece is always the first one, so the tray shows the others in a mixed order.
  const tray = [...lying.slice(0, glue), ...shuffle(lying.slice(glue), random)];
  const flags = [rules.flip ? "f" : "", rules.top ? "v" : "", column ? `|${column}` : "", glue ? `@0:${pieces[0][0].x}:${pieces[0][0].y}` : ""].filter(Boolean);
  let mold = [draw(marked(cells)), tray.join(","), ...flags].join(" ");
  let level = asLevel(mold);
  if (rules.limit) {
    const turns = bestShapeSolution(level).reduce((sum, pose) => sum + pose.turns, 0);
    if (!turns) return null;
    mold += ` =${turns + 2 - age}`;
    level = asLevel(mold);
  }
  const solutions = findShapeSolutions(level, 1);
  if (!solutions.length) return null;
  // A new rule that is not needed would be no rule.
  if (rules.flip && findShapeSolutions({ ...level, canFlip: false }).length) return null;
  if (new Set(tray).size < tray.length - 2) return null;
  const score = shapesDifficulty(level);
  return { mold, rules, scores: [score, score, score], key: `${level.target.join("/")}` };
}

/** How many loose pieces an age gets, and the row of scores a chapter follows. */
const CHAPTERS: { rules: (random: Random) => Rules; count: [low: number, high: number]; from: Scores; to: Scores }[] = [
  { rules: () => ({}), count: [2, 5], from: [4, 9, 11], to: [9, 14, 20] },
  { rules: () => ({ spare: true }), count: [2, 5], from: [4, 8, 13], to: [10.5, 17, 24] },
  { rules: () => ({ flip: true }), count: [2, 5], from: [6, 9.5, 14], to: [13, 20, 27] },
  { rules: () => ({ marks: true }), count: [3, 6], from: [7, 11, 19], to: [14.5, 22, 30] },
  { rules: () => ({ two: true }), count: [3, 6], from: [7.5, 12, 20], to: [16, 24, 32] },
  { rules: () => ({ limit: true }), count: [3, 6], from: [9, 14, 21], to: [18, 27, 34] },
  { rules: () => ({ top: true }), count: [3, 6], from: [10, 15, 22], to: [19.5, 29, 35.5] },
  { rules: (random) => ({ ...pick<Rules>([{ flip: true, marks: true }, { limit: true, top: true }, { two: true, flip: true }, { top: true, marks: true, spare: true }, { two: true, limit: true }, { flip: true, top: true }], random), glue: random() < .4 }), count: [3, 6], from: [11, 17, 24], to: [21, 31, 37.5] },
];

const NAMES = [
  ["Si Kotak", "Si Tangga", "Si Balok", "Si Siku", "Si Tumpuk"],
  ["Robo Kayu", "Robo Bulat", "Robo Baut", "Robo Kecil", "Robo Palu"],
  ["Si Cermin", "Si Balik", "Si Kembar", "Si Lipat", "Si Miring"],
  ["Monster Bintang", "Monster Totol", "Monster Permen", "Monster Awan", "Monster Bulan"],
  ["Dua Sahabat", "Dua Saudara", "Dua Tetangga", "Dua Pelaut", "Dua Penari"],
  ["Si Hemat", "Si Cermat", "Si Tenang", "Si Jitu", "Si Tepat"],
  ["Naga Menara", "Naga Tumpukan", "Naga Cerobong", "Naga Loteng", "Naga Langit"],
  ["Raja Bengkel", "Ratu Bengkel", "Ksatria Kayu", "Penjaga Istana", "Pahlawan Puzzle"],
];
const MOODS = ["Bangun", "Tersenyum", "Melompat", "Menari", "Berpesta"];

/** Level 6–25 are recorded, so each has a hint of its own. They hold for the moulds of every age. */
const FIRST_HINTS = [
  "Mulai dari ujung yang sempit. Biasanya hanya sedikit keping yang muat di sana.",
  "Setiap keping bisa menghadap ke empat arah. Coba putar satu per satu.",
  "Pasang keping terbesar dulu. Keping kecil lebih mudah mencari tempat.",
  "Lihat petak yang tersisa. Jangan sampai ada satu petak sendirian.",
  "Keping yang sudah terpasang boleh dilepas dan dicoba di tempat lain.",
  "Pilih satu pojok cetakan. Keping mana yang bisa mengisinya?",
  "Lihat lekukan keping, lalu cari lekukan yang sama di cetakan.",
  "Semua keping di rak dipakai. Pikirkan tempat untuk keping terakhir juga.",
  "Hitung petak pada keping sebelum memasangnya. Apakah tempatnya cukup?",
  "Seret keping pelan-pelan di atas cetakan. Bayangan hijau berarti pas.",
  "Sisi kiri dan kanan cetakan ini kembar. Kepingnya belum tentu kembar.",
  "Kalau dua keping tidak muat berdampingan, tukar tempatnya.",
  "Bayangkan kepingnya berputar di kepalamu, baru tekan Putar.",
  "Isi bagian pinggir dulu. Bagian tengah lebih mudah diisi belakangan.",
  "Coba tebak, keping mana yang paling sulit ditempatkan? Pasang itu dulu.",
  "Tinggal satu keping tetapi tidak muat? Lepas tetangganya, lalu coba lagi.",
  "Tempelkan keping rapat ke keping lain supaya tidak ada celah.",
  "Cari petak yang punya sedikit tetangga. Isi petak itu lebih dulu.",
  "Tidak perlu buru-buru. Coba dua cara, lalu pilih yang menyisakan ruang rapi.",
  "Cetakan terakhir di bab ini! Gabungkan semua caramu: ujung dulu, lalu putar.",
];

const TIPS: Record<string, string[]> = {
  turn: ["Mulai dari ujung yang sempit. Biasanya hanya sedikit keping yang muat di sana.", "Keping bisa diputar. Coba keempat arahnya sebelum menyerah.", "Pasang keping besar dulu. Keping kecil lebih mudah mencari tempat.", "Lihat petak yang tersisa. Jangan sampai ada satu petak sendirian.", "Keping yang sudah terpasang boleh dilepas dan dicoba lagi."],
  spare: ["Ada keping yang tidak terpakai. Pilih yang benar-benar pas.", "Cetakan sudah penuh? Berarti sisanya memang tidak dipakai.", "Hitung petak yang kosong, lalu cari keping yang jumlah petaknya pas.", "Keping kecil sering menggoda. Coba keping besar dulu."],
  flip: ["Keping bisa dibalik seperti di depan cermin.", "Sudah diputar tetapi belum pas? Coba balik kepingnya.", "Bandingkan lekukan keping dengan cetakan. Hadapnya ke kiri atau ke kanan?", "Dibalik dulu, lalu diputar. Bentuknya jadi berbeda."],
  marks: ["Gambar pada keping harus bertemu gambar yang sama di cetakan.", "Cari gambar yang hanya ada satu. Tempatnya pasti.", "Petak polos hanya untuk bagian keping yang polos.", "Pasang keping bergambar dulu, baru yang polos."],
  two: ["Dua cetakan memakai keping yang sama. Bagi kepingnya dengan adil.", "Isi dulu cetakan yang bagiannya paling sempit.", "Kalau satu cetakan macet, tukar satu keping dengan cetakan sebelahnya.", "Hitung petak setiap cetakan, lalu pilih keping yang jumlahnya pas."],
  limit: ["Jatah putarnya terbatas. Bayangkan dulu, baru putar.", "Cari keping yang sudah pas tanpa diputar.", "Satu putaran ke kanan sama dengan seperempat lingkaran.", "Kalau jatah putar habis, ulangi dari awal. Tidak apa-apa."],
  top: ["Keping masuk dari atas. Isi bagian bawah dulu.", "Lihat jalan masuknya. Apakah ada keping yang menutup di atas?", "Keping paling atas dipasang paling akhir.", "Rencanakan dari dasar cetakan sampai ke puncak."],
};
/** The first levels of a chapter explain the new thing. */
const NEW_RULE = ["", "Kepingnya lebih banyak dari yang dibutuhkan. Pilih yang pas saja.", "Tombol baru! Balik membuat keping seperti di depan cermin.", "Beberapa petak bergambar. Gambar yang sama harus bertemu.", "Sekarang ada dua cetakan. Semua petaknya harus terisi.", "Jatah putar terbatas. Pikirkan dulu sebelum memutar.", "Keping masuk dari atas. Yang paling bawah harus masuk dulu.", "Semua aturan bengkel bercampur di sini. Lihat dulu apa yang berlaku."];

const FIRST: { title: string; hint: string; molds: (string | null)[] }[] = [
  { title: "Si Siku", hint: "Lihat bentuk keping siku. Cocokkan dengan bentuk cetakan.", molds: ["##/#. ##/#.", "##/#. #./##", "##/#. #./##,##"] },
  { title: "Isi Kotak Panjang", hint: "Coba keping besar dulu. Belum pas? Putar kepingnya.", molds: [null, "###/### ##/##,##", null] },
  { title: "Tangga Kecil", hint: "Pasang satu keping, lalu lihat apakah sisanya cukup untuk keping lain.", molds: [null, "###/##. #./##,##", null] },
  { title: "Jendela Berlubang", hint: "Isi semua petak cetakan. Kalau ada lubang kayu, biarkan kosong.", molds: [null, "###/#.#/### #./##,##,#/#/#", null] },
  { title: "Cetakan Berundak", hint: "Isi pojok dulu. Jangan tinggalkan satu petak sendirian.", molds: [null, "###./####/.### ##/##,#./##,#/#/#", null] },
];

const used = AGES.map(() => new Set<string>());
const rows: string[][] = [];
CHAPTERS.forEach(({ rules, count, from, to }, chapter) => {
  if (Number(process.env.POOL ?? chapter) !== chapter) return;
  const chains = AGES.map((age) => {
    const random = randomFrom(7300 + chapter * 10 + age);
    const pool: Mold[] = [];
    const seen = new Set<string>();
    // Younger children get one piece less, older ones up to two more.
    const [low, high] = [count[0] - (age === 0 && count[0] > 2 ? 1 : 0) + (age === 2 ? 1 : 0), Math.min(7, count[1] - (age === 0 ? 1 : 0) + (age === 2 ? 2 : 0))];
    for (let tries = 0; tries < 6000 && pool.length < (age === 2 ? 220 : 350); tries++) {
      const item = makeMold(rules(random), between(low, high, random), age, random);
      if (item && !seen.has(item.key)) { pool.push(item); seen.add(item.key); }
    }
    if (process.env.POOL) {
      const list = pool.map(({ scores }) => scores[0]).sort((a, b) => a - b);
      console.log(chapter + 1, age, list.length, [0, .1, .25, .5, .75, .9, .97, .999].map((share) => list[Math.floor(share * list.length)]).join(" "));
      return [];
    }
    const flat = (value: number): Scores => [value, value, value];
    if (chapter > 0) return risingLevels(pool, 25, flat(from[age]), flat(to[age]), used[age]);
    // Level 1 is the same mould for every age. For ages 5–6 the piece lies the right way already, so the guide only shows where it goes.
    const fixed = FIRST.flatMap(({ molds }): Mold[] => molds[age] ? [{ mold: molds[age]!, rules: {}, key: molds[age]!.split(" ")[0], scores: flat(shapesDifficulty(asLevel(molds[age]!))) }] : []);
    fixed.forEach(({ key }) => used[age].add(key));
    return [...fixed, ...risingLevels(pool, 25 - fixed.length, flat(age === 1 ? fixed.at(-1)!.scores[0] + .5 : from[age]), flat(to[age]), used[age], fixed.at(-1)!.scores)];
  });
  if (process.env.POOL) return;
  for (let place = 0; place < 25; place++) {
    const versions = chains.map((chain) => chain[place]);
    const first = chapter === 0 ? FIRST[place] : undefined;
    // Tips about a rule only when every age has that rule.
    const kinds = Object.keys(TIPS).filter((kind) => kind !== "turn" && versions.every(({ rules: own }) => own[kind as keyof Rules]));
    const kind = kinds.length && place % 3 ? kinds[place % kinds.length] : "turn";
    const hint = first?.hint ?? (chapter === 0 ? FIRST_HINTS[place - 5] : place === 0 ? NEW_RULE[chapter] : TIPS[kind][(place + chapter) % TIPS[kind].length]);
    rows.push([first?.title ?? `${NAMES[chapter][place % 5]} ${MOODS[Math.floor(place / 5)]}`, hint, ...versions.map(({ mold }) => mold)]);
  }
  console.log(`Bab ${chapter + 1}: ${chains.map((chain) => `${chain[0].scores[0]}–${chain.at(-1)!.scores[0]}`).join(", ")}`);
});

if (!process.env.POOL) writeFileSync("src/data/challenges/shapes-molds.ts", `/** Made by scripts/generate-shapes-levels.ts. How to read a mould is explained in shapes.ts. */
export const SHAPE_MOLDS: readonly (readonly [title: string, hint: string, young: string, middle: string, old: string])[] = [
${rows.map((row) => `  ${JSON.stringify(row)},`).join("\n")}
];
`);
