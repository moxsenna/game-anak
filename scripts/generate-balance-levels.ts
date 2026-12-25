import { writeFileSync } from "node:fs";
import { lookupGameAsset } from "../src/components/game/assets/game-asset-registry";
import type { AgeGroup } from "../src/lib/age-group";
import type { BalanceLevelConfig } from "../src/lib/game-types";
import { countMoves, tuning } from "../src/lib/tuning/balance";
import { sum } from "../src/lib/tuning/number-effort";
import { between, buildWorld, levelFile, pick, shuffle, split, withMistakes, type Puzzle, type Random, type Spot } from "./age-level-builder";

/**
 * Makes the 200 levels of Timbangan Ajaib for all three ages.
 * Run: node scripts/run-ts.mjs scripts/generate-balance-levels.ts
 */

type Balance = Puzzle<BalanceLevelConfig>;

const TITLES = [
  // Bab 1: isi sisi kanan
  ["Timbangan Pertama", "Pasar Pagi", "Bantu Ibu Buah", "Apel dan Jeruk", "Sedikit Lagi",
    "Keranjang Kecil", "Kanan Butuh Teman", "Panen Pertama", "Toko di Tikungan", "Bekal Piknik",
    "Hitung dengan Mata", "Tumpukan Apel", "Jeruk Manis", "Antre di Pasar", "Kebun Belakang",
    "Tiga Apel Bersaudara", "Pilih yang Pas", "Gerobak Buah", "Rahasia Penjual", "Pesanan Rubah",
    "Santai di Pasar", "Buah untuk Panda", "Keranjang Penuh", "Pasar Hampir Tutup", "Juara Pasar Buah"],
  // Bab 2: celah bisa di kiri atau kanan
  ["Sekarang Sisi Kiri", "Kiri Kurang Satu", "Giliran Kiri", "Cermin Timbangan", "Bantu Sisi Kiri",
    "Kiri atau Kanan?", "Celah yang Pindah", "Lihat Dua Arah", "Tukar Tempat", "Papan Goyang",
    "Kiri Minta Tolong", "Ayun ke Kanan", "Dermaga Buah", "Perahu Seimbang", "Dua Penumpang",
    "Muatan Kapal", "Jangan Sampai Miring", "Pelabuhan Ramai", "Nakhoda Kecil", "Peti di Geladak",
    "Laut Tenang", "Pulau Seberang", "Ombak Kecil", "Badai Sebentar", "Juara Dermaga"],
  // Bab 3: dua celah
  ["Dua Tempat Kosong", "Sepasang Pir", "Dua Sekaligus", "Teman Berdua", "Pir Kembar",
    "Dua di Kiri", "Gandengan Tangan", "Bagi Dua", "Dua Langkah", "Pasangan Serasi",
    "Isi Kedua Sisi", "Satu Kiri Satu Kanan", "Adil untuk Semua", "Beda Tapi Seimbang", "Kakak dan Adik",
    "Banyak Pilihan", "Pasangan Rahasia", "Dua Kursi Kosong", "Coba Cara Lain", "Kereta Dua Gerbong",
    "Dua Sahabat", "Makan Bersama", "Pesta Pir", "Dua Kejutan", "Juara Berpasangan"],
  // Bab 4: pindahkan satu balok
  ["Balok Pindah Rumah", "Dari Berat ke Ringan", "Satu Saja", "Lompat ke Seberang", "Geser Sedikit",
    "Pindahan Tikus", "Balok yang Tepat", "Terlalu Berat di Sana", "Jembatan Balok", "Angkut Barang",
    "Truk Pindahan", "Balok Mana, Ya?", "Setengah dari Selisih", "Jangan Terkecoh", "Pindah Kamar",
    "Gudang Berantakan", "Balok Penyamar", "Banyak Tumpukan", "Kuli Kecil", "Rak yang Miring",
    "Beres-Beres Santai", "Satu Kali Angkat", "Gudang Rapi", "Tumpukan Tinggi", "Juara Pindahan"],
  // Bab 5: ganti satu balok
  ["Tukar Satu Balok", "Balok Baru", "Lepas Lalu Ganti", "Kebesaran", "Kekecilan",
    "Bengkel Timbangan", "Suku Cadang", "Ganti yang Kiri", "Ganti yang Kanan", "Montir Cilik",
    "Pilih Penggantinya", "Balok Aus", "Bongkar Pasang", "Ukuran yang Cocok", "Tukar Tambah",
    "Dua Calon Balok", "Bengkel Sibuk", "Balok Cadangan", "Reparasi Cepat", "Mesin Mogok",
    "Servis Ringan", "Ganti Oli", "Kunci Pas", "Uji Jalan", "Juara Bengkel"],
  // Bab 6: benda misterius
  ["Isi Kotak Apa?", "Kotak Tertutup", "Tebak Beratnya", "Siapa di Dalam?", "Hadiah Misterius",
    "Detektif Timbangan", "Benda Berkilau", "Peti Kecil", "Bola Ramalan", "Kado Ulang Tahun",
    "Petunjuk Tersembunyi", "Kaca Pembesar", "Jejak di Timbangan", "Boneka Gembul", "Mahkota Raja",
    "Sepasang Rahasia", "Benda Kembar", "Harta Karun", "Peta Lama", "Ruang Bawah Tanah",
    "Teka-Teki Ringan", "Tamu Bertopeng", "Kotak Musik", "Pintu Terakhir", "Juara Detektif"],
  // Bab 7: dua timbangan
  ["Timbangan Petunjuk", "Lihat yang Kecil Dulu", "Dari Kecil ke Besar", "Dua Timbangan", "Sambungkan Petunjuk",
    "Surat dari Kiko", "Petunjuk Pertama", "Ingat Beratnya", "Langkah Berikutnya", "Kunci Jawaban",
    "Laboratorium", "Percobaan Kecil", "Catatan Ilmuwan", "Tabung Ajaib", "Resep Rahasia",
    "Petunjuk Ganda", "Rantai Pikiran", "Rumus Tersembunyi", "Mikroskop", "Profesor Rubah",
    "Istirahat di Lab", "Percobaan Ulang", "Penemuan Baru", "Pameran Sains", "Juara Laboratorium"],
  // Bab 8: pilih caramu sendiri
  ["Pindah atau Ganti?", "Pilih Caramu", "Dua Jalan Keluar", "Bebas Berpikir", "Caramu Boleh Beda",
    "Coba yang Mudah", "Tukang Kayu", "Pikir Dua Kali", "Jalan Pintas", "Akal Kancil",
    "Hanya Satu yang Bisa", "Pintu yang Benar", "Rencana A", "Rencana B", "Uji Strategi",
    "Papan Catur", "Langkah Cerdik", "Banyak Balok Banyak Akal", "Siasat Rubah", "Meja Juri",
    "Pemanasan Final", "Babak Penyisihan", "Semifinal", "Final Timbangan", "Juara Timbangan Ajaib"],
];

