import { writeFileSync } from "node:fs";
import type { AgeGroup } from "../src/lib/age-group";
import { canWinStars, isStarsPlayable, startStars, type StarsPuzzle } from "../src/lib/stars-rules";
import { starsDifficulty } from "../src/lib/tuning/stars";
import { assertUnique, growCurve, pairHints, type Random } from "./level-curve";

/** Writes src/data/challenges/stars.ts. Run: pnpm generate:stars */

const TITLES = [
  // Bab 1: ambil bintang terakhir
  "Bintang Terakhir", "Kerlip Kecil", "Sisakan untuk Kiko", "Hitung Mundur", "Langit Senja", "Kantong Bintang", "Kiko Mulai Paham", "Dua Langkah ke Depan", "Kerlip Berpasangan", "Malam yang Cerah",
  "Jejak Bintang", "Sisa yang Pas", "Bintang di Atas Bukit", "Kelipatan Rahasia", "Langit Penuh Kerlip", "Pilihan Malam", "Ambil Banyak atau Sedikit", "Kerlip di Jendela", "Rencana Malam Ini", "Sisa di Ujung Jalan",
  "Putaran Panjang", "Langit Tanpa Awan", "Tantangan Kiko", "Hujan Bintang", "Juara Langit Malam",
  // Bab 2: yang terakhir kalah
  "Jangan yang Terakhir", "Simpan Satu untuk Kiko", "Bintang Panas", "Awas Bintang Akhir", "Kebalikan", "Jebakan Kecil", "Satu yang Tersisa", "Bukan Aku", "Oper ke Kiko", "Jangan Habiskan Semua",
  "Bintang Kembar", "Pikir Terbalik", "Hindari Ujungnya", "Titipan untuk Kiko", "Jebakan di Langit", "Bintang yang Ditolak", "Geser Hitungan", "Mundur Selangkah", "Pilih yang Aman", "Langkah Terbalik",
  "Bintang Terakhir untuk Kiko", "Siapa yang Terjebak", "Malam Kebalikan", "Jebakan Besar", "Juara Terbalik",
  // Bab 3: langkah aneh
  "Loncatan Kecil", "Langkah Ganjil", "Lompat Angka", "Tangga Angka", "Lompatan Katak", "Sedikit atau Banyak", "Angka yang Hilang", "Pilihan Aneh", "Jarak Bintang", "Hitungan Unik",
  "Tangan Raksasa", "Kecil atau Besar", "Loncat Jauh", "Angka Pilihan Kiko", "Tidak Berurutan", "Kejutan di Langit", "Bermacam Ambilan", "Raup Bintang", "Langkah Campuran", "Sedikit Lalu Banyak",
  "Aneh Tapi Terbalik", "Awas Langkah Ganjil", "Lompatan Jebakan", "Hitungan Raksasa", "Juara Langkah Aneh",
  // Bab 4: awan bintang
  "Dua Awan", "Awan Bertetangga", "Samakan Isinya", "Awan Besar dan Kecil", "Meniru Kiko", "Awan Berisi", "Kiri atau Kanan", "Isi yang Seimbang", "Awan Bergeser", "Pilih Satu Awan",
  "Tiga Awan", "Awan Kecil Ikut", "Kelompok Kerlip", "Awan Berbaris", "Tiga Kantong Langit", "Awan Gemuk", "Bagi Tiga", "Awan Pengecoh", "Awan yang Kosong", "Susun Kesamaan",
  "Mendung Berbintang", "Tiga Awan Besar", "Awan Penuh Rahasia", "Badai Bintang", "Juara Awan",
  // Bab 5: barisan bintang
  "Kalung Bintang", "Bintang Bersebelahan", "Belah di Tengah", "Dua Sisi Sama", "Cermin Langit", "Rantai Kerlip", "Ambil dari Tengah", "Potongan Kalung", "Tetangga Bintang", "Celah Kecil",
  "Kalung yang Putus", "Barisan Panjang", "Ujung ke Ujung", "Sisa Berpasangan", "Ruang di Antara", "Teman Sebelah", "Potong yang Tepat", "Kalung Tiga Bagian", "Bintang Sendirian", "Rantai Pecah",
  "Deretan Cahaya", "Kalung Raja Langit", "Celah Rahasia", "Rantai Terpanjang", "Juara Barisan",
  // Bab 6: roket ke bulan
  "Roket ke Bulan", "Awan Badai", "Lompati Petir", "Pijakan Aman", "Satu Roket Berdua", "Mendarat Tepat", "Jalur Berkelok", "Petir di Depan", "Bulan Sudah Dekat", "Terbang Rendah",
  "Dua Badai", "Celah di Antara Badai", "Rem Sebelum Petir", "Rute Malam", "Mesin Penuh", "Badai Kembar", "Pilot Cermat", "Memutar Lewat Langit", "Petir Beruntun", "Bahan Bakar Roket",
  "Perjalanan Jauh", "Badai Tiga Lapis", "Pendaratan Sulit", "Misi Bulan Purnama", "Juara Pilot",
  // Bab 7: bintang ajaib
  "Bintang Ajaib", "Main Sekali Lagi", "Dua Giliran", "Hadiah di Tengah", "Giliran Tambahan", "Kerlip Merah Muda", "Kejar yang Ajaib", "Jangan Beri Kiko", "Bintang Bonus", "Loncat ke Hadiah",
  "Dua Bintang Ajaib", "Ajaib Beruntun", "Sihir di Langit", "Rebutan Bonus", "Umpan Berkilau", "Pancing Kiko", "Bonus atau Jebakan", "Lewati Saja", "Jarak Ajaib", "Giliran Berantai",
  "Tiga Keajaiban", "Langit Penyihir", "Rantai Bonus", "Malam Ajaib", "Juara Sihir",
  // Bab 8: siapa mulai dulu
  "Siapa Mulai Dulu", "Aku atau Kiko", "Pilih Giliran", "Mengalah untuk Menang", "Lihat Dulu Baru Pilih", "Kalung dan Giliran", "Mulai dari Tengah", "Undang Kiko Dulu", "Belahan Pertama", "Sopan tapi Cerdik",
  "Awan dan Giliran", "Sudah Seimbang", "Kiko Duluan Saja", "Awan yang Menentukan", "Giliran Emas", "Kapten Roket", "Pilot Pertama", "Badai dan Giliran", "Lepas Landas Kedua", "Rute Penentu",
  "Sihir dan Giliran", "Ajaib Siapa Dulu", "Duel di Langit", "Malam Penentuan", "Raja Rebut Bintang",
];

