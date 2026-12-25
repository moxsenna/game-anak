import { writeFileSync } from "node:fs";
import type { AgeGroup } from "../src/lib/age-group";
import type { TargetLevelConfig } from "../src/lib/game-types";
import { solveTarget } from "../src/lib/target-solver";
import { sum } from "../src/lib/tuning/number-effort";
import { tuning } from "../src/lib/tuning/target";
import { between, buildWorld, levelFile, shuffle, split, type Puzzle, type Random, type Spot } from "./age-level-builder";

/**
 * Makes the 200 levels of Target Angka for all three ages.
 * Run: node scripts/run-ts.mjs scripts/generate-target-levels.ts
 */

type Target = Puzzle<TargetLevelConfig>;

const TITLES = [
  // Bab 1: naik ke angka tujuan
  ["Naik ke Peti", "Tangga Pertama", "Peti di Atas Bukit", "Bata Demi Bata", "Sampai di Puncak",
    "Menara Kecil", "Tebing Rumput", "Sedikit Lagi Sampai", "Menara Miring", "Bukit Kelinci",
    "Tumpuk yang Tepat", "Jangan Terlalu Tinggi", "Pilih Batamu", "Tebing Batu", "Jalan ke Awan",
    "Banyak Jalan Naik", "Menara Pelangi", "Kartu Penggoda", "Puncak Berkabut", "Angin Kencang",
    "Mendaki Santai", "Bekal Pendaki", "Puncak Terlihat", "Langkah Terakhir", "Juara Pendaki"],
  // Bab 2: jumlah kartu ditentukan
  ["Pas Jumlahnya", "Hitung Kartumu", "Tidak Lebih Tidak Kurang", "Dua Tangan", "Kartu Terbatas",
    "Aturan Penjaga", "Gerbang Pertama", "Tiket Masuk", "Penjaga Tersenyum", "Pas Semuanya",
    "Tim Kecil", "Regu Pendaki", "Baris yang Rapi", "Tali Pengaman", "Bergandengan",
    "Pilih Tim Terbaik", "Kartu Terbesar Menipu", "Bongkar dan Coba Lagi", "Aturan Istana", "Gerbang Ganda",
    "Penjaga Tertidur", "Lorong Istana", "Anak Tangga Emas", "Pintu Raja", "Juara Gerbang"],
  // Bab 3: menara sudah dimulai
  ["Menara Setengah Jadi", "Lanjutkan Menara", "Mulai dari Tengah", "Fondasi Batu", "Warisan Tukang",
    "Batu yang Tertinggal", "Sambung ke Atas", "Kurang Berapa?", "Tukang Bangunan", "Semen dan Bata",
    "Dua Batu Awal", "Rumah di Pohon", "Lantai Berikutnya", "Mercusuar Tua", "Atap Bocor",
    "Bangun Bersama", "Fondasi Kokoh", "Gedung Tinggi", "Arsitek Cilik", "Rencana Rahasia",
    "Istirahat Tukang", "Cat Terakhir", "Jendela Atas", "Menara Kota", "Juara Bangunan"],
  // Bab 4: tambah dan kurang
  ["Naik Lalu Turun", "Turun Sedikit", "Kelewatan!", "Tangga Turun", "Mundur Selangkah",
    "Balon dan Batu", "Terlalu Tinggi", "Lift Ajaib", "Naik Turun Bukit", "Perosotan",
    "Kapan Harus Turun?", "Tambah atau Kurang?", "Katrol Kayu", "Naga Tidur", "Lembah Dalam",
    "Dua Arah Langkah", "Pilih Tandanya", "Jungkat-Jungkit", "Roller Coaster", "Gua Gema",
    "Turun Pelan-Pelan", "Jembatan Gantung", "Air Terjun", "Puncak Naga", "Juara Naik Turun"],
  // Bab 5: kartu kosong
  ["Kartu Tanpa Angka", "Kartu Ajaib", "Angka Pilihanmu", "Isi Kartunya", "Kartu Bunglon",
    "Pesulap Kecil", "Topi Pesulap", "Angka Bersembunyi", "Jimat Keberuntungan", "Tinta Hilang",
    "Kartu dan Teman", "Sulap Angka", "Tongkat Sihir", "Ramuan Angka", "Buku Mantra",
    "Pilih dengan Cermat", "Sihir yang Salah", "Cermin Penyihir", "Pintu Rahasia", "Kunci Ajaib",
    "Sihir Ringan", "Burung Hantu Pintar", "Malam Ajaib", "Ujian Penyihir", "Juara Sulap"],
  // Bab 6: dua peti
  ["Dua Peti Harta", "Sisakan Kartunya", "Peti Kedua Menunggu", "Bagi Kartumu", "Kakak Peti Adik Peti",
    "Harta Kembar", "Jangan Dihabiskan", "Simpan untuk Nanti", "Dua Puncak", "Peta Bercabang",
    "Pikirkan yang Kedua", "Hemat Kartu", "Pulau Kembar", "Bajak Laut Baik", "Kompas Emas",
    "Kartu Rebutan", "Rencana Dua Langkah", "Pilih Urutannya", "Gua Dua Pintu", "Harta Tersembunyi",
    "Pelayaran Tenang", "Teluk Biru", "Peti Berlian", "Kapten Kiko", "Juara Dua Peti"],
  // Bab 7: beberapa cara
  ["Cara yang Berbeda", "Ada Jalan Lain", "Bukan yang Itu Lagi", "Cari Cara Baru", "Dua Jalan ke Peti",
    "Penjelajah", "Jalan Memutar", "Kombinasi Baru", "Lewat Samping", "Jejak Berbeda",
    "Otak Atik Kartu", "Penemu Cilik", "Coba Susun Ulang", "Sudut Lain", "Resep Berbeda",
    "Kolektor Cara", "Semua Jalan", "Kunci Cadangan", "Pasar Kombinasi", "Labirin Angka",
    "Penjelajah Santai", "Peta Lengkap", "Catatan Penemu", "Rahasia Terakhir", "Juara Penjelajah"],
  // Bab 8: strategi hemat
  ["Kartu Sesedikit Mungkin", "Bonus Hemat", "Langkah Paling Pendek", "Pintar Memilih", "Hemat Tenaga",
    "Bata Besar Dulu?", "Jalan Tercepat", "Sedikit Tapi Pas", "Ransel Ringan", "Tanpa Boros",
    "Siasat Pendaki", "Hemat dari Awal", "Batu Permata", "Tantangan Raja", "Otak Cemerlang",
    "Papan Strategi", "Pilihan Sulit", "Jenderal Kecil", "Langkah Emas", "Mahkota Permata",
    "Latihan Terakhir", "Menuju Final", "Gunung Tertinggi", "Final Target", "Juara Target Angka"],
];