/** Total on one side at the start and the end of each chapter. */
const TOTALS: Record<AgeGroup, readonly (readonly [number, number])[]> = {
  "5-6": [[3, 13], [5, 15], [4, 14], [6, 16], [7, 17], [9, 19], [7, 18], [8, 20]],
  "7-8": [[10, 38], [12, 44], [14, 44], [16, 50], [18, 52], [16, 56], [14, 50], [22, 60]],
  "9+": [[22, 60], [26, 64], [28, 68], [30, 72], [34, 76], [32, 80], [28, 74], [40, 84]],
};
const HIGHEST: Record<AgeGroup, number> = { "5-6": 10, "7-8": 30, "9+": 45 };
/** Tiny blocks between big ones are only clutter. */
const LOWEST: Record<AgeGroup, number> = { "5-6": 1, "7-8": 2, "9+": 4 };
/** The curve that the measured difficulty follows. */
const CURVE = {
  "5-6": [[0.9, 3.2], [1.3, 3.6], [3.4, 5.8], [3.6, 6], [3.7, 6.3], [3.9, 6.8], [4.2, 7.4], [4.5, 8]],
  "7-8": [[2.2, 8], [2.6, 8.3], [4.8, 9.6], [4.9, 10.2], [5.1, 10.8], [5.4, 11.4], [6.2, 13.5], [6.6, 15]],
  "9+": [[4.2, 11.4], [4.8, 12], [6.6, 13], [7, 13.8], [7.4, 14.4], [8, 15], [8.6, 17], [9.4, 18.6]],
} as const satisfies Record<AgeGroup, readonly (readonly [number, number])[]>;

