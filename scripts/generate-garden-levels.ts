import { writeFileSync } from "node:fs";
import type { AgeGroup } from "../src/lib/age-group";
import { cellKey, type Cell } from "../src/lib/challenge-rules";
import { beside, drawnSolution, gardenTiles, opposite, runWater, SIDES, type GardenPuzzle, type Side, type SpringColor } from "../src/lib/garden-rules";
import { gardenDifficulty } from "../src/lib/tuning/garden";
import { fewestTaps } from "./garden-solver";
import { assertUnique, growCurve, pairHints, type Random } from "./level-curve";

/** Writes src/data/challenges/garden.ts. Run: pnpm generate:garden */

const TITLES = [
  // Bab 1: pipa siku
  "Bunga yang Haus", "Belok ke Bawah", "Jalan Memutar", "Pipa Berkelok", "Tetes Pertama", "Pagi di Kebun", "Lorong Air", "Siku Kecil", "Air Turun Naik", "Kelok Dua Kali",
  "Bunga di Pojok", "Ular Air", "Menyusuri Pagar", "Jalan Setapak Air", "Tangga Pipa", "Tikungan Ganda", "Bunga Paling Jauh", "Air Berkeliling", "Lewat Jalan Belakang", "Kelok Tersembunyi",
  "Sungai Mini", "Lingkaran Hampir Penuh", "Labirin Pipa", "Perjalanan Setetes Air", "Juara Pipa Siku",
  // Bab 2: cabang
  "Dua Bunga", "Cabang di Tengah", "Kuncup Bertetangga", "Bunga Bertetangga", "Bagi Dua", "Persimpangan Air", "Kembar yang Haus", "Ranting Pipa", "Banyak Arah", "Bunga Kiri Kanan",
  "Pohon Air", "Cabang Berlapis", "Bunga Berbaris", "Semua Kebagian", "Delta Kecil", "Cabang Rahasia", "Kuncup Pagi", "Air Berpencar", "Bagi Sama Rata", "Persimpangan Ramai",
  "Pohon Berbunga", "Jaringan Kebun", "Bunga Bersaudara", "Akar Panjang", "Juara Cabang",
  // Bab 3: berkarat
  "Pipa Berkarat", "Karat di Persimpangan", "Yang Tidak Bergerak", "Ikuti si Karat", "Gudang Tua", "Pipa Kakek", "Petunjuk Cokelat", "Karat di Tikungan", "Macet Total", "Kebun Lama",
  "Pipa Tua", "Jejak Karat", "Sambungan Kuno", "Keras Kepala", "Bengkel Kebun", "Karat Berbaris", "Kunci dari Karat", "Kebun Terlupakan", "Pipa Membatu", "Harta Berkarat",
  "Hujan dan Karat", "Mesin Air Tua", "Taman Kuno", "Karat di Mana-mana", "Juara Montir",
  // Bab 4: dua warna
  "Biru dan Merah Muda", "Jangan Tercampur", "Jembatan Pipa", "Dua Mata Air", "Lewat Atas Bawah", "Pilih Warnamu", "Jalan Bersilang", "Tetangga Beda Warna", "Dua Sungai", "Bunga Pilih-pilih",
  "Jembatan Kebun", "Simpang Siur", "Warna di Seberang", "Kebun Belang", "Rel Air", "Dua Keluarga Bunga", "Menyeberang Hati-hati", "Silang Air", "Air Bertetangga", "Warna yang Tertukar",
  "Anyaman Air", "Jembatan Panjang", "Dua Kerajaan", "Festival Dua Warna", "Juara Jembatan",
  // Bab 5: campur ungu
  "Bunga Ungu", "Campur Dua Warna", "Resep Ungu", "Sungai Bertemu", "Cat Air Kebun", "Biru Bertemu Merah Muda", "Kelopak Anggur", "Pertemuan di Tengah", "Ungu di Pojok", "Dua Jadi Satu",
  "Ramuan Kiko", "Lavender Haus", "Pesta Ungu", "Muara Warna", "Taman Anggur", "Pelukis Kebun", "Dua Arus Satu Bunga", "Ungu Bercabang", "Terong Mekar", "Senja di Kebun",
  "Laboratorium Warna", "Kolam Ungu", "Ladang Lavender", "Karnaval Ungu", "Juara Campur Warna",
  // Bab 6: satu arah
  "Pipa Satu Arah", "Ikuti Panah", "Tidak Bisa Mundur", "Panah Merah", "Pintu Air", "Arah yang Benar", "Air Tertahan", "Panah Penunjuk", "Jalan Searah", "Panah Terbalik",
  "Rambu Kebun", "Lalu Lintas Air", "Belok Lalu Panah", "Penjaga Aliran", "Panah di Cabang", "Arus Deras", "Panah Berbaris", "Jangan Melawan Arus", "Peta Panah", "Gerbang Bunga",
  "Kota Pipa", "Arus Rahasia", "Panah Bertumpuk", "Terminal Air", "Juara Panah",
  // Bab 7: putaran terbatas
  "Putaran Terbatas", "Hemat Tenaga", "Pikir Dulu", "Hitung Putaran", "Tangan Kiko Lelah", "Satu Kesempatan", "Jangan Asal Putar", "Lihat Baru Ketuk", "Tenaga Terakhir", "Putar Seperlunya",
  "Tukang Kebun Hemat", "Rencana Matang", "Ketuk Cermat", "Sisa Putaran", "Langkah Bijak", "Tepat Sasaran", "Tanpa Salah Putar", "Kebun Sore Hari", "Sebelum Matahari Terbenam", "Hitungan Pas",
  "Ujian Tukang Pipa", "Putaran Emas", "Kerja Rapi", "Tenaga Pas-pasan", "Juara Hemat",
  // Bab 8: kebun raya
  "Kebun Raya", "Taman Istana", "Danau di Bukit", "Seribu Kelopak", "Pesta Kebun", "Taman Kota", "Rumah Kaca", "Air Terjun Mini", "Hutan Bunga", "Taman Labirin",
  "Kebun Bertingkat", "Lembah Bunga", "Taman Dua Sungai", "Kebun Kerajaan", "Musim Semi", "Kebun Keliling", "Taman Rahasia Kiko", "Pulau Bunga", "Kebun Seribu Pipa", "Mata Air Purba",
  "Taman Awan", "Kebun Impian", "Mahakarya Pipa", "Panen Raya", "Raja Kebun Air",
];