/** The number on the chest at the start and the end of each chapter. */
const GOALS: Record<AgeGroup, readonly (readonly [number, number])[]> = {
  "5-6": [[4, 13], [5, 14], [8, 15], [3, 9], [9, 16], [8, 13], [8, 14], [10, 20]],
  "7-8": [[12, 32], [14, 42], [16, 46], [7, 30], [20, 48], [14, 34], [16, 42], [26, 60]],
  "9+": [[22, 60], [26, 72], [28, 78], [14, 56], [28, 80], [22, 58], [26, 70], [36, 99]],
};
const CURVE = {
  "5-6": [[1.3, 3], [1.6, 3.3], [1.9, 3.6], [3.1, 4.1], [3.15, 4.2], [3.2, 4.7], [3.4, 5.4], [3.5, 5.6]],
  "7-8": [[2.6, 5.8], [2.9, 6.2], [3.8, 7.2], [4.1, 7.6], [4.3, 7.9], [4.8, 8.5], [5, 9.4], [5.2, 10.2]],
  "9+": [[4.6, 8.6], [5.2, 9.2], [5.8, 10], [6.2, 10.3], [6.5, 10.7], [6.8, 11.2], [7.4, 12.6], [7.6, 13.4]],
} as const satisfies Record<AgeGroup, readonly (readonly [number, number])[]>;

