/**
 * Makes all 200 Jejak Kiko levels and overwrites src/data/levels/maze.ts: node scripts/run-ts.mjs scripts/generate-maze-levels.ts
 * The same script always gives the same levels. Every level has three maps: ages 5–6, 7–8 and 9+. Levels 1–5 are drawn by hand in HAND_MADE.
 * After a change to levels 1–25, record their hints again with `npm run generate:narration`.
 *
 * Every map is tried many times and the best one wins. A map only counts when
 * - the real rules can solve it, and
 * - the new thing in it matters: the shortest way without it fails or is longer with it, and
 * - it fits the age: for 5–6 any order of the fruit works, for 9+ taking the nearest thing first does not.
 * Then the map whose measured difficulty (src/lib/tuning/maze.ts) is closest to the climb of the chapter is taken.
 */
import { execFile } from "node:child_process";
import { writeFileSync } from "node:fs";
import { promisify } from "node:util";
import type { MazeLevel } from "../src/data/logic-levels";
import type { AgeGroup } from "../src/lib/age-group";
import { findSpot, findSpots, MAZE_STEPS, solveMaze, spotKey, startMaze, stepMaze, type MazeSpot } from "../src/lib/maze-rules";
import { nearestFirst, tuning } from "../src/lib/tuning/maze";

type Grid = string[][];

/** Rows for 7–8, 5–6 and 9+. The guide of Level 1 starts with a fruit to the right and a turn down in all three. */
const HAND_MADE: { title: string; hint: string; maps: Record<AgeGroup, string[]> }[] = [
  { title: "Peti di Hutan", hint: "Ambil semua buah di jalan, lalu buka peti harta.", maps: {
    "5-6": ["SFXX", "X..X", "XX.G"], "7-8": ["SFXX", "X..X", "XXFX", "XX.G"], "9+": ["SFXXF", "X....", "X.XX.", "F.XXG"] } },
  { title: "Buah di Ujung Jalan", hint: "Ada buah di jalan buntu. Ambil dulu, lalu putar balik ke peti.", maps: {
    "5-6": ["G..F", "XX.X", "XXSX"], "7-8": ["G.XF", "X...", "XX.X", "FS.X"], "9+": ["GXF.X", "..X.F", "X...X", "F.X.X", "XXXSX"] } },
  { title: "Keliling Kolam", hint: "Jalannya melingkar. Buah ada di kedua sisi, jadi kelilingi semuanya.", maps: {
    "5-6": ["XGX", "F.F", ".X.", "S.."], "7-8": ["XXGXX", "F...F", ".XXX.", ".XXX.", "..S.F"], "9+": ["XXGXX", "F...F", ".X.X.", ".X.X.", "F.S.F"] } },
  { title: "Tiga Cabang", hint: "Jalannya bercabang tiga. Kunjungi semua buah sebelum ke peti.", maps: {
    "5-6": ["XGXX", "F..F", "XSXX"], "7-8": ["XFXGX", "X.X.X", "F...F", "X.XXX", "XSXXX"], "9+": ["FXGXF", ".X.X.", ".....", "X.X.X", "XFXSX"] } },
  { title: "Jalan Berkelok", hint: "Ikuti jalan yang berkelok. Awas, jangan sampai ada buah yang tertinggal!", maps: {
    "5-6": ["SF.X", "XX.X", "G..F"], "7-8": ["F..XG", "XX.X.", "F....", ".XX.X", "..X.F", "XSXXX"], "9+": ["F..XG", "XX.X.", "F....", "X.XX.", "F.X.F", "XXS.X"] } },
];

