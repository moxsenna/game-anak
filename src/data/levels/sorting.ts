import type { Shape, ShapeCard, ShapeColor, ShapeSize, SortingLevel } from "@/data/logic-levels";

const SHAPES: readonly Shape[] = ["lingkaran", "segitiga", "persegi"];
const COLORS: readonly ShapeColor[] = ["merah", "biru", "hijau"];
const SIZES: readonly ShapeSize[] = ["kecil", "sedang", "besar"];

const SIZE_BINS = [
  { label: "Kecil", rule: { size: "kecil" } },
  { label: "Sedang", rule: { size: "sedang" } },
  { label: "Besar", rule: { size: "besar" } },
] as const;

const SHAPE_BINS = [
  { label: "Lingkaran", rule: { shape: "lingkaran" } },
  { label: "Segitiga", rule: { shape: "segitiga" } },
  { label: "Persegi", rule: { shape: "persegi" } },
] as const;

const COLOR_BINS = [
  { label: "Merah", rule: { color: "merah" } },
  { label: "Biru", rule: { color: "biru" } },
  { label: "Hijau", rule: { color: "hijau" } },
] as const;

const ALL_CARDS_27: ShapeCard[] = SHAPES.flatMap((shape) =>
  COLORS.flatMap((color) => SIZES.map((size) => ({ shape, color, size }))),
);

function matches(card: ShapeCard, rule: Partial<ShapeCard>): boolean {
  return (
    (!rule.shape || card.shape === rule.shape) &&
    (!rule.color || card.color === rule.color) &&
    (!rule.size || card.size === rule.size)
  );
}