const OBJECTS = ["🎁", "💎", "🧸", "🔮", "👑", "📦", "🏆", "🪁"];
/** One entry per beat of five levels: how many blocks. */
const BLOCKS: Record<AgeGroup, { full: readonly (readonly [number, number])[]; open: readonly (readonly [number, number])[] }> = {
  "5-6": { full: [[1, 2], [2, 2], [2, 2], [2, 3], [2, 3]], open: [[1, 1], [1, 1], [1, 1], [1, 2], [1, 2]] },
  "7-8": { full: [[2, 2], [2, 2], [2, 3], [2, 3], [3, 3]], open: [[1, 1], [1, 2], [1, 2], [2, 2], [2, 3]] },
  "9+": { full: [[2, 3], [3, 3], [3, 3], [3, 4], [3, 4]], open: [[1, 2], [2, 2], [2, 2], [2, 3], [2, 3]] },
};
const choiceCount = (random: Random, { age, beat }: Spot) => age === "9+" ? 4 : age === "7-8" ? between(random, 3, beat > 1 ? 4 : 3) : beat === 0 && random() < 0.5 ? 2 : 3;

/** The same block on both pans can be ignored, which makes a puzzle easier than it looks. */
function make(random: Random, spot: Spot): Balance | undefined {
  const puzzle = build(random, spot);
  return puzzle?.left.some((value) => puzzle.rightFixed.includes(value)) ? undefined : puzzle;
}