const HINTS = [
  pairHints([
    "Yang mengambil bintang terakhir menang.", "Hitung dulu semua bintangnya.", "Kamu dan Kiko bergantian mengambil.", "Bayangkan akhir permainannya.", "Jangan terburu-buru mengambil.",
  ], [
    "Pikirkan berapa sisanya untuk Kiko.", "Sisakan jumlah yang tidak bisa dihabiskan Kiko.", "Setelah kamu, Kiko bisa mengambil berapa?", "Coba hitung mundur dari bintang terakhir.", "Pilih jumlah yang membuat Kiko bingung.",
  ]),
  pairHints([
    "Sekarang kebalikannya, yang mengambil terakhir kalah.", "Bintang terakhir itu jebakan.", "Biarkan Kiko mengambil yang terakhir.", "Awas, jangan sampai kamu yang menghabiskan.", "Aturannya terbalik dari bab pertama.",
  ], [
    "Usahakan tersisa satu untuk Kiko.", "Hitung mundur dari satu bintang.", "Pikirkan sisa setelah giliranmu.", "Lihat dulu apa yang bisa Kiko ambil.", "Pelan-pelan, hitung sisanya.",
  ]),
  pairHints([
    "Baca dulu pilihan ambilnya.", "Ada jumlah yang tidak boleh diambil.", "Pilihan ambilnya tidak berurutan.", "Langkah kecil dan besar sama pentingnya.", "Angka pilihannya aneh, ya?",
  ], [
    "Cari sisa yang sulit untuk Kiko.", "Coba mulai berpikir dari bintang yang tersisa sedikit.", "Bayangkan balasan Kiko untuk setiap pilihan.", "Hitung sisa untuk tiap pilihan.", "Jumlah kecil kadang lebih baik.",
  ]),
  pairHints([
    "Bintangnya ada di beberapa awan.", "Satu giliran hanya untuk satu awan.", "Bandingkan isi semua awan.", "Pilih awan dulu, baru ambil bintangnya.", "Awan yang kosong tidak dipakai lagi.",
  ], [
    "Kalau dua awan isinya sama, kamu bisa meniru Kiko.", "Coba buat isinya seimbang.", "Lihat awan mana yang paling banyak isinya.", "Pikirkan awan mana yang akan dipilih Kiko.", "Jangan habiskan awan terlalu cepat.",
  ]),
  pairHints([
    "Hanya bintang yang bersebelahan yang boleh diambil bersama.", "Mengambil dari tengah membelah barisannya.", "Celah kosong memisahkan bintang.", "Lihat potongan barisan yang tersisa.", "Setiap ambilan bisa membuat potongan baru.",
  ], [
    "Dua potongan yang sama panjang itu menguntungkan.", "Coba tiru langkah Kiko di sisi lain.", "Bintang yang sendirian hanya bisa diambil satu.", "Hitung panjang tiap potongannya.", "Cari titik tengah yang pas.",
  ]),
  pairHints([
    "Roketnya dipakai bergantian.", "Angka menunjukkan sisa langkah ke bulan.", "Roket tidak boleh berhenti di awan badai.", "Yang mendaratkan roket di bulan menang.", "Lihat letak awan badainya dulu.",
  ], [
    "Pilih pijakan yang membuat Kiko sulit.", "Badai bisa membatasi langkah Kiko.", "Hitung mundur dari bulan.", "Jangan berhenti terlalu dekat dengan bulan.", "Bayangkan ke mana Kiko bisa terbang.",
  ]),
  pairHints([
    "Berhenti di bintang ajaib memberi giliran lagi.", "Bintang berkilau punya lingkaran putus-putus.", "Kiko juga bisa mendapat giliran tambahan.", "Hitung jarak ke bintang ajaib.", "Bintang diambil berurutan dari depan.",
  ], [
    "Pikirkan siapa yang akan sampai ke sana.", "Giliran tambahan harus dipakai dengan cermat.", "Jangan memberi jalan mudah untuk Kiko.", "Rencanakan dua langkah sekaligus.", "Kadang lebih baik melewatinya.",
  ]),
  pairHints([
    "Kamu yang memilih siapa mulai dulu.", "Mulai duluan tidak selalu lebih baik.", "Lihat permainannya sebelum memilih giliran.", "Apakah pemain pertama bisa menang di sini?", "Pilih giliran seperti seorang juara.",
  ], [
    "Bayangkan langkah pertamamu.", "Kalau tidak ada langkah bagus, biarkan Kiko dulu.", "Pakai cara dari bab sebelumnya.", "Hitung mundur dari akhir permainan.", "Setelah itu, jaga sisanya sampai selesai.",
  ]),
].flat();

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const SMOOTH = [[1, 2], [1, 2, 3], [1, 2, 3, 4]];
const ODD = [[1, 3], [1, 4], [1, 3, 4], [1, 2, 4], [1, 2, 5], [1, 4, 5], [1, 3, 5]];
/** Most stars that fit well in the sky of each age. */
const MOST = { "5-6": 14, "7-8": 18, "9+": 22 } as const;