const HINTS = [
  pairHints([
    "Mulai dari mata air.", "Pipa siku membelokkan air.", "Ikuti air sampai mana mengalirnya.", "Bunganya haus, ayo antar airnya.", "Setiap ketukan memutar pipa sekali.",
  ], [
    "Sambungkan pipa satu per satu.", "Kalau ada air menetes, putar pipa di situ.", "Kedua ujung pipa harus tersambung.", "Kalau sudah sampai ke bunga, buka kerannya.", "Lihat ke arah mana ujung pipanya.",
  ]),
  pairHints([
    "Pipa bercabang membagi air ke dua arah.", "Setiap bunga perlu jalan airnya sendiri.", "Cari dulu pipa bercabangnya.", "Ada lebih dari satu bunga yang haus.", "Air bisa berpencar di cabang.",
  ], [
    "Semua ujung cabang harus tersambung.", "Selesaikan satu jalan, lalu jalan berikutnya.", "Jangan biarkan satu cabang pun bocor.", "Hitung bunga yang sudah segar.", "Mulai dari cabang yang paling dekat mata air.",
  ]),
  pairHints([
    "Pipa berkarat tidak bisa diputar.", "Pipa cokelat itu macet.", "Pipa berkarat sudah menghadap arah yang benar.", "Cocokkan pipa lain dengan pipa berkarat.", "Karat justru memberi petunjuk.",
  ], [
    "Pipa di sebelahnya harus menyambung ke situ.", "Mulai dari sana, lalu ke dua arah.", "Perhatikan ujung-ujungnya.", "Putar saja pipa yang masih mengilap.", "Setelah itu ikuti airnya seperti biasa.",
  ]),
  pairHints([
    "Ada air biru dan air merah muda.", "Dua warna air tidak boleh bertemu di sini.", "Setiap bunga hanya mau warnanya sendiri.", "Jembatan pipa membawa dua aliran tanpa mencampurnya.", "Lihat tanda tetes dan hati pada bunganya.",
  ], [
    "Kerjakan satu warna sampai selesai dulu.", "Pisahkan jalan kedua warna.", "Mulai dari dua mata air bergantian.", "Air di jembatan selalu berjalan lurus.", "Kalau tercampur, cari tempat keduanya bertemu.",
  ]),
  pairHints([
    "Bunga ungu butuh air biru dan merah muda.", "Sekarang airnya boleh bercampur.", "Biru dan merah muda bersama menjadi ungu.", "Bunga bertanda bintang mau air ungu.", "Kedua mata air harus bertemu.",
  ], [
    "Cari tempat keduanya bertemu.", "Sambungkan mata air pertama dulu.", "Pastikan kedua warna sampai ke bunga ungu.", "Semua ujung pipa tetap harus tertutup.", "Ikuti dua aliran itu dengan jarimu.",
  ]),
  pairHints([
    "Pipa berpanah hanya mengalir ke satu arah.", "Panahnya menunjukkan arah air.", "Air tidak bisa melawan panah.", "Ekor panah harus menghadap air yang datang.", "Pipa berpanah punya empat arah.",
  ], [
    "Putar sampai panahnya menjauhi mata air.", "Kalau air berhenti di panah, putar lagi.", "Panahnya menunjuk ke pipa berikutnya.", "Bayangkan jalan airnya dulu.", "Periksa semua panah sebelum membuka keran.",
  ]),
  pairHints([
    "Jumlah putarannya terbatas.", "Pikirkan dulu sebelum mengetuk.", "Setiap ketukan memakai satu putaran.", "Lihat sisa putaran di atas kebun.", "Pipa yang sudah benar jangan diputar.",
  ], [
    "Kalau habis, kamu boleh mengulang dari awal.", "Bayangkan pipanya berputar searah jarum jam.", "Hitung ketukan yang dibutuhkan tiap pipa.", "Mulai dari pipa yang paling pasti.", "Ikuti jalan airnya dengan mata lebih dulu.",
  ]),
  pairHints([
    "Kebunnya luas, tetapi caranya tetap sama.", "Di sini semua jenis pipa bisa muncul.", "Kerjakan kebun ini sepotong demi sepotong.", "Lihat seluruh kebun sebelum mulai.", "Mulai dari mata air dan maju perlahan.",
  ], [
    "Hitung bunga yang belum segar.", "Cari air yang masih menetes.", "Perhatikan warna yang diminta tiap bunga.", "Gunakan semua yang sudah kamu pelajari.", "Istirahat sebentar juga boleh.",
  ]),
].flat();