function build(random: Random, spot: Spot): Balance | undefined {
  const { age, chapter, beat, position, progress } = spot;
  const [small, big] = TOTALS[age][chapter];
  const total = Math.max(3, Math.round((small + (big - small) * progress) * (0.8 + random() * 0.4)));
  const high = HIGHEST[age];
  // Sizes grow gradually instead of jumping every five levels.
  const stage = Math.max(0, Math.min(4, Math.round(progress * 4 + random() * 1.6 - 0.8)));
  const blocks = (kind: "full" | "open") => between(random, ...BLOCKS[age][kind][stage]);
  const share = (amount: number, count: number) => amount === 0 && count === 0 ? [] : split(random, amount, count, LOWEST[age], high);
  const count = choiceCount(random, spot);
  const base = age === "5-6" ? { beginner: true } : {};
  // The totals under the pans disappear once the idea is clear.
  const showSums = chapter === 5 || chapter === 6 ? {}
    : { showSums: age === "5-6" ? beat < 4 || random() < 0.5 : age === "7-8" ? beat < 1 || random() < 1.1 - progress : random() < 0.6 - progress * 2 };
  const slips = (value: number) => shuffle(random, [value - 1, value + 1, value - 2, value + 2, value + 3, ...(value > 12 ? [value - 10, value + 10] : [])]);

  if (chapter < 2) {
    const slotSide = chapter === 0 ? "right" : beat === 0 || random() < 0.6 ? "left" : "right";
    const full = share(total, blocks("full"));
    const answer = between(random, 1, Math.min(high, total - 1));
    const open = share(total - answer, blocks("open"));
    if (!full || !open) return undefined;
    // Forgetting one block is the most believable mistake.
    const forgot = open.length > 1 ? [answer + pick(random, open)] : [];
    const choices = withMistakes([answer], [...(random() < 0.6 ? forgot : []), ...slips(answer)], count);
    if (!choices || choices.at(-1)! > high + (age === "5-6" ? 0 : 10)) return undefined;
    return { ...base, ...showSums, slotSide, left: slotSide === "left" ? open : full, rightFixed: slotSide === "left" ? full : open, choices };
  }

  if (chapter === 2) {
    const slotSide = beat === 0 ? "right" : beat === 1 ? pick(random, ["left", "right"] as const) : beat === 2 ? "both" : pick(random, ["left", "right", "both"] as const);
    const a = between(random, 1, Math.min(high, Math.ceil(total / 2)));
    const b = between(random, 1, Math.min(high, Math.ceil(total / 2)));
    if (a === b) return undefined;
    let left: number[] | undefined;
    let right: number[] | undefined;
    if (slotSide === "both") {
      left = share(total - a, blocks("open"));
      right = share(total - b, blocks("open"));
    } else {
      const full = share(total, blocks("full"));
      const open = share(total - a - b, Math.max(1, blocks("open") - 1));
      [left, right] = slotSide === "left" ? [open, full] : [full, open];
    }
    if (!left || !right) return undefined;
    const choices = withMistakes([a, b], shuffle(random, [a + 1, b + 1, a - 1, b - 1, a + 2, b + 2]), Math.max(3, count));
    return choices && { ...base, ...showSums, slotCount: 2, slotSide, left, rightFixed: right, choices };
  }

  if (chapter === 3) {
    const [many, few] = [Math.max(2, blocks("full")), blocks("open")];
    const lighter = between(random, 2, total - 1);
    const block = total - lighter;
    // Heavy side: the block that moves, and others that weigh as much as the light side and that block together.
    const others = share(lighter + block, many - 1 + (random() < 0.4 ? 1 : 0));
    const light = share(lighter, few);
    if (!others || !light || block > high || others.includes(block)) return undefined;
    // A block as heavy as the whole difference tempts a child who forgets that both sides change.
    if (beat > 1 && age !== "5-6" && random() < 0.6 && !others.includes(block * 2)) return undefined;
    const heavy = shuffle(random, [block, ...others]);
    if (age === "5-6" && sum(heavy) > 20) return undefined;
    const isLeft = random() < 0.55;
    return { ...base, ...showSums, mode: "move", left: isLeft ? heavy : light, rightFixed: isLeft ? light : heavy, choices: [] };
  }

  if (chapter === 4 || chapter === 7) {
    const [first, second] = [share(total, Math.max(2, blocks("full"))), share(total, Math.max(1, blocks("open") + (chapter === 7 ? 1 : 0)))];
    if (!first || !second) return undefined;
    const [left, right] = random() < 0.5 ? [first, second] : [second, first];
    const side = pick(random, ["left", "right"] as const);
    const row = side === "left" ? left : right;
    const at = Math.floor(random() * row.length);
    const answer = row[at];
    const gap = between(random, 1, age === "5-6" ? 4 : age === "7-8" ? 9 : 24) * (random() < 0.5 ? 1 : -1) * (chapter === 7 ? 2 : 1);
    row[at] += gap;
    if (row[at] < 1 || row[at] > high) return undefined;
    // Using the difference itself, or changing the block the wrong way, are the usual mistakes.
    const choices = withMistakes([answer], [...shuffle(random, [Math.abs(gap), row[at] + gap, answer + 1, answer - 1, row[at]]), answer + 2], Math.max(3, count));
    if (!choices || choices.at(-1)! > high + (age === "5-6" ? 0 : 10)) return undefined;
    const bothSides = age === "9+" ? beat > 0 : age === "7-8" && beat > 2;
    const puzzle: Balance = { ...base, ...showSums, mode: chapter === 4 ? "replace" : "either", ...(bothSides ? {} : { replaceableSide: side }), left, rightFixed: right, choices };
    if (chapter === 4) return puzzle;
    const { goodMoves, goodSwaps } = countMoves({ id: 0, free: false, hint: "", ...puzzle });
    // First both ways work. Later only one of them does, so the child has to weigh the options.
    const wanted = beat < 2 ? goodMoves > 0 && goodSwaps > 0 : beat === 2 ? (goodMoves > 0) !== (goodSwaps > 0) : true;
    return wanted ? puzzle : undefined;
  }

  const mysteryLabel = OBJECTS[(position + (chapter === 6 ? 3 : 0)) % OBJECTS.length];
  if (chapter === 5) {
    const counts: readonly (readonly [number, number])[] = age === "5-6" ? (beat < 3 ? [[1, 0]] : [[1, 0], [2, 0]])
      : age === "7-8" ? [[[1, 0]], [[1, 0]], [[1, 0], [2, 0]], [[2, 0]], [[2, 0], [2, 1]]][beat] as [number, number][]
        : [[[1, 0], [2, 0]], [[2, 0]], [[2, 0], [2, 1]], [[2, 1], [3, 0]], [[3, 1], [3, 0], [2, 1]]][beat] as [number, number][];
    const mysteryCount = pick(random, counts);
    const net = mysteryCount[0] - mysteryCount[1];
    const mysteryValue = between(random, 1, Math.min(high, Math.floor((total - 1) / net)));
    const left = share(total - net * mysteryValue, Math.min(5 - mysteryCount[0], Math.max(age === "5-6" && random() < 0.3 ? 0 : 1, blocks("open"))));
    const right = share(total, Math.min(5 - mysteryCount[1], blocks("full")));
    if (!left?.length || !right) return undefined;
    // Stopping before sharing the weight out over all the objects.
    const choices = withMistakes([mysteryValue], [...(net > 1 ? [net * mysteryValue] : []), ...slips(mysteryValue)], count);
    return choices && { ...base, mode: "mystery", mysteryValue, mysteryLabel, ...(mysteryCount[0] > 1 ? { mysteryCount } : {}), left, rightFixed: right, choices };
  }

  // Bab 7: a small scale tells what the object weighs, and the big scale uses it.
  const inClue = age === "5-6" ? (beat < 3 ? 1 : between(random, 1, 2)) : age === "7-8" ? (beat < 2 ? 1 : beat < 3 ? between(random, 1, 2) : 2) : between(random, beat < 1 ? 1 : 2, beat < 2 ? 2 : 3);
  const onScale = age === "5-6" ? 1 : age === "7-8" ? (beat < 3 ? 1 : between(random, 1, 2)) : between(random, 1, beat < 1 ? 1 : 2);
  const mysteryValue = between(random, 1, Math.min(high, Math.floor((total - 1) / Math.max(inClue, onScale))));
  const extra = inClue > 1 && random() < (age === "9+" ? 0.3 : 0.7) ? 0 : between(random, 1, Math.max(1, Math.round(total / 3)));
  const clueTotal = inClue * mysteryValue + extra;
  const clueRight = age !== "5-6" && inClue + (extra ? 1 : 0) < 4 && random() < 0.4 ? split(random, clueTotal, 2, 1, 99) : [clueTotal];
  const left = share(total - onScale * mysteryValue, between(random, 1, age === "5-6" ? 1 : 2));
  const answer = between(random, 1, Math.min(high, total - 1));
  const right = share(total - answer, blocks("open"));
  if (!clueRight || !left || !right) return undefined;
  // Forgetting the object, counting it once instead of twice, or answering with its weight.
  const mistakes = [onScale > 1 ? answer - mysteryValue : mysteryValue, Math.abs(sum(left) - sum(right)), ...slips(answer)];
  const choices = withMistakes([answer], mistakes, Math.max(3, count));
  if (!choices) return undefined;
  return {
    ...base, mode: "two-scales", slotSide: "right", mysteryValue, mysteryLabel, ...(onScale > 1 ? { mysteryCount: [onScale, 0] as const } : {}),
    clueScale: { left: [...Array<string>(inClue).fill(mysteryLabel), ...(extra ? [extra] : [])], right: clueRight }, left, rightFixed: right, choices,
  };
}