function make(random: Random, chapter: number, place: number, age: AgeGroup): StarsPuzzle | null {
  const { int, pick, shuffle } = random;
  const most = MOST[age];
  const withKiko = (puzzle: StarsPuzzle): StarsPuzzle | null => {
    // Kiko guesses for the youngest, sees only the end for 7–8, and plays without mistakes for 9+.
    const part = age === "5-6" ? int(0, 45) / 100 : age === "7-8" ? int(25, 80) / 100 : int(60, 130) / 100;
    const result = part < 1 ? { ...puzzle, kikoSees: Math.round(puzzle.total * part) } : puzzle;
    if (puzzle.total <= Math.max(...puzzle.moves) || !isStarsPlayable(result)) return null;
    return puzzle.choosesFirst || canWinStars(result, startStars(result)) ? result : null;
  };
  const heap = (sets: readonly (readonly number[])[]): StarsPuzzle => ({ total: int(3, most), moves: pick(sets) });
  const smooth = SMOOTH.slice(0, age === "9+" ? 3 : 2);
  const piles = (count: number): StarsPuzzle => {
    const sizes = Array.from({ length: count }, () => int(1, age === "5-6" ? 5 : age === "7-8" ? 7 : 8));
    return { game: "piles", piles: sizes, total: sizes.reduce((sum, size) => sum + size, 0), moves: pick(smooth.slice(0, 2)) };
  };
  const special = (total: number, count: number, first: number) => shuffle(range(first, total - 1)).slice(0, count).toSorted((a, b) => a - b);
  const row = (): StarsPuzzle => {
    const total = int(4, age === "5-6" ? 10 : age === "7-8" ? 12 : 14);
    const gaps = place < 5 ? 0 : int(0, 2);
    return {
      game: "row", total, moves: pick(place > 14 ? [[1, 2, 3], [1, 2]] : [[1, 2]]),
      ...(gaps ? { special: shuffle(range(1, total - 2)).slice(0, gaps).toSorted((a, b) => a - b) } : {}),
    };
  };
  const path = (count: number): StarsPuzzle => {
    const total = int(6, most + 1);
    return { game: "path", total, moves: pick(smooth.slice(0, 2)), special: special(total, count, 1) };
  };
  const magic = (count: number): StarsPuzzle => {
    const total = int(6, most);
    return { game: "magic", total, moves: pick(smooth.slice(0, 2)), special: special(total, count, 2) };
  };
  switch (chapter) {
    case 1: return withKiko(heap(smooth));
    case 2: return withKiko({ ...heap(smooth), lastLoses: true });
    case 3: return withKiko({ ...heap(ODD), ...(place > 19 ? { lastLoses: true } : {}) });
    case 4: return withKiko(piles(place < 10 ? 2 : 3));
    case 5: return withKiko(row());
    case 6: return withKiko(path(place < 10 ? 1 : place < 20 ? 2 : 3));
    case 7: return withKiko(magic(place < 10 ? 1 : place < 20 ? 2 : 3));
    default: return withKiko({ ...(place < 5 ? heap([...smooth, ...ODD]) : place < 10 ? row() : place < 15 ? piles(3) : place < 20 ? path(2) : magic(2)), choosesFirst: true });
  }
}