/** Openings of a pipe, sorted and joined, to its symbol. */
const SYMBOLS: Record<string, string> = { "02": "│", "13": "─", "01": "└", "12": "┌", "23": "┐", "03": "┘", "012": "├", "123": "┬", "023": "┤", "013": "┴" };
const ARROWS = ["↑", "→", "↓", "←"];
/** Taps before a pipe looks the same again. */
const TURNS: Record<string, number> = { "│": 1, "─": 1 };

interface Ask {
  columns: number;
  rows: number;
  flowers: number;
  /** Share of pipes that are rusted stuck. */
  rust: number;
  colors: 1 | 2;
  bridges: number;
  purple: boolean;
  valves: number;
  /** Extra taps on top of the fewest, or null without a limit. */
  spare: number | null;
  /** Share of the other pipes that start in the wrong place. */
  wrong: number;
  length: readonly [number, number];
}

type Node = { cell: Cell; sides: Set<Side>; color: SpringColor; bridge?: SpringColor };

function grow(random: Random, ask: Ask): GardenPuzzle | null {
  const { int, pick, shuffle, chance } = random;
  const { columns, rows } = ask;
  const nodes = new Map<string, Node>();
  const springs = new Map<string, SpringColor>();
  const flowers = new Set<string>();
  const isInside = ({ x, y }: Cell) => x >= 0 && y >= 0 && x < columns && y < rows;
  const isFree = (cell: Cell) => isInside(cell) && !nodes.has(cellKey(cell)) && !springs.has(cellKey(cell)) && !flowers.has(cellKey(cell));
  let bridges = 0;

  /**
   * Walks from a cell through free tiles. A straight pipe of the other colour may be crossed with a bridge.
   * Ends at a new flower, or with `join` in a pipe of the other colour.
   */
  function walk(from: Cell, color: SpringColor, join: boolean): boolean {
    const [shortest, longest] = ask.length;
    const goal = int(shortest, longest);
    const path: { cell: Cell; side: Side; crosses?: boolean }[] = [];
    const isOnPath = (cell: Cell) => path.some((step) => step.cell.x === cell.x && step.cell.y === cell.y);
    let here: Cell = from;
    let straight: Side | null = null;
    let last: Side | null = null;
    for (let step = 0; step < 40; step++) {
      const sides: Side[] = straight !== null ? [straight] : shuffle(SIDES.filter((side) => last === null || side !== opposite(last)));
      let moved = false;
      // Chances for a bridge are rare, so they go first.
      const isBusy = (side: Side) => ask.bridges > bridges && nodes.has(cellKey(beside(here, side)));
      for (const side of sides.toSorted((a, b) => Number(isBusy(b)) - Number(isBusy(a)))) {
        const cell = beside(here, side);
        if (!isInside(cell) || isOnPath(cell) || (cell.x === from.x && cell.y === from.y)) continue;
        const node = nodes.get(cellKey(cell));
        if (join && node && node.color !== color && !node.bridge && node.sides.size < 3 && path.length >= shortest) {
          path.push({ cell, side });
          finish(true);
          return true;
        }
        const canCross = !join && node && node.color !== color && !node.bridge && bridges < ask.bridges && node.sides.size === 2 && path.length > 0
          && !node.sides.has(side) && !node.sides.has(opposite(side)) && isFree(beside(cell, side)) && !isOnPath(beside(cell, side));
        if (!isFree(cell) && !canCross) continue;
        path.push({ cell, side, crosses: Boolean(canCross) });
        if (canCross) bridges++;
        straight = canCross ? side : null;
        [here, last] = [cell, side];
        moved = true;
        break;
      }
      if (!moved) return false;
      if (!join && path.length > goal && !path.at(-1)!.crosses) {
        finish(false);
        return true;
      }
    }
    return false;

    function finish(joined: boolean) {
      const start = nodes.get(cellKey(from));
      start?.sides.add(path[0].side);
      path.forEach(({ cell, side, crosses }, index) => {
        const next = path[index + 1];
        const key = cellKey(cell);
        if (!next && joined) nodes.get(key)!.sides.add(opposite(side));
        else if (!next) flowers.add(key);
        else if (crosses) nodes.get(key)!.bridge = color;
        else nodes.set(key, { cell, color, sides: new Set([opposite(side), next.side]) });
      });
    }
  }

  const colors: SpringColor[] = ask.colors === 2 || ask.purple ? shuffle(["blue", "pink"]) : ["blue"];
  for (const [index, color] of colors.entries()) {
    const spring: Cell = { x: int(0, columns - 1), y: int(0, rows - 1) };
    if (!isFree(spring) || SIDES.some((side) => [...springs.keys(), ...flowers].includes(cellKey(beside(spring, side))))) return null;
    springs.set(cellKey(spring), color);
    const joins = ask.purple && index === 1;
    if (!walk(spring, color, joins)) return null;
  }
  for (let tries = 0; flowers.size < ask.flowers && tries < 30; tries++) {
    const starts = [...nodes.values()].filter(({ sides, bridge }) => sides.size === 2 && !bridge);
    if (!starts.length) return null;
    const before = bridges;
    const start = pick(starts);
    if (!walk(start.cell, start.color, false)) bridges = before;
  }
  if (flowers.size !== ask.flowers || (ask.bridges > 0 && bridges === 0)) return null;
  // A flower or a second pipe next to a spring would drink without a tap.
  for (const key of springs.keys()) {
    const [x, y] = key.split(",").map(Number);
    if (SIDES.some((side) => flowers.has(cellKey(beside({ x, y }, side))))) return null;
    if (SIDES.filter((side) => nodes.get(cellKey(beside({ x, y }, side)))?.sides.has(opposite(side))).length !== 1) return null;
  }

  const map = Array.from({ length: rows }, () => Array<string>(columns).fill("."));
  for (const { cell, sides, bridge } of nodes.values()) map[cell.y][cell.x] = bridge ? "╪" : SYMBOLS[[...sides].toSorted().join("")];
  for (const [key, color] of springs) { const [x, y] = key.split(",").map(Number); map[y][x] = color === "blue" ? "B" : "P"; }
  for (const key of flowers) { const [x, y] = key.split(",").map(Number); map[y][x] = "b"; }
  const zeros = map.map((row) => row.map(() => "0").join(""));
  const flowWith = () => runWater(gardenTiles({ map: map.map((row) => row.join("")), taps: zeros }), {});

  // One-way pipes take the place of straight ones, pointing the way the water already runs.
  let valves = 0;
  if (ask.valves) {
    const flow = flowWith();
    for (const { cell, sides, bridge } of shuffle([...nodes.values()])) {
      if (valves === ask.valves || bridge || !["02", "13"].includes([...sides].toSorted().join(""))) continue;
      const stream = flow.streams.get(`${cellKey(cell)}/0`);
      if (!stream) return null;
      map[cell.y][cell.x] = ARROWS[opposite(stream.inlet)];
      valves++;
    }
    if (valves < ask.valves) return null;
  }

  // Every flower gets the colour that really reaches it.
  for (const key of flowers) { const [x, y] = key.split(",").map(Number); map[y][x] = "m"; }
  const flow = flowWith();
  let purple = 0;
  for (const key of flowers) {
    const [x, y] = key.split(",").map(Number);
    if (flow.happy.has(key)) { purple++; continue; }
    const color = SIDES.flatMap((side) => {
      const next = beside({ x, y }, side);
      const node = nodes.get(cellKey(next));
      return node?.sides.has(opposite(side)) || node?.bridge ? [0, 1].flatMap((channel) => flow.streams.get(`${cellKey(next)}/${channel}`)?.color ?? []) : [];
    });
    const seen = flow.half.has(key) ? color.find((item) => item === "blue" || item === "pink") : undefined;
    if (!seen) return null;
    map[y][x] = seen === "blue" ? "b" : "p";
  }
  if (Boolean(purple) !== ask.purple) return null;

  const taps = map.map((row, y) => row.map((symbol, x) => {
    if (".BPbpm".includes(symbol)) return ".";
    if (symbol === "╪") return "#";
    // The pipe at the spring always moves, so that every garden starts dry.
    const isFirst = SIDES.some((side) => springs.has(cellKey(beside({ x, y }, side))));
    if (!isFirst && chance(ask.rust)) return "#";
    return isFirst || chance(ask.wrong) ? String(int(1, TURNS[symbol] ?? 3)) : "0";
  }).join(""));
  if (ask.rust > 0 && !taps.some((row, y) => [...row].some((mark, x) => mark === "#" && map[y][x] !== "╪"))) return null;
  // Stones on some of the empty tiles.
  const drawn = map.map((row) => row.map((symbol) => symbol === "." && chance(.22) ? "o" : symbol).join(""));
  // Empty edges would only make the tiles smaller.
  const usedRows = map.flatMap((row, y) => row.some((symbol) => symbol !== ".") ? [y] : []);
  const usedColumns = map[0].flatMap((_, x) => map.some((row) => row[x] !== ".") ? [x] : []);
  const crop = (lines: readonly string[]) => lines.slice(usedRows[0], usedRows.at(-1)! + 1).map((row) => row.slice(usedColumns[0], usedColumns.at(-1)! + 1));
  const puzzle: GardenPuzzle = { map: crop(drawn), taps: crop(taps) };
  const tiles = gardenTiles(puzzle);
  const start = runWater(tiles, {});
  if (start.isSolved || start.happy.size || start.upset.size || start.half.size || !runWater(tiles, drawnSolution(tiles)).isSolved) return null;
  const needed = Object.values(drawnSolution(tiles)).reduce<number>((sum, count) => sum + (count ?? 0), 0);
  return ask.spare === null ? puzzle : { ...puzzle, tapLimit: needed + ask.spare };
}