/** Sizes grow with the level: cards in the answer and cards on the table. */
const CARDS: Record<AgeGroup, { answer: readonly (readonly [number, number])[]; table: readonly (readonly [number, number])[]; high: number }> = {
  "5-6": { answer: [[2, 2], [2, 2], [2, 2], [2, 3], [2, 3]], table: [[3, 3], [3, 4], [4, 4], [4, 4], [4, 5]], high: 10 },
  "7-8": { answer: [[2, 2], [2, 3], [2, 3], [3, 3], [3, 4]], table: [[4, 4], [4, 5], [5, 5], [5, 6], [6, 6]], high: 30 },
  "9+": { answer: [[3, 3], [3, 3], [3, 4], [3, 4], [4, 4]], table: [[5, 5], [5, 6], [6, 6], [6, 7], [7, 7]], high: 50 },
};

function make(random: Random, spot: Spot): Target | undefined {
  const { age, chapter, beat, progress } = spot;
  const { answer: answerSizes, table, high } = CARDS[age];
  const stage = Math.max(0, Math.min(4, Math.round(progress * 4 + random() * 1.6 - 0.8)));
  const cards = between(random, ...answerSizes[stage]);
  const tableSize = between(random, ...table[stage]);
  const [small, big] = GOALS[age][chapter];
  const goal = Math.min(age === "5-6" ? 20 : 99, Math.max(3, Math.round((small + (big - small) * progress) * (0.8 + random() * 0.4))));
  const low = age === "9+" ? 3 : age === "7-8" ? 2 : 1;
  const base = age === "5-6" ? { beginner: true } : {};
  const part = (total: number, count: number) => {
    const parts = split(random, total, count, low, high);
    return parts && new Set(parts).size === parts.length ? parts : undefined;
  };
  /** Cards that nearly work: one more or less than a card in the answer, or than what is missing. */
  const fill = (used: readonly number[], total: number, size = tableSize): number[] | undefined => {
    const near = shuffle(random, used.flatMap((value) => [value - 1, value + 1, value + 2, total - value - 1, total - value + 1, Math.round(value / 2) + 1]));
    const pool = [...new Set([...used, ...near.filter((value) => value >= low && value <= high && value !== total)])].slice(0, size);
    return pool.length === size ? pool.sort((a, b) => a - b) : undefined;
  };
  const check = (puzzle: Target, wanted = 1) => {
    const answers = solveTarget({ id: 0, free: false, hint: "", ...puzzle });
    return answers.length >= wanted ? answers : undefined;
  };

  if (chapter < 2) {
    const right = part(goal, cards);
    const pool = right && fill(right, goal);
    return pool && { ...base, target: goal, pool, ...(chapter === 1 ? { requiredCount: cards } : {}) };
  }

  if (chapter === 2) {
    const starts = beat < 2 && age !== "9+" ? 1 : between(random, 1, 2);
    const begun = between(random, starts * low, Math.floor(goal * 0.6));
    const fixedCards = part(begun, starts);
    const right = part(goal - begun, age === "5-6" ? Math.max(1, cards - 1) : cards);
    const pool = right && fill(right, goal - begun);
    if (!fixedCards || !pool) return undefined;
    const puzzle = { ...base, target: goal, pool, fixedCards };
    // A child who forgets the cards that are already there would build the target from the table alone.
    return { ...puzzle, ...(age === "9+" && beat > 1 && random() < 0.6 ? { requiredCount: right.length } : {}) };
  }

  if (chapter === 3) {
    const down = between(random, low, Math.min(high, Math.max(low + 1, Math.round(goal * 0.7))));
    const up = part(goal + down, Math.max(1, cards - 1));
    if (!up || up.includes(down)) return undefined;
    const pool = fill([...up, down], goal, Math.min(tableSize, 6));
    if (!pool) return undefined;
    const puzzle: Target = { ...base, target: goal, pool, allowSubtract: true, ...(age === "9+" && beat > 1 && random() < 0.7 ? { requiredCount: cards } : {}) };
    // Adding alone must not be enough, or the new idea could be skipped.
    return check({ ...puzzle, allowSubtract: false }) ? undefined : puzzle;
  }

  if (chapter === 4) {
    const blank = between(random, low, Math.min(high, Math.max(low + 1, Math.round(goal / 2))));
    const count = Math.max(1, cards - 1);
    const right = part(goal - blank, count);
    const pool = right && fill(right, goal - blank, Math.min(tableSize, 6));
    if (!pool) return undefined;
    const blankCount = age === "5-6" ? (beat < 2 ? 2 : 3) : age === "7-8" ? (beat < 2 ? 3 : 4) : 4;
    const blankChoices = [...new Set([blank, ...shuffle(random, [blank - 1, blank + 1, blank + 2, blank - 2, blank + 3, blank + 5])])]
      .filter((value) => value > 0 && value < goal).slice(0, blankCount).sort((a, b) => a - b);
    const puzzle: Target = { ...base, target: goal, pool, blankCard: true, blankChoices, ...(age === "9+" && beat > 0 && random() < 0.7 ? { requiredCount: count } : {}) };
    const values = new Set(check(puzzle)?.map(({ blankValue }) => blankValue));
    return blankChoices.length === blankCount && values.size < blankCount ? puzzle : undefined;
  }

  if (chapter === 5) {
    const second = Math.max(age === "5-6" ? 5 : 3, goal + between(random, -2, Math.max(2, Math.round(goal / 3))));
    const size = age === "5-6" ? 2 : age === "7-8" ? (beat < 3 ? 2 : between(random, 2, 3)) : between(random, 2, 3);
    const [first, next] = [part(goal, size), part(second, age === "5-6" && random() < 0.4 ? 1 : 2)];
    if (!first || !next || second === goal || first.some((value) => next.includes(value)) || first.includes(second) || next.includes(goal)) return undefined;
    const pool = fill([...first, ...next], goal, Math.min(7, Math.max(first.length + next.length, tableSize)));
    if (!pool || pool.includes(second) && next.length > 1) return undefined;
    return { ...base, target: goal, secondTarget: second, pool, ...(age === "9+" && beat > 1 && next.length === size ? { requiredCount: size } : {}) };
  }

  if (chapter === 6) {
    const distinctCombos = age === "9+" && beat > 1 ? 3 : 2;
    const right = part(goal, Math.min(3, cards));
    const other = part(goal, between(random, 2, 3));
    const pool = right && other && fill([...new Set([...right, ...other])], goal, Math.min(7, Math.max(new Set([...right, ...other]).size, tableSize)));
    if (!pool) return undefined;
    const puzzle: Target = { ...base, target: goal, pool, distinctCombos, ...(age !== "5-6" && beat > 2 && random() < 0.4 ? { requiredCount: right.length } : {}) };
    const found = check(puzzle, distinctCombos);
    return found && found.length <= distinctCombos + 3 ? puzzle : undefined;
  }

  // Bab 8: any answer opens the chest, the shortest one earns the bonus.
  const starts = age === "5-6" ? 0 : age === "7-8" ? (beat > 1 && random() < 0.5 ? 1 : 0) : beat > 0 && random() < 0.6 ? 1 : 0;
  const allowSubtract = (age === "7-8" ? beat > 2 : age === "9+" && beat > 1) && random() < 0.5;
  const fixedCards = starts ? [between(random, low, Math.round(goal * 0.4))] : [];
  const open = goal - sum(fixedCards);
  const right = part(open, cards);
  const longer = part(open, cards + 1);
  const size = Math.min(allowSubtract ? 6 : 7, tableSize + 1);
  const pool = right && fill([...new Set([...right, ...(longer && !allowSubtract ? longer : [])])], open, size);
  if (!pool || pool.length > size) return undefined;
  const puzzle: Target = { ...base, target: goal, pool, ...(starts ? { fixedCards } : {}), ...(allowSubtract ? { allowSubtract } : {}) };
  const answers = check(puzzle, 2);
  if (!answers) return undefined;
  const best = answers[0].indices.length;
  return best >= 2 && answers.at(-1)!.indices.length > best ? { ...puzzle, bonusMinCards: best } : undefined;
}