const TITLES = [
  ["Kebun Pisang", "Semak Rimbun", "Bekal Secukupnya", "Pohon Kembar", "Jejak di Tanah", "Kolam Teratai", "Simpang Tiga", "Buah Tersembunyi", "Lorong Daun", "Putar Balik", "Belukar Lebat", "Sarapan Kiko", "Dua Sisi Kolam", "Jalan Tikus", "Hutan Bambu", "Persimpangan Ramai", "Mencari Jalan Pintas", "Akar Raksasa", "Keranjang Penuh", "Peti Pertama Kakek"],
  ["Kunci di Tepi Sungai", "Peti Bergembok", "Seberang Kolam", "Kunci di Ujung", "Batu Kali", "Arus Tenang", "Rumah Kura-Kura", "Mengikuti Sungai", "Kunci atau Buah Dulu?", "Delta Kecil", "Ikan Melompat", "Rawa Hijau", "Kunci Terpencil", "Jalan Lumpur", "Teratai Mekar", "Muara Sempit", "Bekal Menyusuri Sungai", "Hulu Sungai", "Dua Tikungan", "Tepian Berbatu", "Kunci di Balik Alang-Alang", "Katak Bernyanyi", "Sungai Bercabang", "Air Terjun Kecil", "Peti Kura-Kura"],
  ["Tombol Merah", "Pagar Kebun", "Buka Pagarnya", "Buah di Balik Pagar", "Kebun Apel", "Tombol di Pojok", "Pagar di Tengah", "Kebun Bertingkat", "Panen Pagi", "Tombol dan Kunci", "Kebun Kelinci", "Pagar Terakhir", "Kereta Buah", "Jalan ke Lumbung", "Dua Tugas Kiko", "Kebun Rahasia", "Panen Besar", "Tombol Terjauh", "Lorong Semangka", "Pagar dan Peti", "Musim Buah", "Kebun Labirin", "Kunci Pak Tani", "Panen Sore", "Peti Kelinci"],
  ["Panah di Pasir", "Ikuti Arahnya", "Tidak Bisa Kembali", "Jalan Ombak", "Pilih Sebelum Masuk", "Kepiting Penunjuk Jalan", "Teluk Kecil", "Arah Angin Laut", "Pulau Kelapa", "Panah Berlawanan", "Putaran Pantai", "Karang Berliku", "Kunci di Pasir", "Istana Pasir", "Satu Arah ke Laut", "Kerang Berbaris", "Pantai Tersembunyi", "Lingkaran Panah", "Pagar Karang", "Jejak Kepiting", "Pasang Surut", "Menara Pantai", "Arah yang Tepat", "Teluk Harta", "Peti Kepiting"],
  ["Jembatan Rapuh", "Sekali Menyeberang", "Jurang Kecil", "Buah Dulu, Baru Menyeberang", "Dua Jembatan", "Lembah Angin", "Jembatan Mana Dulu?", "Tebing Kembar", "Papan Berderit", "Puncak Berkabut", "Jalan Kambing", "Kunci di Seberang", "Jurang Bercabang", "Jembatan Terakhir", "Angin Kencang", "Lereng Berbatu", "Tiga Jembatan", "Pondok Pendaki", "Tebing Berputar", "Jalan Pulang", "Sarang Elang", "Lembah Bergema", "Menuju Puncak", "Awan di Bawah Kaki", "Peti di Puncak"],
  ["Meluncur!", "Jalan Licin", "Berhenti di Mana?", "Taman Salju", "Lampu di Malam Hari", "Kolam Beku", "Luncuran Panjang", "Tikungan Es", "Salju Pertama", "Kunci Beku", "Alun-Alun Es", "Lentera Kota", "Seluncur Malam", "Jalan Pintas Es", "Gang Bersalju", "Manusia Salju", "Es dan Pagar", "Lapangan Beku", "Meluncur Pulang", "Kota Tertidur", "Jalan Kristal", "Buah Beku", "Lampu Terakhir", "Malam Berkilau", "Peti Kota Lampu"],
  ["Ssst, Ada Ular!", "Tunggu Ular Lewat", "Ular Pemalu", "Hitung Langkahnya", "Lentera Bernomor", "Satu, Lalu Dua", "Penjaga Lentera", "Jalan Bintang", "Ular di Persimpangan", "Cahaya Pertama", "Langkah Mengendap", "Bulan Sabit", "Lentera Langit", "Dua Ular", "Menunggu Giliran", "Rasi Bintang", "Ular dan Kunci", "Bintang Jatuh", "Lorong Malam", "Lentera Terjauh", "Penjaga Langit", "Tarian Ular", "Kabut Ungu", "Bintang Kembar", "Peti Burung Hantu"],
  ["Gerbang Istana", "Taman Istana", "Penjaga Istana", "Lorong Rahasia", "Jembatan Istana", "Ruang Lentera", "Lantai Es", "Tangga Putri", "Halaman Dalam", "Kunci Emas", "Menara Timur", "Menara Barat", "Aula Panah", "Dapur Istana", "Ular Taman", "Ruang Bawah Tanah", "Balkon Tinggi", "Pintu Berlapis", "Kebun Mawar", "Ujian Kesabaran", "Ujian Ketelitian", "Ujian Keberanian", "Lorong Terakhir", "Di Depan Singgasana", "Harta Kakek"],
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

const isOpen = (grid: Grid, x: number, y: number) => (grid[y]?.[x] ?? "X") !== "X";
const openAround = (grid: Grid, { x, y }: MazeSpot) => MAZE_STEPS.filter(({ dx, dy }) => isOpen(grid, x + dx, y + dy));
const makesSquare = (grid: Grid, x: number, y: number) => [[-1, -1], [-1, 1], [1, -1], [1, 1]].some(([dx, dy]) =>
  isOpen(grid, x + dx, y) && isOpen(grid, x, y + dy) && isOpen(grid, x + dx, y + dy));

/** Narrow winding ways with a few loops and dead ends. */
function carve(columns: number, height: number, fill: number, loops: number, random: Random): Grid {
  const grid: Grid = Array.from({ length: height }, () => Array<string>(columns).fill("X"));
  grid[Math.floor(random() * height)][Math.floor(random() * columns)] = ".";
  for (let open = 1, tries = 0; open < columns * height * fill && tries < 600; tries++) {
    const x = Math.floor(random() * columns);
    const y = Math.floor(random() * height);
    const around = isOpen(grid, x, y) ? 0 : openAround(grid, { x, y }).length;
    if (around === 0 || around > 2 || (around === 2 && random() > loops) || makesSquare(grid, x, y)) continue;
    grid[y][x] = ".";
    open++;
  }
  return grid;
}

interface Plan {
  size: [number, number];
  fruits: number;
  key?: boolean;
  door?: boolean;
  arrows?: number;
  bridges?: number;
  ice?: number;
  posts?: number;
  snakes?: number;
  length: [number, number];
}

const toRows = (grid: Grid) => grid.map((row) => row.join(""));
const without = (rows: readonly string[], tiles: RegExp) => rows.map((row) => row.replace(tiles, "."));

/** True when walking `path` by the real rules ends at the chest. */
function works(rows: readonly string[], path: readonly string[]) {
  let state = startMaze(rows);
  for (const name of path) {
    const move = stepMaze(rows, state, MAZE_STEPS.find((step) => step.name === name)!);
    if (move.blocked !== undefined || move.bitten) return false;
    if (move.atGoal) return true;
    state = move.state;
  }
  return false;
}

function draw(plan: Plan, random: Random): string[] | null {
  const [columns, height] = plan.size;
  const grid = carve(columns, height, .5 + random() * .1, .25 + random() * .4, random);
  const spots = grid.flatMap((row, y) => row.flatMap((tile, x) => tile === "." ? [{ x, y }] : []));
  const isEnd = (spot: MazeSpot) => openAround(grid, spot).length === 1;
  const free = (test: (spot: MazeSpot) => boolean = () => true) => spots.filter((spot) => grid[spot.y][spot.x] === "." && test(spot));
  const put = (tile: string, options: MazeSpot[]) => {
    if (!options.length) return false;
    const { x, y } = pick(options, random);
    grid[y][x] = tile;
    return true;
  };
  const straight = (spot: MazeSpot) => {
    const around = openAround(grid, spot);
    return around.length === 2 && around[0].dx === -around[1].dx && around[0].dy === -around[1].dy ? around : null;
  };

  // Kiko starts near the thumb and the chest waits at the far side.
  if (!put("G", free((spot) => isEnd(spot) && spot.y < height / 2)) || !put("S", free(({ y }) => y >= height - 2))) return null;
  for (let count = 0; count < (plan.snakes ?? 0); count++) {
    const sideways = random() < .5;
    if (!put(sideways ? "H" : "U", free(({ x, y }) => [1, 2].every((far) => grid[y + (sideways ? 0 : far)]?.[x + (sideways ? far : 0)] === ".")
      && ["H", "U"].every((tile) => findSpots(toRows(grid), tile).every((other) => Math.abs(other.x - x) + Math.abs(other.y - y) > 3))))) return null;
  }
  for (let count = 0; count < (plan.arrows ?? 0); count++) {
    const options = free((spot) => straight(spot) !== null);
    if (!options.length) return null;
    const spot = pick(options, random);
    const { dx, dy } = pick(straight(spot)!, random);
    grid[spot.y][spot.x] = dx ? (dx > 0 ? ">" : "<") : (dy > 0 ? "v" : "^");
  }
  for (let count = 0; count < (plan.bridges ?? 0); count++) {
    if (!put("=", free((spot) => straight(spot) !== null && openAround(grid, spot).every(({ dx, dy }) => grid[spot.y + dy][spot.x + dx] !== "=")))) return null;
  }
  for (let left = plan.ice ?? 0; left > 0;) {
    const spot = pick(free((item) => !isEnd(item)), random);
    if (!spot) return null;
    const { dx, dy } = pick(openAround(grid, spot), random);
    let made = 0;
    for (let far = 0; far < 3 && grid[spot.y + dy * far]?.[spot.x + dx * far] === "."; far++, made++) grid[spot.y + dy * far][spot.x + dx * far] = "I";
    left -= made;
  }
  if (plan.door && (!put("D", free((spot) => straight(spot) !== null)) || !put("B", free()))) return null;
  if (plan.key && !put("K", free(isEnd).length ? free(isEnd) : free())) return null;
  for (let post = 1; post <= (plan.posts ?? 0); post++) if (!put(String(post), free())) return null;
  for (let fruit = 0; fruit < plan.fruits; fruit++) {
    const ends = free(isEnd);
    if (!put("F", ends.length && random() < .75 ? ends : free())) return null;
  }
  return toRows(grid);
}

/** How good a map is, or -1 when it does not count. */
function score(rows: string[], plan: Plan): number {
  const path = solveMaze({ rows });
  if (path.length < plan.length[0] || path.length > plan.length[1]) return -1;
  for (const tiles of [plan.arrows && /[<>^v]/g, plan.bridges && /=/g, plan.door && /D/g, plan.snakes && /[HU]/g, plan.ice && /I/g]) {
    if (tiles && works(rows, solveMaze({ rows: without(rows, tiles) }))) return -1;
  }
  // Taking the nearest thing first should not always be the best plan.
  let state = startMaze(rows);
  let turns = 0;
  const walked = new Map<string, number>();
  path.forEach((name, index) => {
    if (index && path[index - 1] !== name) turns++;
    const move = stepMaze(rows, state, MAZE_STEPS.find((step) => step.name === name)!);
    if (move.blocked === undefined) state = move.state;
    walked.set(spotKey(state), (walked.get(spotKey(state)) ?? 0) + 1);
  });
  const repeats = path.length - walked.size;
  const things = rows.join("").replace(/[.X]/g, "").length;
  return turns + walked.size * .6 - repeats * .5 + things * .3;
}

/** Ages 5–6 get a small island, ages 9+ the big one with one more thing to plan for. */
function planFor(id: number, age: AgeGroup): Plan {
  const chapter = Math.ceil(id / 25);
  const place = (id - 1) % 25;
  const late = place / 24;
  const every = (count: number) => place % count === count - 1;
  const [young, old] = [age === "5-6", age === "9+"];
  const size: [number, number] = young
    ? [4 + (late > .4 ? 1 : 0), 4 + (chapter > 3 ? 1 : 0) + (late > .6 ? 1 : 0)]
    : [
      [5, 5, 5, 5, 5, 6, 6, 6][chapter - 1] + (late > .55 || old ? 1 : 0),
      [5, 6, 6, 6, 6, 6, 6, 7][chapter - 1] + (late > .25 || old ? 1 : 0) + (chapter === 1 && late > .7 ? 1 : 0),
    ];
  const fruits = young ? 1 + (late > .3 ? 1 : 0) + (chapter > 4 && late > .8 ? 1 : 0)
    : 2 + (late > .3 ? 1 : 0) + (late > .75 && chapter < 7 ? 1 : 0) + (old && late <= .75 ? 1 : 0);
  const base: Plan = { size, fruits, length: young ? [4, 22] : [8, 44] };
  // The younger children meet one new thing at a time.
  const extra = (plan: Partial<Plan>) => young ? {} : plan;
  switch (chapter) {
    case 1: return base;
    case 2: return { ...base, key: true };
    case 3: return { ...base, door: true, ...extra({ key: place > 8 && every(2) }) };
    case 4: return { ...base, arrows: young ? 1 : 1 + Math.round(late * 2), ...extra({ key: place > 6 && (every(3) || place > 21), door: place > 10 && every(4) }) };
    case 5: return { ...base, bridges: young ? 1 : 1 + Math.round(late * 2), ...extra({ key: place > 6 && (every(3) || place > 21), arrows: place > 12 && every(2) ? 1 : 0 }) };
    case 6: return { ...base, ice: 2 + Math.round(late * (young ? 1 : 4)), ...extra({ key: place > 6 && (every(3) || place > 21), door: place > 10 && every(4) }) };
    case 7: return young
      ? { ...base, snakes: place < 4 || place > 7 ? 1 : 0, posts: place < 4 || place % 2 ? 0 : 2, ...(place > 3 && place < 8 ? { posts: 2 } : {}) }
      : { ...base, snakes: place < 4 || place > 7 ? (late > .5 && every(2) ? 2 : 1) : 0, posts: place < 4 ? 0 : 2, key: place > 14 && every(3) };
    default: {
      const mixes: Partial<Plan>[] = [
        { door: true, key: true }, { snakes: 1, key: true }, { snakes: 1, arrows: 1 }, { bridges: 2, key: true }, { bridges: 1, arrows: 2 },
        { posts: 2, door: true }, { ice: 3, key: true }, { ice: 3, door: true }, { snakes: 1, bridges: 1 }, { posts: 2, snakes: 1, key: true },
      ];
      if (young) return { ...base, ...[{ door: true, key: true }, { snakes: 1, key: true }, { arrows: 1, key: true }, { bridges: 1, key: true }, { ice: 2, key: true }][place % 5] };
      return { ...base, ...mixes[place % 10], ...(late > .85 ? { snakes: 1, key: true } : {}) };
    }
  }
}

/** How many steps Kiko gets. The first maps of a chapter have no limit, so the new thing can be tried in peace. */
function energyFor(id: number, age: AgeGroup, shortest: number): number | undefined {
  const place = (id - 1) % 25;
  const late = place / 24;
  if (age === "5-6") return id < 76 || place < 8 ? undefined : shortest * 2 + 2;
  if (id < 8 || (id > 25 && place < 3)) return undefined;
  if (age === "9+") return shortest + Math.max(2, Math.ceil(shortest * (.3 - .2 * late)));
  return shortest + Math.max(4, Math.ceil(shortest * (.6 - .35 * late)));
}

/** From the easiest to the hardest map of each chapter, in points of `tuning.difficulty`. */
const CLIMB: Record<AgeGroup, (chapter: number) => [number, number]> = {
  "5-6": (chapter) => [5.5 + chapter * 1.3, 11.5 + chapter * 1.5 + (chapter === 8 ? 2 : 0)],
  "7-8": (chapter) => [10 + chapter * 2.2, 26 + chapter * 2.6],
  "9+": (chapter) => [17 + chapter * 2.3, 33 + chapter * 2.5],
};

const area = (rows: readonly string[], { x, y }: MazeSpot) => {
  const side = x < rows[0].length / 3 ? "kiri" : x >= rows[0].length * 2 / 3 ? "kanan" : "";
  const height = y < rows.length / 3 ? "atas" : y >= rows.length * 2 / 3 ? "bawah" : "";
  return [side, height].filter(Boolean).join(" ") || "tengah";
};

/** Bab 1 is recorded once, so its hints have to be true for the maps of every age. */
const CALM_HINTS = [
  "Cari dulu petinya, lalu bayangkan jalan mundur sampai ke Kiko.",
  "Tentukan dulu buah mana yang diambil lebih dulu, baru melangkah.",
  "Kalau jalannya buntu, putar balik saja. Coba cabang yang lain.",
  "Simpan buah yang dekat peti untuk terakhir, supaya tidak bolak-balik.",
  "Gambar jalannya dengan jarimu, lalu lihat Kiko melompat.",
  "Ikuti jalannya dengan mata dulu, baru gerakkan Kiko.",
  "Buah di jalan buntu paling enak diambil saat Kiko lewat di dekatnya.",
  "Lihat seluruh pulau dulu. Di mana saja buahnya?",
  "Ada lebih dari satu jalan. Pilih yang paling pendek!",
  "Hitung dulu petaknya sebelum Kiko melompat.",
  "Buah yang paling dekat belum tentu yang harus diambil pertama.",
  "Peti baru terbuka kalau semua buah sudah terkumpul.",
];

/** Tells something true about the best way through this very map. */
function hintFor(id: number, rows: readonly string[], recent: readonly string[]): string {
  const path = solveMaze({ rows });
  const visits: { tile: string; where: string }[] = [];
  let state = startMaze(rows);
  for (const name of path) {
    const move = stepMaze(rows, state, MAZE_STEPS.find((step) => step.name === name)!);
    if (move.blocked !== undefined) throw new Error(`level ${id}`);
    for (const spot of move.trail) {
      const tile = rows[spot.y][spot.x];
      const isNew = (tile === "F" && !state.fruits.includes(spotKey(spot))) || (tile === "K" && !state.hasKey) || (tile === "B" && !state.doorOpen);
      if (isNew) visits.push({ tile, where: area(rows, spot) });
    }
    state = move.state;
  }
  const fruits = visits.filter(({ tile }) => tile === "F");
  const first = fruits[0].where;
  const last = fruits.at(-1)!.where;
  const flat = rows.join("");
  const order = visits.map(({ tile }) => tile);
  const facts: string[] = [];
  if (/[HU]/.test(flat)) facts.push("Ular bergerak setiap kali Kiko melangkah. Lihat jejaknya, lalu lewat saat ia menjauh.", `Lihat ke mana ular merayap. Mulai dari buah di ${first}.`, "Kalau ular menghadang, mundur dulu selangkah.", `Ular punya jalur tetap. Buah di ${last} paling enak diambil terakhir.`);
  if (flat.includes("=")) facts.push("Jembatan runtuh setelah dilewati. Pikirkan dulu sebelum menyeberang.", `Ambil buah di ${first} dulu. Jembatannya cuma bisa dilewati sekali.`, `Sisakan buah di ${last} untuk terakhir, supaya tidak terjebak di seberang.`);
  if (/[<>^v]/.test(flat)) facts.push(`Panah cuma bisa dilewati satu arah. Mulai dari buah di ${first}.`, `Sebelum masuk panah, pastikan masih ada jalan ke buah di ${last}.`, "Coba telusuri panahnya dengan mata dulu, baru melangkah.");
  if (flat.includes("I")) facts.push("Di atas es Kiko terus meluncur sampai ada yang menghentikan.", `Bayangkan dulu tempat Kiko berhenti. Buah di ${first} bisa diambil duluan.`, `Kalau kelewatan, coba meluncur dari sisi lain. Buah terakhir ada di ${last}.`);
  if (flat.includes("1")) facts.push("Nyalakan lentera 1 dulu, baru lentera 2.", `Urutan lentera penting. Sambil jalan, ambil buah di ${first}.`, `Setelah dua lentera menyala, jangan lupa buah di ${last}.`);
  if (flat.includes("D")) {
    const button = area(rows, findSpot(rows, "B")!);
    facts.push(`Tombol pembuka pagar ada di ${button}.`, order[0] === "B" ? `Injak dulu tombol di ${button}, baru kumpulkan buahnya.` : `Ambil buah di ${first} sambil menuju tombol di ${button}.`);
  }
  if (flat.includes("K")) {
    const key = area(rows, findSpot(rows, "K")!);
    facts.push(`Peti ini digembok. Kuncinya ada di ${key}.`, order[0] === "K" ? `Ambil kunci di ${key} dulu karena paling dekat.` : order.at(-1) === "K" ? `Kumpulkan buahnya dulu. Kunci di ${key} diambil terakhir.` : `Kunci di ${key} bisa diambil sambil mengumpulkan buah.`);
  }
  if (/^[SFGX.]+$/.test(flat)) facts.push(
    `Mulai dari buah di ${first}, lalu lanjut ke yang lain.`,
    `Simpan buah di ${last} untuk terakhir, supaya tidak bolak-balik.`,
    `Ada ${fruits.length} buah. Tentukan urutannya dulu, baru melangkah.`,
    `Buah di ${first} paling enak diambil duluan. Setelah itu, cari jalan ke ${last}.`,
    `Cari dulu petinya, lalu bayangkan jalan mundur sampai ke buah di ${last}.`,
    `Ada buah di ${first} dan di ${last}. Mana yang lebih dekat dengan Kiko?`,
    `Kalau jalannya buntu, putar balik. Jangan lupa buah di ${last}.`,
    `Gambar jalan ke buah di ${first} dengan jarimu.`,
    `Hemat langkahmu. Dari buah di ${last}, Kiko bisa langsung ke peti.`,
  );
  const fresh = facts.filter((fact) => !recent.includes(fact));
  return pick(fresh.length ? fresh : facts, randomFrom(id));
}

/** The chapters are made side by side: this script starts itself once per chapter, with ONLY=1…8, and reads what they print. */
const ONLY = Number(process.env.ONLY ?? 0);
const AT_ONCE = 4;
const RUNNER = ["scripts/run-ts.mjs", "scripts/generate-maze-levels.ts"];
const AGES: readonly AgeGroup[] = ["7-8", "5-6", "9+"];
type Version = Pick<MazeLevel, "rows" | "energy" | "hint">;
type Level = { id: number; title: string; versions: Record<AgeGroup, Version> };
const levels: Level[] = [];
const score78: number[] = [];

for (const age of AGES) {
  const used = new Set<string>();
  let before = 0;
  let drawn = 0;
  for (let id = ONLY * 25 - 24; ONLY && id <= ONLY * 25; id++) {
    const chapter = Math.ceil(id / 25);
    const place = (id - 1) % 25;
    if (place === 0) before = 0;
    const [low, high] = CLIMB[age](chapter);
    // Bab 1 goes on from the last map drawn by hand.
    const goal = chapter === 1 ? drawn + (high - drawn) * (place - 4) / 20 : low + (high - low) * place / 24;
    const measure = (rows: readonly string[]) => tuning.difficulty({ id, title: "", hint: "", rows, energy: energyFor(id, age, solveMaze({ rows }).length) });
    const plan = planFor(id, age);
    const random = randomFrom(id * 7919 + AGES.indexOf(age) * 104_729);
    let best: { rows: string[]; value: number; points: number } | null = null;
    const found = { tries: 0, valid: 0 };
    if (id <= 5) best = { rows: HAND_MADE[id - 1].maps[age], value: 0, points: measure(HAND_MADE[id - 1].maps[age]) };
    for (; id > 5 && found.valid < 30 && found.tries < (best ? 3000 : 100_000); found.tries++) {
      const rows = draw(plan, random);
      if (!rows || used.has(rows.join("/"))) continue;
      const looks = score(rows, plan);
      if (looks < 0) continue;
      const nearest = nearestFirst(rows);
      const shortest = solveMaze({ rows }).length;
      const energy = energyFor(id, age, shortest);
      if (age === "5-6" && (nearest === null || nearest > (energy ?? 99))) continue;
      // Taking the nearest thing first uses too many steps, or ends without a way on.
      if (age === "9+" && nearest !== null && nearest - shortest < 2) continue;
      const points = measure(rows);
      // Never easier than the map before it, nor than the map for younger children.
      if (points < before || (age === "5-6" && points >= score78[id - 1]) || (age === "9+" && points <= score78[id - 1])) continue;
      // Every chapter starts harder than the one before it did.
      if (place === 0 && points < goal - .2) continue;
      found.valid++;
      const value = looks * .1 - (points > goal ? 3 * (points - goal) : goal - points);
      if (!best || value > best.value) best = { rows, value, points };
    }
    if (!best) throw new Error(`Tidak ada peta untuk Level ${id}, umur ${age}, sesudah ${before}: ${JSON.stringify(plan)}`);
    if (best.points < before) throw new Error(`Level ${id} umur ${age}: ${before} -> ${best.points}`);
    before = best.points;
    if (id === 5) drawn = before;
    if (age === "7-8") score78[id - 1] = best.points;
    used.add(best.rows.join("/"));
    const recent = levels.slice(Math.max(0, id - 25), id - 1).filter(Boolean).map(({ versions }) => versions[age].hint);
    const level = levels[id - 1] ??= { id, title: id <= 5 ? HAND_MADE[id - 1].title : TITLES[chapter - 1][chapter === 1 ? id - 6 : place], versions: {} as Record<AgeGroup, Version> };
    level.versions[age] = {
      rows: best.rows,
      energy: energyFor(id, age, solveMaze({ rows: best.rows }).length),
      hint: id <= 5 ? HAND_MADE[id - 1].hint : id <= 25 ? CALM_HINTS[(id - 6) % CALM_HINTS.length] : hintFor(id, best.rows, recent),
    };
    console.error(age, id, best.points, goal.toFixed(1), best.rows.join("/"), found.tries);
  }
}

if (ONLY) {
  console.log(JSON.stringify(levels.filter(Boolean)));
  process.exit(0);
}
const waiting = [1, 2, 3, 4, 5, 6, 7, 8];
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let chapter = waiting.shift(); chapter; chapter = waiting.shift()) {
    const { stdout } = await promisify(execFile)(process.execPath, RUNNER, { env: { ...process.env, ONLY: String(chapter) } });
    for (const level of JSON.parse(stdout) as Level[]) levels[level.id - 1] = level;
    console.log(`Bab ${chapter} selesai`);
  }
}));
if (new Set(levels.flatMap(({ versions }) => AGES.map((age) => age + versions[age].rows.join("/")))).size !== 600) throw new Error("Ada peta yang sama.");