const by = <T,>(age: AgeGroup, young: T, middle: T, old: T) => age === "5-6" ? young : age === "7-8" ? middle : old;

function make(random: Random, chapter: number, place: number, age: AgeGroup): GardenPuzzle | null {
  const { int, chance } = random;
  const late = place / 24;
  const smallest = by(age, 3, 3, 4);
  const largest = by(age, 4, 5, 6) + (chapter >= 5 || late > .6 ? 1 : 0) + (chapter === 8 ? 1 : 0);
  const side = () => Math.min(by(age, 5, 6, 7), int(Math.min(largest, smallest + Math.floor(chapter / 3)), largest));
  const ask: Ask = {
    columns: side(), rows: side(), rust: 0, colors: 1, bridges: 0, purple: false, valves: 0, spare: null,
    flowers: 1, wrong: by(age, int(4, 8), int(6, 10), int(8, 10)) / 10, length: [1, by(age, 4, 7, 10)],
  };
  const flowers = (from: number, to: number) => int(from, Math.max(from, Math.round(to - (1 - late))));
  switch (chapter) {
    case 1: return grow(random, { ...ask, length: [1, by(age, 7, 12, 18)] });
    case 2: return grow(random, { ...ask, flowers: flowers(2, by(age, 3, 4, 5)) });
    case 3: return grow(random, { ...ask, flowers: flowers(1, by(age, 3, 4, 5)), rust: int(1, 3) / 10 });
    case 4: return grow(random, { ...ask, flowers: flowers(2, by(age, 3, 4, 6)), colors: 2, bridges: place < 5 ? 0 : by(age, 1, int(1, 2), int(1, 3)), rust: place > 14 && chance(.5) ? .1 : 0 });
    case 5: return grow(random, { ...ask, flowers: flowers(1, by(age, 3, 4, 5)), purple: true, valves: 0 });
    case 6: return grow(random, { ...ask, flowers: flowers(1, by(age, 3, 4, 5)), valves: by(age, 1, int(1, 3), int(2, 4)), purple: place > 14, rust: place > 9 && place < 15 ? .1 : 0 });
    case 7: return grow(random, { ...ask, flowers: flowers(1, by(age, 3, 4, 5)), spare: by(age, int(3, 5), int(1, 3), int(0, 2)), colors: place > 9 && place < 20 ? 2 : 1, valves: place > 19 ? 1 : 0 });
    default: {
      const kind = place % 5;
      return grow(random, {
        ...ask, flowers: flowers(by(age, 2, 3, 3), by(age, 4, 5, 6)), length: [2, by(age, 5, 8, 9)],
        purple: kind === 1 || kind === 4, colors: kind === 2 || kind === 3 ? 2 : 1, bridges: kind === 3 ? by(age, 1, 1, 2) : 0,
        valves: kind === 0 || kind === 4 ? by(age, 1, 2, 3) : 0, rust: kind === 2 || kind === 0 ? .15 : 0,
        spare: place >= 20 && age !== "5-6" ? by(age, 0, 5, 3) : null,
      });
    }
  }
}