const SIDE = { left: "kiri", right: "kanan" } as const;

function hints(puzzle: Balance, { age, chapter }: Spot): string[] {
  const { left, rightFixed: right, mode, slotSide = "right", showSums = true, mysteryLabel = "🎁", mysteryCount = [1, 0], clueScale, replaceableSide } = puzzle;
  const [l, r] = [sum(left), sum(right)];
  const object = lookupGameAsset(mysteryLabel)!.label.toLowerCase();
  const heavy = l > r ? "left" : "right";
  const light = l > r ? "right" : "left";
  const young = age === "5-6";
  if (chapter < 2) {
    const [open, full] = slotSide === "left" ? [left, right] : [right, left];
    const [here, there] = slotSide === "left" ? [SIDE.left, SIDE.right] : [SIDE.right, SIDE.left];
    const [have, need] = [sum(open), sum(full)];
    if (young) {
      return [
        `Sisi ${there} ada ${need}. Sisi ${here} baru ${have}. Tambah berapa supaya sama?`,
        `Hitung titik di ${there} dulu. Lalu hitung maju dari ${have}.`,
        `Sisi ${here} masih ringan. Isinya baru ${have}, padahal harus ${need}.`,
        `Mulai dari ${have}, lalu naikkan jarimu sampai ${need}.`,
        full.length > 1 ? `Gabungkan titik ${full.join(" dan ")}. Sisi ${here} harus sama banyak.` : `Kedua sisi harus punya ${need} titik.`,
      ];
    }
    const adding = `${full.slice(0, -1).join(", ")} dan ${full.at(-1)}`;
    return showSums ? [
      `Sisi ${there} beratnya ${need}, sisi ${here} baru ${have}. Kurang berapa?`,
      `Hitung maju dari ${have} sampai ${need}. Berapa langkahnya?`,
      `Kiri dan kanan harus sama-sama ${need}. Sekarang ${here} baru ${have}.`,
      `Kalau ${need} dikurangi ${have}, sisanya berapa?`,
    ] : [
      `Jumlahkan ${adding} dulu. Sisi ${here} harus sama berat.`,
      `Jumlahnya disembunyikan. Hitung sisi ${there}, lalu sisi ${here}, lalu cari bedanya.`,
      `Sisi ${there} berisi ${adding}. Berapa yang belum ada di ${here}?`,
      open.length > 1 ? `Jangan lupa, sisi ${here} sudah berisi ${open.join(" dan ")}.` : `Sisi ${here} baru ${have}. Sisi ${there} punya ${full.length} balok.`,
      "Cari pasangan angka yang mudah dijumlahkan dulu, misalnya yang menjadi puluhan.",
    ];
  }
  if (mode === undefined && slotSide === "both") {
    return [
      l === r ? "Kedua sisi sudah sama. Apa yang terjadi kalau ditambah angka yang sama?" : `Sisi ${SIDE[light]} lebih ringan ${Math.abs(l - r)}. Sisi itu butuh angka yang lebih besar.`,
      `Isi kiri dan kanan. Bedanya sekarang ${Math.abs(l - r)}.`,
      "Coba satu angka di kiri dulu, lalu cari pasangannya di kanan.",
      `Sisi ${SIDE[heavy]} sudah lebih berat. Beri angka kecil di sana.`,
      "Dua angka yang kamu pilih bedanya harus sama dengan beda kedua sisi.",
    ];
  }
  if (mode === undefined) {
    const [have, need] = slotSide === "left" ? [l, r] : [r, l];
    const here = slotSide === "left" ? "kiri" : "kanan";
    return [
      `Butuh dua balok di ${here}. Jumlah keduanya harus ${need - have}.`,
      `Sisi ${here} baru ${have} dan harus menjadi ${need}. Isi dengan dua balok.`,
      `Pilih satu balok dulu di ${here}. Setelah itu lihat berapa yang masih kurang.`,
      `Kekurangan sisi ${here} dibagi untuk dua balok. Coba mulai dari yang besar.`,
      `Kedua balok di ${here} boleh sama, boleh juga berbeda.`,
    ];
  }
  if (mode === "move") {
    return [
      `Sisi ${SIDE[heavy]} terlalu berat. Balok mana yang sebaiknya menyeberang?`,
      showSums ? `Kiri ${l}, kanan ${r}. Pindahkan satu balok supaya sama.` : "Hitung kedua sisi dulu, baru pindahkan satu balok.",
      "Balok yang pindah membuat satu sisi turun dan sisi lain naik.",
      `Bedanya ${Math.abs(l - r)}. Kalau balok sebesar itu yang pindah, timbangannya malah terbalik.`,
      "Cari balok yang beratnya setengah dari beda kedua sisi.",
      `Ambil satu balok dari ${SIDE[heavy]}. Bayangkan dulu hasilnya sebelum memindahkan.`,
    ];
  }
  if (mode === "replace") {
    const where = replaceableSide ? `di ${SIDE[replaceableSide]}` : "di sisi mana saja";
    return [
      `Ketuk satu balok ${where}, lalu pilih penggantinya.`,
      `Sisi ${SIDE[heavy]} lebih berat ${Math.abs(l - r)}. Ganti satu balok ${where}.`,
      replaceableSide ? `Balok baru ${where} harus lebih ${replaceableSide === heavy ? "ringan" : "berat"} dari yang lama.` : `Balok di ${SIDE[heavy]} bisa diganti yang lebih ringan. Balok di ${SIDE[light]} bisa diganti yang lebih berat.`,
      `Beda kedua sisi ${Math.abs(l - r)}. Balok baru dan balok lama juga berbeda sebanyak itu.`,
      "Coba setiap balok. Kalau diganti, berapa berat yang seharusnya?",
    ];
  }
  if (mode === "mystery") {
    const [here, there] = mysteryCount;
    if (there) return [
      `Ada ${object} di kedua sisi. Ambil satu dari kiri dan satu dari kanan, timbangannya tetap seimbang.`,
      `Coret ${object} yang sama di kiri dan kanan. Yang tersisa lebih mudah dihitung.`,
      `Semua ${object} beratnya sama. Kiri punya ${here}, kanan punya ${there}.`,
    ];
    if (here > 1) return [
      `Ada ${here} ${object} yang sama berat. Cari berat semuanya dulu, lalu bagi rata.`,
      `Kurangi sisi kanan dengan ${l}. Sisanya berat ${here} ${object}.`,
      `Kiri dan kanan sudah sama. Berapa berat satu ${object}?`,
    ];
    return [
      `Timbangannya sudah seimbang. Berapa berat ${object}?`,
      `Kanan berjumlah ${r}. Kiri punya ${l} dan satu ${object}.`,
      `Coba bayangkan ${object} diganti angka. Angka berapa yang membuat kiri menjadi ${r}?`,
      `Ambil ${l} dari kedua sisi. Yang tersisa di kanan sama berat dengan ${object}.`,
    ];
  }
  if (mode === "two-scales") {
    const inClue = clueScale!.left.filter((token) => typeof token === "string").length;
    return [
      `Cari dulu berat ${object} di timbangan petunjuk.`,
      inClue > 1 ? `Di petunjuk ada ${inClue} ${object} yang sama berat. Berapa berat satu?` : `Petunjuknya sudah seimbang. Berapa berat ${object} di sana?`,
      `Setelah tahu berat ${object}, tulis angkanya di pikiranmu lalu lihat timbangan besar.`,
      mysteryCount[0] > 1 ? `Di timbangan besar ada ${mysteryCount[0]} ${object}. Hitung semuanya.` : `Di timbangan besar, ${object} ditemani ${left.join(" dan ")}.`,
      `Dua langkah: berat ${object} dulu, lalu balok yang kurang di kanan.`,
    ];
  }
  return [
    "Kamu boleh memindahkan satu balok atau menggantinya. Pilih yang menurutmu mudah.",
    `Sisi ${SIDE[heavy]} lebih berat ${Math.abs(l - r)}. Pindah balok atau ganti balok?`,
    "Cek dulu, adakah balok yang beratnya setengah dari beda kedua sisi?",
    "Kalau tidak ada balok yang cocok untuk pindah, coba ganti salah satu.",
    replaceableSide ? `Yang bisa diganti hanya balok di ${SIDE[replaceableSide]}.` : "Balok di kedua sisi boleh diganti.",
    "Bayangkan hasilnya sebelum menyentuh balok.",
  ];
}

const levels = buildWorld<BalanceLevelConfig>({
  seed: 20261224,
  titles: TITLES,
  make,
  difficulty: tuning.difficulty,
  curve: CURVE,
  samples: () => 160,
  look: ({ slotSide, left, rightFixed, mysteryCount, clueScale, replaceableSide }) => [slotSide, left.length, rightFixed.length, mysteryCount, clueScale?.left.length, replaceableSide].join(),
  hints,
  fixed: {
    // Kiko explains these.
    1: {
      "5-6": { beginner: true, left: [2], rightFixed: [1], choices: [1, 2, 3] },
      "7-8": { left: [6, 4], rightFixed: [3], choices: [5, 7, 8] },
      "9+": { left: [9, 8, 6], rightFixed: [7, 5], choices: [10, 11, 12, 16] },
    },
    2: { "5-6": { beginner: true, left: [2, 1], rightFixed: [1], choices: [1, 2, 3] } },
  },
});
writeFileSync("src/data/levels/balance.ts", levelFile("BALANCE_LEVELS", "BalanceLevelConfig", "generate-balance-levels.ts", levels));
console.log(`balance: ${levels.length} levels`);