for (const { id, versions } of levels) for (const age of AGES) {
  const { rows, energy = Infinity } = versions[age];
  const { length } = solveMaze({ rows });
  if (!length || length > energy || !findSpots(rows, "F").length) throw new Error(`Level ${id} untuk umur ${age} tidak bisa selesai`);
}

const pack = ({ rows, energy, hint }: Version, base?: string) => [rows.join("/"), energy ?? 0, ...(hint === base ? [] : [hint])];
writeFileSync("src/data/levels/maze.ts", `import type { MazeLevel } from "@/data/logic-levels";

/** Map with the rows joined by "/", step limit (0 = none), and the hint when it differs from the one for 7–8. */
type Version = readonly [map: string, energy: number, hint?: string];

/**
 * Made by scripts/generate-maze-levels.ts. The legend of the tiles is in logic-levels.ts.
 * One line per level: title, 7–8, 5–6, 9+.
 */
const PACKED: readonly (readonly [title: string, middle: Version, young: Version, old: Version])[] = [
${levels.map(({ title, versions }) => {
  const { hint } = versions["7-8"];
  return `  ${JSON.stringify([title, pack(versions["7-8"]), pack(versions["5-6"], hint), pack(versions["9+"], hint)])},`;
}).join("\n")}
];

const version = ([map, energy, hint]: Version) => ({ map, ...(energy ? { energy } : {}), ...(hint ? { hint } : {}) });

export const MAZE_LEVELS: MazeLevel[] = PACKED.map(([title, [map, energy, hint], young, old], index) => ({
  id: index + 1,
  title,
  hint: hint!,
  rows: map.split("/"),
  ...(energy ? { energy } : {}),
  ages: { "5-6": version(young), "9+": version(old) },
}));
`);
console.log(`${levels.length} level ditulis.`);