assertUnique("Judul", TITLES);
assertUnique("Petunjuk", HINTS);
const small = ["B─┐", "..│", "..b"];
const curve = growCurve<GardenPuzzle>({
  seed: 9311,
  make,
  score: gardenDifficulty,
  tries: 700,
  check: (puzzle) => {
    const fewest = fewestTaps(puzzle);
    return fewest !== null && fewest > 1 && (puzzle.tapLimit === undefined || fewest <= puzzle.tapLimit);
  },
  key: ({ map, tapLimit }) => JSON.stringify([map.map((row) => row.replaceAll("o", ".")), tapLimit]),
  fixed: { 1: { "5-6": { map: small, taps: [".10", "..0", "..."] }, "7-8": { map: small, taps: [".10", "..1", "..."] }, "9+": { map: small, taps: [".11", "..1", "..."] } } },
  ranges: {
    "5-6": [[3, 9], [5, 12], [6, 14], [7, 16], [12, 18], [12.6, 20], [13.4, 22.5], [14.5, 26]],
    "7-8": [[4.5, 15], [8, 19], [9, 22], [11, 26], [13, 28], [14.5, 31], [16.5, 34], [23, 40]],
    "9+": [[6, 21], [11, 27], [13, 31], [16, 36], [17, 39], [20, 43], [23, 47], [31, 55]],
  },
});