function hints(puzzle: Target, { age, chapter }: Spot): string[] {
  const { target, secondTarget, pool, requiredCount, fixedCards = [], blankChoices = [], distinctCombos = 2, bonusMinCards, allowSubtract } = puzzle;
  const fixed = sum(fixedCards);
  const [answer] = solveTarget({ id: 0, free: false, hint: "", ...puzzle });
  const used = answer.indices.filter((index) => answer.signs[index] !== -1).map((index) => pool[index]);
  const biggest = Math.max(...used);
  const young = age === "5-6";
  const row = (values: readonly number[], last = "dan") => values.length < 2 ? values.join("") : `${values.slice(0, -1).join(", ")} ${last} ${values.at(-1)}`;
  switch (chapter) {
    case 0: return young ? [
      `Susun kartu sampai titiknya ${target}.`,
      `Kiko mau naik setinggi ${target}. Kartu mana yang kamu pilih?`,
      `Mulai dari kartu ${biggest}. Tambah berapa supaya jadi ${target}?`,
      `Hitung maju dari ${biggest} sampai ${target}, yuk!`,
      `Kartu ${biggest} butuh teman supaya jadi ${target}.`,
    ] : [
      `Pilih kartu yang jumlahnya tepat ${target}.`,
      `Coba mulai dari ${biggest}. Untuk sampai ${target}, kurang ${target - biggest}.`,
      `Menara harus setinggi ${target}, tidak lebih dan tidak kurang.`,
      `Kartu terbesar belum tentu dipakai. Cari yang jumlahnya ${target}.`,
      `Kalau menaranya melewati ${target}, tukar satu kartu dengan yang lebih kecil.`,
      `Cari dulu dua kartu yang mendekati ${target}.`,
    ];
    case 1: return [
      `Pakai tepat ${requiredCount} kartu supaya jadi ${target}.`,
      `Ambil ${requiredCount} kartu saja. Jumlahnya harus ${target}.`,
      `Coba pakai kartu ${biggest}. Masih kurang ${target - biggest}, dan masih boleh ${requiredCount! - 1} kartu lagi.`,
      `Penjaga hanya mengizinkan ${requiredCount} kartu. Targetnya ${target}.`,
      `Kalau jumlahnya pas tapi kartunya kurang, ganti satu kartu dengan dua yang lebih kecil. Kita perlu ${requiredCount} kartu.`,
    ];
    case 2: return [
      `Menara sudah setinggi ${fixed}. Lanjutkan sampai ${target}!`,
      `Batu awal ${row(fixedCards)} tidak bisa dilepas. Hitung dulu berapa yang kurang ke ${target}.`,
      `Dari ${fixed} ke ${target} berapa langkah?`,
      `Jangan mulai dari nol. Menaranya sudah ${fixed}.`,
      `Kurangi ${target} dengan ${fixed}, lalu cari kartu sebanyak itu.${requiredCount ? ` Pakai ${requiredCount} kartu.` : ""}`,
    ];
    case 3: return [
      `Naik dulu melewati ${target}, lalu turun dengan kartu kurang.`,
      `Kalau hanya ditambah, tidak ada yang pas ${target}. Pakai tombol −.`,
      young ? `Coba naik ke ${sum(used)} dulu. Turun berapa supaya jadi ${target}?` : `Cari dua angka yang bedanya dekat dengan ${target}.`,
      `Lihat kartu yang lebih besar dari ${target}. Berapa yang harus dikurangi?`,
      `Tombol + membuat menara naik, tombol − membuatnya turun. Targetnya ${target}.`,
      ...(requiredCount ? [`Pakai ${requiredCount} kartu, dan paling sedikit satu kartu untuk turun. Targetnya ${target}.`] : []),
    ];
    case 4: return [
      `Kartu kosong bisa menjadi ${row(blankChoices, "atau")}. Mana yang membantu sampai ${target}?`,
      `Pilih kartu dari meja dulu. Lalu lihat, kurang berapa ke ${target}?`,
      `Coba angka kartu kosong satu per satu. Targetnya ${target}.`,
      `Kartu kosong wajib diisi. Sisanya ambil dari meja sampai ${target}.`,
      `Kalau kartu kosong menjadi ${blankChoices[0]}, kartu meja harus berjumlah ${target - blankChoices[0]}. Ada tidak?`,
    ];
    case 5: return [
      `Peti pertama ${target}, peti kedua ${secondTarget}. Setiap kartu hanya bisa dipakai sekali.`,
      `Sebelum membuka peti ${target}, sisakan kartu untuk ${secondTarget}.`,
      `Cari dulu kartu untuk ${secondTarget}, simpan, lalu buat ${target} dari sisanya.`,
      `Kalau kartu sisanya tidak bisa menjadi ${secondTarget}, ulangi dengan kartu lain.`,
      `Bagi kartunya menjadi dua kelompok: ${target} dan ${secondTarget}.`,
    ];
    case 6: return [
      `Cari ${distinctCombos} cara berbeda untuk membuat ${target}.`,
      `Setelah menemukan satu cara ke ${target}, tukar satu kartu dengan dua kartu lain.`,
      `Menukar urutan kartu bukan cara baru. Cari kartu yang berbeda untuk ${target}.`,
      `Coba satu cara dengan kartu besar, lalu satu cara tanpa kartu itu. Targetnya ${target}.`,
      `Kartu yang sudah dipakai boleh dipakai lagi di cara berikutnya. Kita perlu ${distinctCombos} cara.`,
    ];
    default: return [
      `Capai ${target} dengan caramu. Bonusnya untuk ${bonusMinCards} kartu saja.`,
      `Kartu besar membuat menara cepat tinggi. Bisakah ${target} dicapai dengan ${bonusMinCards} kartu?`,
      `Ada beberapa cara menuju ${target}. Mana yang paling hemat?`,
      ...(fixed ? [`Menara sudah ${fixed}. Naik ${target - fixed} lagi dengan kartu sesedikit mungkin.`] : [`Coba kartu ${biggest} lebih dulu, lalu cari pasangannya ke ${target}.`]),
      ...(allowSubtract ? [`Naik melewati ${target} lalu turun kadang lebih hemat.`] : [`Dua kartu kecil kadang bisa ditukar dengan satu kartu besar. Targetnya ${target}.`]),
    ];
  }
}

const levels = buildWorld<TargetLevelConfig>({
  seed: 612,
  titles: TITLES,
  make,
  difficulty: tuning.difficulty,
  curve: CURVE,
  samples: ({ chapter }) => chapter === 3 || chapter === 7 ? 40 : 100,
  look: ({ pool, requiredCount, fixedCards, allowSubtract, blankChoices }) => [pool.length, requiredCount, fixedCards?.length, allowSubtract, blankChoices?.length].join(),
  hints,
  fixed: {
    // Kiko explains these.
    1: {
      "5-6": { beginner: true, target: 3, pool: [1, 2, 4] },
      "7-8": { target: 10, pool: [3, 4, 6] },
      "9+": { target: 20, pool: [4, 5, 7, 11] },
    },
  },
});
writeFileSync("src/data/levels/target.ts", levelFile("TARGET_LEVELS", "TargetLevelConfig", "generate-target-levels.ts", levels));
console.log(`target: ${levels.length} levels`);