assertUnique("Judul", TITLES);
assertUnique("Petunjuk", HINTS);
const curve = growCurve<StarsPuzzle>({
  seed: 1201,
  make,
  score: starsDifficulty,
  tries: 160,
  key: ({ game, total, moves, special, piles, lastLoses, choosesFirst, kikoSees }) =>
    JSON.stringify([game, total, moves, special, piles?.toSorted((a, b) => a - b), lastLoses, choosesFirst, kikoSees]),
  fixed: { 1: { "5-6": { total: 3, moves: [1] }, "7-8": { total: 2, moves: [1, 2] }, "9+": { total: 5, moves: [1, 2] } } },
  ranges: {
    "5-6": [[3, 7], [4, 9], [4.8, 10.5], [8, 13], [9, 15], [11, 17.5], [13, 20], [14, 22]],
    "7-8": [[6, 13], [7.5, 16], [9, 18.5], [13, 22], [14.5, 25], [18, 28], [20, 31], [22, 34]],
    "9+": [[10, 20], [12, 25], [14, 28], [20, 34], [22, 38], [27, 42], [30, 47], [33, 52]],
  },
});

const line = (index: number) => {
  const level = { id: index + 1, title: TITLES[index], hint: HINTS[index], ...curve["7-8"][index], ages: { "5-6": curve["5-6"][index], "9+": curve["9+"][index] } };
  return `  ${JSON.stringify(level)},`;
};
writeFileSync("src/data/challenges/stars.ts", `import type { StarsLevel } from "@/lib/stars-rules";

/** Made by scripts/generate-stars-levels.ts. Every field is explained at \`StarsPuzzle\`. */
const LEVELS: readonly Omit<StarsLevel, "kind">[] = [
${TITLES.map((_, index) => line(index)).join("\n")}
];

export const STARS_LEVELS: StarsLevel[] = LEVELS.map((level) => ({ kind: "stars", ...level }));
`);
console.log("200 level Rebut Bintang ditulis.");