/** Finishing without a wasted tap is praised, where there is no limit. */
const withTarget = (puzzle: GardenPuzzle, index: number): GardenPuzzle =>
  puzzle.tapLimit !== undefined || index % 5 !== 4 || index < 9 ? puzzle : { ...puzzle, tapTarget: fewestTaps(puzzle)! + 2 };
const pack = (puzzle: GardenPuzzle, index: number) => {
  const { map, taps, tapTarget = 0, tapLimit = 0 } = withTarget(puzzle, index);
  return [map.join("/"), taps.join("/"), ...(tapLimit ? [tapTarget, tapLimit] : tapTarget ? [tapTarget] : [])];
};
const line = (index: number) => `  ${JSON.stringify([TITLES[index], HINTS[index], pack(curve["7-8"][index], index), pack(curve["5-6"][index], index), pack(curve["9+"][index], index)])},`;
writeFileSync("src/data/challenges/garden.ts", `import type { GardenLevel, GardenPuzzle } from "@/lib/garden-rules";

/** Map and taps with the rows joined by "/", then tapTarget and tapLimit (0 = none). Explained at \`GardenPuzzle\`. */
type Packed = readonly [map: string, taps: string, tapTarget?: number, tapLimit?: number];

/** Made by scripts/generate-garden-levels.ts. One line per level: title, hint, 7–8, 5–6, 9+. */
const PACKED: readonly (readonly [title: string, hint: string, middle: Packed, young: Packed, old: Packed])[] = [
${TITLES.map((_, index) => line(index)).join("\n")}
];

const puzzle = ([map, taps, tapTarget, tapLimit]: Packed): GardenPuzzle => ({
  map: map.split("/"), taps: taps.split("/"), ...(tapTarget ? { tapTarget } : {}), ...(tapLimit ? { tapLimit } : {}),
});

export const GARDEN_LEVELS: GardenLevel[] = PACKED.map(([title, hint, middle, young, old], index) => ({
  kind: "garden", id: index + 1, title, hint, ...puzzle(middle), ages: { "5-6": puzzle(young), "9+": puzzle(old) },
}));
`);
console.log("200 level Kebun Air ditulis.");