function matchesOr(card: ShapeCard, rule: Partial<ShapeCard>): boolean {
  return (
    (rule.shape !== undefined && card.shape === rule.shape) ||
    (rule.color !== undefined && card.color === rule.color) ||
    (rule.size !== undefined && card.size === rule.size)
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function descRule(rule: Partial<ShapeCard>, joiner = " "): string {
  return [rule.shape, rule.color, rule.size].filter(Boolean).join(joiner);
}

function pickCards(
  seed: number,
  count: number,
  predicate: (c: ShapeCard) => boolean,
  withSize: boolean,
): ShapeCard[] {
  const pool = withSize
    ? ALL_CARDS_27
    : SHAPES.flatMap((shape) => COLORS.map((color) => ({ shape, color })));
  const yes = pool.filter(predicate);
  const no = pool.filter((c) => !predicate(c));
  const result: ShapeCard[] = [];
  const targetYes = Math.max(2, Math.floor(count / 2));
  for (let i = 0; i < count; i++) {
    const useYes = i % 2 === 0 ? result.filter(predicate).length < targetYes : false;
    if (useYes) {
      result.push(yes[(seed * 3 + i * 5) % yes.length]);
    } else if (result.filter((c) => !predicate(c)).length < count - targetYes) {
      result.push(no[(seed * 7 + i * 11) % no.length]);
    } else {
      result.push(yes[(seed * 5 + i * 3) % yes.length]);
    }
  }
  return result;
}

function countForPos(pos: number): number {
  if (pos <= 5) return 5;
  if (pos <= 10) return 5 + (pos % 2);
  if (pos <= 15) return 6;
  if (pos <= 20) return 7;
  if (pos <= 24) return 5 + (pos % 2);
  return 8;
}

// Bab 3 (51-75): Penuhi dua syarat sekaligus (AND)
function buildBab3And(): SortingLevel[] {
  const rules: Partial<ShapeCard>[] = [
    { shape: "persegi", color: "biru" },
    { shape: "lingkaran", color: "merah" },
    { shape: "segitiga", color: "hijau" },
    { shape: "lingkaran", color: "biru" },
    { shape: "persegi", color: "merah" },
    { shape: "segitiga", color: "biru" },
    { shape: "lingkaran", color: "hijau" },
    { shape: "persegi", color: "hijau" },
    { shape: "segitiga", color: "merah" },
    { shape: "lingkaran", size: "kecil" },
    { shape: "persegi", size: "besar" },
    { shape: "segitiga", size: "sedang" },
    { color: "merah", size: "besar" },
    { color: "biru", size: "kecil" },
    { color: "hijau", size: "sedang" },
    { shape: "persegi", color: "biru" },
    { shape: "lingkaran", size: "besar" },
    { color: "merah", size: "kecil" },
    { shape: "segitiga", color: "hijau" },
    { shape: "persegi", size: "kecil" },
    { shape: "lingkaran", color: "biru" },
    { color: "hijau", size: "besar" },
    { shape: "segitiga", size: "besar" },
    { shape: "persegi", color: "merah" },
    { shape: "lingkaran", color: "hijau" },
  ];
  return rules.map((rule, i) => {
    const id = 51 + i;
    const pos = i + 1;
    const withSize = rule.size !== undefined;
    const label = cap(descRule(rule));
    const title =
      pos === 1
        ? `Bab 3: ${label}`
        : pos === 25
          ? `Ujian Bab 3: ${label}`
          : `Dua Syarat: ${label}`;
    const hint =
      pos === 1
        ? `Kartu harus memenuhi dua syarat sekaligus: ${descRule(rule, " dan ")}.`
        : pos === 25
          ? `Tantangan akhir Bab 3! Masukkan hanya kartu ${descRule(rule, " dan ")}.`
          : `Periksa kedua ciri kartu: harus ${descRule(rule, " dan ")}.`;
    return {
      id,
      mode: "and",
      title,
      hint,
      rule,
      cards: pickCards(id, countForPos(pos), (c) => matches(c, rule), withSize),
    };
  });
}

// Bab 4 (76-100): Penuhi salah satu syarat (OR)
function buildBab4Or(): SortingLevel[] {
  const rules: Partial<ShapeCard>[] = [
    { shape: "lingkaran", color: "merah" },
    { shape: "segitiga", color: "biru" },
    { shape: "persegi", color: "hijau" },
    { shape: "lingkaran", color: "hijau" },
    { shape: "segitiga", color: "merah" },
    { shape: "persegi", color: "biru" },
    { shape: "lingkaran", color: "biru" },
    { shape: "segitiga", color: "hijau" },
    { shape: "persegi", color: "merah" },
    { shape: "lingkaran", size: "kecil" },
    { shape: "persegi", size: "besar" },
    { color: "merah", size: "kecil" },
    { color: "biru", size: "besar" },
    { shape: "segitiga", size: "sedang" },
    { color: "hijau", size: "kecil" },
    { shape: "lingkaran", color: "merah" },
    { shape: "persegi", size: "sedang" },
    { color: "biru", size: "sedang" },
    { shape: "segitiga", color: "merah" },
    { shape: "lingkaran", size: "besar" },
    { shape: "persegi", color: "hijau" },
    { color: "merah", size: "besar" },
    { shape: "segitiga", size: "kecil" },
    { shape: "lingkaran", color: "biru" },
    { shape: "persegi", color: "merah" },
  ];
  return rules.map((rule, i) => {
    const id = 76 + i;
    const pos = i + 1;
    const withSize = rule.size !== undefined;
    const label = cap(descRule(rule, " atau "));
    const title =
      pos === 1
        ? `Bab 4: ${label}`
        : pos === 25
          ? `Ujian Bab 4: ${label}`
          : `Salah Satu: ${label}`;
    const hint =
      pos === 1
        ? `Kartu masuk jika ${descRule(rule, " atau ")}. Jika memenuhi keduanya, tetap masuk!`
        : pos === 25
          ? `Tantangan akhir Bab 4! Pilih kartu ${descRule(rule, " atau ")}.`
          : `Cukup penuhi salah satu: ${descRule(rule, " atau ")}.`;
    return {
      id,
      mode: "or",
      title,
      hint,
      rule,
      cards: pickCards(id, countForPos(pos), (c) => matchesOr(c, rule), withSize),
    };
  });
}

// Bab 5 (101-125): Ikuti pengecualian (NOT)
function buildBab5Not(): SortingLevel[] {
  const pairs: { rule: Partial<ShapeCard>; excludeRule: Partial<ShapeCard> }[] = [
    { rule: { shape: "lingkaran" }, excludeRule: { size: "kecil" } },
    { rule: { shape: "persegi" }, excludeRule: { color: "merah" } },
    { rule: { color: "biru" }, excludeRule: { shape: "segitiga" } },
    { rule: { shape: "segitiga" }, excludeRule: { size: "besar" } },
    { rule: { color: "hijau" }, excludeRule: { shape: "persegi" } },
    { rule: { shape: "lingkaran" }, excludeRule: { color: "biru" } },
    { rule: { color: "merah" }, excludeRule: { size: "kecil" } },
    { rule: { shape: "persegi" }, excludeRule: { size: "sedang" } },
    { rule: { color: "biru" }, excludeRule: { size: "besar" } },
    { rule: { shape: "segitiga" }, excludeRule: { color: "hijau" } },
    { rule: { color: "hijau" }, excludeRule: { size: "kecil" } },
    { rule: { shape: "lingkaran" }, excludeRule: { size: "besar" } },
    { rule: { color: "merah" }, excludeRule: { shape: "lingkaran" } },
    { rule: { shape: "persegi" }, excludeRule: { color: "hijau" } },
    { rule: { color: "biru" }, excludeRule: { size: "sedang" } },
    { rule: { shape: "segitiga" }, excludeRule: { color: "merah" } },
    { rule: { color: "hijau" }, excludeRule: { size: "besar" } },
    { rule: { shape: "lingkaran" }, excludeRule: { color: "hijau" } },
    { rule: { shape: "persegi" }, excludeRule: { size: "kecil" } },
    { rule: { color: "merah" }, excludeRule: { size: "besar" } },
    { rule: { shape: "segitiga" }, excludeRule: { size: "kecil" } },
    { rule: { color: "biru" }, excludeRule: { shape: "persegi" } },
    { rule: { color: "hijau" }, excludeRule: { shape: "lingkaran" } },
    { rule: { shape: "persegi" }, excludeRule: { color: "biru" } },
    { rule: { shape: "lingkaran" }, excludeRule: { size: "sedang" } },
  ];
  return pairs.map(({ rule, excludeRule }, i) => {
    const id = 101 + i;
    const pos = i + 1;
    const withSize = rule.size !== undefined || excludeRule.size !== undefined;
    const ruleDesc = descRule(rule);
    const excDesc = descRule(excludeRule);
    const title =
      pos === 1
        ? `Bab 5: ${cap(ruleDesc)} Kecuali ${cap(excDesc)}`
        : pos === 25
          ? `Ujian Bab 5: Kecuali ${cap(excDesc)}`
          : `Kecuali ${cap(excDesc)}`;
    const hint =
      pos === 1
        ? `Masukkan semua ${ruleDesc}, KECUALI yang ${excDesc}!`
        : pos === 25
          ? `Tantangan akhir Bab 5! Pilih ${ruleDesc}, tapi tolak yang ${excDesc}.`
          : `Semua ${ruleDesc} masuk, asal tidak ${excDesc}.`;
    const pred = (c: ShapeCard) => matches(c, rule) && !matches(c, excludeRule);
    const cards = pickCards(id, countForPos(pos), pred, withSize);
    // Ensure at least 1 excluded card appears so the exception actually matters
    const excluded = ALL_CARDS_27.find((c) => matches(c, rule) && matches(c, excludeRule));
    if (excluded) {
      cards[cards.length - 1] = withSize ? excluded : { shape: excluded.shape, color: excluded.color };
    }
    return {
      id,
      mode: "not",
      title,
      hint,
      rule,
      excludeRule,
      cards,
    };
  });
}

// Bab 6 (126-150): Pilah dalam dua tahap (two-stage)
function buildBab6TwoStage(): SortingLevel[] {
  const stagePairs = [
    { bins: SHAPE_BINS, stageTwoBins: SIZE_BINS, desc: "bentuk lalu ukuran" },
    { bins: COLOR_BINS, stageTwoBins: SIZE_BINS, desc: "warna lalu ukuran" },
    { bins: SHAPE_BINS, stageTwoBins: COLOR_BINS, desc: "bentuk lalu warna" },
    { bins: SIZE_BINS, stageTwoBins: SHAPE_BINS, desc: "ukuran lalu bentuk" },
    { bins: COLOR_BINS, stageTwoBins: SHAPE_BINS, desc: "warna lalu bentuk" },
  ];
  return Array.from({ length: 25 }, (_, i) => {
    const id = 126 + i;
    const pos = i + 1;
    const pair = stagePairs[i % stagePairs.length];
    const count = Math.min(7, countForPos(pos));
    const cards: ShapeCard[] = Array.from({ length: count }, (_, j) => {
      return ALL_CARDS_27[(id * 5 + j * 7) % ALL_CARDS_27.length];
    });
    const title =
      pos === 1
        ? "Bab 6: Pilah Dua Tahap"
        : pos === 25
          ? "Ujian Bab 6: Dua Tahap"
          : `Dua Tahap: ${cap(pair.desc)}`;
    const hint =
      pos === 1
        ? `Pilah tiap kartu dalam dua langkah: pilih ${pair.desc}!`
        : pos === 25
          ? `Tantangan akhir Bab 6! Pilah 7 kartu berdasarkan ${pair.desc}.`
          : `Langkah 1 lalu langkah 2: pilah berdasarkan ${pair.desc}.`;
    return {
      id,
      mode: "two-stage",
      title,
      hint,
      rule: {},
      bins: pair.bins,
      stageTwoBins: pair.stageTwoBins,
      cards,
    };
  });
}

// Bab 7 (151-175): Periksa hasil pemilahan (fix-wrong)
function buildBab7FixWrong(): SortingLevel[] {
  const binSets = [
    { bins: SHAPE_BINS, desc: "bentuknya" },
    { bins: COLOR_BINS, desc: "warnanya" },
    { bins: SIZE_BINS, desc: "ukurannya" },
  ];
  return Array.from({ length: 25 }, (_, i) => {
    const id = 151 + i;
    const pos = i + 1;
    const set = binSets[i % binSets.length];
    const count = Math.min(7, Math.max(5, countForPos(pos)));
    const wrongCount = pos <= 5 ? 1 : pos <= 15 ? 2 : 3;
    const preSorted: { card: ShapeCard; binIndex: number }[] = [];
    for (let j = 0; j < count; j++) {
      const card = ALL_CARDS_27[(id * 3 + j * 10) % ALL_CARDS_27.length];
      const trueBin = set.bins.findIndex((b) => matches(card, b.rule));
      const isWrong = j < wrongCount;
      const binIndex = isWrong ? (trueBin + 1 + (j % 2)) % 3 : trueBin;
      preSorted.push({ card, binIndex });
    }
    const title =
      pos === 1
        ? "Bab 7: Periksa Keranjang"
        : pos === 25
          ? "Ujian Bab 7: Rapikan Gudang"
          : `Perbaiki ${wrongCount} Kartu`;
    const hint =
      pos === 1
        ? `Ada kartu yang salah keranjang! Ketuk kartu yang salah, lalu pindahkan sesuai ${set.desc}.`
        : pos === 25
          ? `Tantangan akhir Bab 7! Temukan ${wrongCount} kartu salah tempat berdasarkan ${set.desc}.`
          : `Cek semua keranjang dan pindahkan kartu yang tidak sesuai ${set.desc}.`;
    return {
      id,
      mode: "fix-wrong",
      title,
      hint,
      rule: {},
      bins: set.bins,
      preSorted,
      cards: preSorted.map((p) => p.card),
    };
  });
}

// Bab 8 (176-200): Simpulkan aturan dari contoh (infer)
function buildBab8Infer(): SortingLevel[] {
  const rules: Partial<ShapeCard>[] = [
    { shape: "lingkaran" },
    { color: "merah" },
    { size: "besar" },
    { shape: "segitiga" },
    { color: "biru" },
    { size: "kecil" },
    { shape: "persegi" },
    { color: "hijau" },
    { size: "sedang" },
    { shape: "lingkaran", color: "biru" },
    { shape: "persegi", color: "merah" },
    { shape: "segitiga", color: "hijau" },
    { shape: "lingkaran", size: "kecil" },
    { shape: "persegi", size: "besar" },
    { color: "merah", size: "besar" },
    { color: "biru", size: "kecil" },
    { shape: "segitiga", size: "sedang" },
    { shape: "lingkaran", color: "merah" },
    { shape: "persegi", color: "hijau" },
    { color: "hijau", size: "besar" },
    { shape: "segitiga", color: "biru" },
    { shape: "lingkaran", size: "besar" },
    { color: "merah", size: "kecil" },
    { shape: "persegi", size: "sedang" },
    { shape: "lingkaran", color: "hijau" },
  ];
  return rules.map((rule, i) => {
    const id = 176 + i;
    const pos = i + 1;
    const yesAll = ALL_CARDS_27.filter((c) => matches(c, rule));
    const noAll = ALL_CARDS_27.filter((c) => !matches(c, rule));
    const examples: { card: ShapeCard; accepted: boolean }[] = [
      { card: yesAll[(i * 2) % yesAll.length], accepted: true },
      { card: yesAll[(i * 2 + 3) % yesAll.length], accepted: true },
      { card: yesAll[(i * 2 + 5) % yesAll.length], accepted: true },
      { card: noAll[(i * 3) % noAll.length], accepted: false },
      { card: noAll[(i * 3 + 4) % noAll.length], accepted: false },
      { card: noAll[(i * 3 + 7) % noAll.length], accepted: false },
    ];
    const title =
      pos === 1
        ? "Bab 8: Tebak Aturannya"
        : pos === 25
          ? "Ujian Akhir: Master Gudang"
          : `Detektif Aturan #${pos}`;
    const hint =
      pos === 1
        ? "Amati kartu Diterima dan Ditolak, temukan kesamaannya, lalu pilah kartu baru!"
        : pos === 25
          ? "Level 200! Simpulkan aturan tersembunyi dari contoh untuk menyelesaikan seluruh mode."
          : "Bandingkan contoh Diterima dan Ditolak untuk menebak aturan keranjang.";
    return {
      id,
      mode: "infer",
      title,
      hint,
      rule,
      examples,
      cards: pickCards(id, countForPos(pos), (c) => matches(c, rule), true),
    };
  });
}



export const SORTING_LEVELS: SortingLevel[] = [
  // === BAB 1 (Level 1-25): Pilah satu ciri (bentuk atau warna) ===
  {
    id: 1,
    title: "Keranjang Lingkaran",
    hint: "Pilih keranjang lingkaran untuk semua kartu bulat.",
    rule: { shape: "lingkaran" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "biru" },
    ],
  },
  {
    id: 2,
    title: "Cari Warna Merah",
    hint: "Kali ini lihat warnanya. Bentuk apa pun boleh asal merah.",
    rule: { color: "merah" },
    cards: [
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "merah" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "merah" },
    ],
  },
  {
    id: 3,
    title: "Kotak Persegi",
    hint: "Masukkan semua kartu berbentuk persegi ke keranjang.",
    rule: { shape: "persegi" },
    cards: [
      { shape: "persegi", color: "hijau" },
      { shape: "lingkaran", color: "biru" },
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 4,
    title: "Semua Segitiga",
    hint: "Pilih keranjang segitiga untuk kartu bersudut tiga.",
    rule: { shape: "segitiga" },
    cards: [
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 5,
    title: "Warna Hijau Daun",
    hint: "Pilih semua kartu yang berwarna hijau, bentuk bebas.",
    rule: { color: "hijau" },
    cards: [
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "hijau" },
      { shape: "lingkaran", color: "merah" },
    ],
  },
  {
    id: 6,
    title: "Biru Seperti Langit",
    hint: "Kumpulkan kartu berwarna biru tanpa peduli bentuknya.",
    rule: { color: "biru" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "biru" },
    ],
  },
  {
    id: 7,
    title: "Roda Lingkaran",
    hint: "Kartu pertama bukan lingkaran. Teliti sebelum mengetuk!",
    rule: { shape: "lingkaran" },
    cards: [
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "biru" },
      { shape: "lingkaran", color: "biru" },
      { shape: "lingkaran", color: "hijau" },
    ],
  },
  {
    id: 8,
    title: "Puncak Segitiga",
    hint: "Semua segitiga masuk keranjang, bentuk lain ke Lainnya.",
    rule: { shape: "segitiga" },
    cards: [
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "merah" },
      { shape: "segitiga", color: "biru" },
    ],
  },
  {
    id: 9,
    title: "Merah Menyala",
    hint: "Perhatikan warnanya! Hanya warna merah yang dipilih.",
    rule: { color: "merah" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "hijau" },
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 10,
    title: "Barisan Persegi",
    hint: "Pilih semua kartu persegi, sisanya taruh di Lainnya.",
    rule: { shape: "persegi" },
    cards: [
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "hijau" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 11,
    title: "Hijau Segar",
    hint: "Jangan terkecoh bentuknya. Yang penting warnanya hijau!",
    rule: { color: "hijau" },
    cards: [
      { shape: "segitiga", color: "hijau" },
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "hijau" },
      { shape: "segitiga", color: "biru" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 12,
    title: "Pesta Lingkaran",
    hint: "Semua lingkaran masuk, meski warnanya berbeda-beda.",
    rule: { shape: "lingkaran" },
    cards: [
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "biru" },
    ],
  },
  {
    id: 13,
    title: "Biru Laut",
    hint: "Semua kartu biru masuk keranjang, bentuk apa saja boleh.",
    rule: { color: "biru" },
    cards: [
      { shape: "segitiga", color: "hijau" },
      { shape: "lingkaran", color: "biru" },
      { shape: "persegi", color: "merah" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "merah" },
    ],
  },
  {
    id: 14,
    title: "Tenda Segitiga",
    hint: "Fokus pada bentuk segitiga, jangan tertipu warna yang sama.",
    rule: { shape: "segitiga" },
    cards: [
      { shape: "persegi", color: "merah" },
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "hijau" },
      { shape: "segitiga", color: "biru" },
    ],
  },
  {
    id: 15,
    title: "Blok Persegi",
    hint: "Cari semua persegi di antara kartu yang warnanya mirip.",
    rule: { shape: "persegi" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "hijau" },
    ],
  },
  {
    id: 16,
    title: "Semua Merah",
    hint: "Fokus pada warna merah, banyak kartu biru dan hijau mengecoh.",
    rule: { color: "merah" },
    cards: [
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "biru" },
    ],
  },
  {
    id: 17,
    title: "Atap Segitiga",
    hint: "Pilih hanya kartu segitiga di tengah barisan kartu lain.",
    rule: { shape: "segitiga" },
    cards: [
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "merah" },
      { shape: "segitiga", color: "biru" },
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "hijau" },
    ],
  },
  {
    id: 18,
    title: "Serba Hijau",
    hint: "Kali ini cuma sedikit kartu hijau. Tetap teliti ya!",
    rule: { color: "hijau" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "persegi", color: "hijau" },
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "lingkaran", color: "biru" },
    ],
  },
  {
    id: 19,
    title: "Kumpulan Persegi",
    hint: "Hanya bentuk persegi yang masuk keranjang.",
    rule: { shape: "persegi" },
    cards: [
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "hijau" },
      { shape: "segitiga", color: "biru" },
    ],
  },
  {
    id: 20,
    title: "Koin Lingkaran",
    hint: "Masukkan semua lingkaran, meski warnanya berganti-ganti.",
    rule: { shape: "lingkaran" },
    cards: [
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "merah" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "merah" },
    ],
  },
  {
    id: 21,
    title: "Jeda Santai Biru",
    hint: "Ronde ringan! Kumpulkan semua kartu berwarna biru.",
    rule: { color: "biru" },
    cards: [
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "biru" },
    ],
  },
  {
    id: 22,
    title: "Segitiga Cepat",
    hint: "Temukan kartu segitiga di antara lingkaran dan persegi.",
    rule: { shape: "segitiga" },
    cards: [
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "biru" },
    ],
  },
  {
    id: 23,
    title: "Merah Ceria",
    hint: "Pilih semua kartu merah dengan cepat dan tepat.",
    rule: { color: "merah" },
    cards: [
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "segitiga", color: "merah" },
      { shape: "persegi", color: "biru" },
    ],
  },
  {
    id: 24,
    title: "Lingkaran Lagi",
    hint: "Pemanasan sebelum akhir bab: pilih semua lingkaran.",
    rule: { shape: "lingkaran" },
    cards: [
      { shape: "persegi", color: "hijau" },
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "merah" },
      { shape: "lingkaran", color: "hijau" },
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "merah" },
    ],
  },
  {
    id: 25,
    title: "Ujian Bab 1: Warna Biru",
    hint: "Tantangan akhir Bab 1! Pilah 8 kartu berdasarkan warna biru.",
    rule: { color: "biru" },
    cards: [
      { shape: "persegi", color: "merah" },
      { shape: "lingkaran", color: "biru" },
      { shape: "segitiga", color: "hijau" },
      { shape: "persegi", color: "biru" },
      { shape: "lingkaran", color: "merah" },
      { shape: "segitiga", color: "biru" },
      { shape: "persegi", color: "hijau" },
      { shape: "lingkaran", color: "biru" },
    ],
  },

  // === BAB 2 (Level 26-50): Tiga keranjang dan ciri ukuran (kecil, sedang, besar) ===
  {
    id: 26,
    title: "Tiga Ukuran",
    hint: "Bab baru! Pilah kartu ke keranjang Kecil, Sedang, atau Besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
    ],
  },
  {
    id: 27,
    title: "Persegi Tiga Ukuran",
    hint: "Lihat besar kecilnya persegi, lalu masukkan ke keranjang yang pas.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "merah", size: "besar" },
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "sedang" },
      { shape: "persegi", color: "merah", size: "sedang" },
    ],
  },
  {
    id: 28,
    title: "Segitiga Bertingkat",
    hint: "Cocokkan ukuran setiap segitiga ke keranjang Kecil, Sedang, atau Besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "besar" },
      { shape: "segitiga", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "segitiga", color: "merah", size: "kecil" },
    ],
  },
  {
    id: 29,
    title: "Campur Bentuk, Lihat Ukuran",
    hint: "Bentuknya berubah-ubah, tapi kamu cukup perhatikan ukurannya.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "merah", size: "kecil" },
      { shape: "persegi", color: "biru", size: "besar" },
      { shape: "segitiga", color: "hijau", size: "sedang" },
      { shape: "lingkaran", color: "hijau", size: "besar" },
      { shape: "persegi", color: "merah", size: "kecil" },
    ],
  },
  {
    id: 30,
    title: "Semua Warna, Tiga Ukuran",
    hint: "Jangan terkecoh warna! Pilih keranjang sesuai ukuran kartu.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "hijau", size: "kecil" },
      { shape: "segitiga", color: "merah", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
    ],
  },
  {
    id: 31,
    title: "Urutan Terbalik",
    hint: "Dimulai dari yang besar dulu! Perhatikan ukurannya baik-baik.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "hijau", size: "besar" },
      { shape: "persegi", color: "merah", size: "sedang" },
      { shape: "segitiga", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "persegi", color: "hijau", size: "besar" },
    ],
  },
  {
    id: 32,
    title: "Kembar Ukuran",
    hint: "Dua kartu berturut-turut bisa saja berukuran sama.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "merah", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "persegi", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "sedang" },
    ],
  },
  {
    id: 33,
    title: "Kecil atau Sedang?",
    hint: "Bandingkan baik-baik antara ukuran kecil dan sedang.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "persegi", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
    ],
  },
  {
    id: 34,
    title: "Sedang atau Besar?",
    hint: "Perhatikan batas ukuran sedang dan besar pada setiap kartu.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "hijau", size: "besar" },
      { shape: "segitiga", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "merah", size: "besar" },
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "besar" },
    ],
  },
  {
    id: 35,
    title: "Tiga Bentuk Berbeda",
    hint: "Setiap bentuk muncul dengan ukuran acak. Cek ukurannya!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "lingkaran", color: "hijau", size: "besar" },
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "sedang" },
    ],
  },
  {
    id: 36,
    title: "Warna Sama, Ukuran Beda",
    hint: "Semua kartu berwarna merah, jadi fokus penuh pada ukurannya.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "merah", size: "besar" },
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "persegi", color: "merah", size: "sedang" },
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "merah", size: "besar" },
      { shape: "segitiga", color: "merah", size: "kecil" },
    ],
  },
  {
    id: 37,
    title: "Serba Biru Bertingkat",
    hint: "Semua biru! Bedakan mana yang kecil, sedang, dan besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "biru", size: "besar" },
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "besar" },
      { shape: "segitiga", color: "biru", size: "sedang" },
    ],
  },
  {
    id: 38,
    title: "Taman Hijau",
    hint: "Semua kartu hijau, pilah ke keranjang Kecil, Sedang, atau Besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "persegi", color: "hijau", size: "sedang" },
      { shape: "lingkaran", color: "hijau", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "sedang" },
    ],
  },
  {
    id: 39,
    title: "Tebak Ukuran Lingkaran",
    hint: "Hanya ada lingkaran di sini, tapi ukurannya terus berganti.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "merah", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "merah", size: "kecil" },
      { shape: "lingkaran", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "biru", size: "besar" },
    ],
  },
  {
    id: 40,
    title: "Gudang Penuh",
    hint: "Tujuh kartu beragam bentuk dan warna menanti dipilah ukurannya!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "merah", size: "kecil" },
      { shape: "segitiga", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "hijau", size: "besar" },
      { shape: "persegi", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "besar" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "persegi", color: "biru", size: "besar" },
    ],
  },
  {
    id: 41,
    title: "Pengecoh Warna",
    hint: "Warna kartu berubah cepat, tetap fokus ke ukurannya ya!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "biru", size: "besar" },
      { shape: "persegi", color: "hijau", size: "kecil" },
      { shape: "segitiga", color: "merah", size: "sedang" },
      { shape: "lingkaran", color: "hijau", size: "kecil" },
    ],
  },
  {
    id: 42,
    title: "Tiga Persegi Berbeda",
    hint: "Perhatikan ukuran tiap kartu dengan saksama.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "hijau", size: "besar" },
      { shape: "persegi", color: "merah", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "kecil" },
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "merah", size: "besar" },
      { shape: "segitiga", color: "biru", size: "besar" },
    ],
  },
  {
    id: 43,
    title: "Tangga Ukuran",
    hint: "Dari kecil ke besar lalu turun lagi. Cek setiap kartu!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "biru", size: "kecil" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "persegi", color: "merah", size: "besar" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "merah", size: "sedang" },
    ],
  },
  {
    id: 44,
    title: "Acak Total",
    hint: "Bentuk, warna, dan ukuran semuanya acak. Tetap tenang!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "biru", size: "besar" },
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "kecil" },
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "hijau", size: "kecil" },
    ],
  },
  {
    id: 45,
    title: "Delapan Kartu Cepat",
    hint: "Delapan kartu! Pilah ke Kecil, Sedang, atau Besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "merah", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "persegi", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "persegi", color: "hijau", size: "kecil" },
      { shape: "lingkaran", color: "merah", size: "besar" },
    ],
  },
  {
    id: 46,
    title: "Ronde Ringan Ukuran",
    hint: "Tarik napas dulu! Pilah 5 kartu berikut berdasarkan ukurannya.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "hijau", size: "kecil" },
      { shape: "persegi", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "merah", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "hijau", size: "kecil" },
    ],
  },
  {
    id: 47,
    title: "Trio Warna-Warni",
    hint: "Tiga ukuran berurutan, lalu acak lagi!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "merah", size: "sedang" },
      { shape: "persegi", color: "hijau", size: "kecil" },
      { shape: "segitiga", color: "hijau", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "besar" },
    ],
  },
  {
    id: 48,
    title: "Hampir Selesai",
    hint: "Enam kartu lagi sebelum tantangan puncak Bab 2.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "persegi", color: "biru", size: "kecil" },
      { shape: "segitiga", color: "merah", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "persegi", color: "merah", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "besar" },
    ],
  },
  {
    id: 49,
    title: "Pemanasan Akhir Bab 2",
    hint: "Periksa ukuran tiap kartu dengan teliti!",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "lingkaran", color: "merah", size: "besar" },
      { shape: "persegi", color: "hijau", size: "kecil" },
      { shape: "segitiga", color: "biru", size: "sedang" },
      { shape: "lingkaran", color: "biru", size: "kecil" },
      { shape: "persegi", color: "merah", size: "besar" },
      { shape: "segitiga", color: "hijau", size: "sedang" },
    ],
  },
  {
    id: 50,
    title: "Juara Gudang Bentuk",
    hint: "Tantangan akhir Bab 2! Pilah 8 kartu ke Kecil, Sedang, dan Besar.",
    rule: {},
    bins: SIZE_BINS,
    cards: [
      { shape: "segitiga", color: "merah", size: "kecil" },
      { shape: "persegi", color: "biru", size: "besar" },
      { shape: "lingkaran", color: "hijau", size: "sedang" },
      { shape: "segitiga", color: "hijau", size: "besar" },
      { shape: "persegi", color: "merah", size: "kecil" },
      { shape: "lingkaran", color: "biru", size: "sedang" },
      { shape: "segitiga", color: "biru", size: "sedang" },
      { shape: "persegi", color: "hijau", size: "besar" },
    ],
  },
  ...buildBab3And(),
  ...buildBab4Or(),
  ...buildBab5Not(),
  ...buildBab6TwoStage(),
  ...buildBab7FixWrong(),
  ...buildBab8Infer(),
];
