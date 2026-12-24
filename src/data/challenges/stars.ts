import type { StarsLevel } from "@/lib/challenge-rules";

const REMATCHES = [
  ["Tujuh Bintang", 7, [1, 2], false],
  ["Simpan Satu untuk Kiko", 8, [1, 2], true],
  ["Lompatan Tiga", 7, [1, 3], false],
  ["Jejak Sepuluh Bintang", 10, [1, 2, 3], false],
  ["Jangan Habiskan Semua", 8, [1, 2, 3], true],
  ["Langkah Ganjil", 9, [1, 3], false],
  ["Bintang Kembar", 11, [1, 2], true],
  ["Sembilan di Angkasa", 9, [1, 2, 3], false],
  ["Satu atau Empat", 9, [1, 4], false],
  ["Jebakan Bintang", 8, [1, 3], true],
  ["Sisa di Ujung Jalan", 11, [1, 2, 3], false],
  ["Ambil Satu, Dua, atau Empat", 11, [1, 2, 4], false],
  ["Putaran Panjang", 13, [1, 2, 3], false],
  ["Kejutan Empat Bintang", 13, [1, 4], false],
  ["Bintang Terakhir untuk Kiko", 12, [1, 2, 3], true],
  ["Jarak Dua Bintang", 15, [1, 3, 4], false],
  ["Jebakan di Langit", 14, [1, 2, 4], true],
  ["Pilih Langkah Ganjil", 15, [1, 3, 5], false],
  ["Giliran Panjang Kiko", 14, [1, 3, 5], true],
  ["Duel Terakhir", 16, [1, 3, 4], true],
] as const;

/** The smallest pile above `floor` that loses for whoever has to move. */
function losingPile(moves: readonly number[], lastLoses: boolean, floor = 1): number {
  const wins = [lastLoses];
  for (let pile = 1; ; pile++) {
    wins[pile] = moves.some((move) => move <= pile && !wins[pile - move]);
    if (pile > floor && !wins[pile]) return pile;
  }
}

const PILE_HINTS = [
  "Coba sisakan {k} bintang untuk Kiko.",
  "Kiko kesulitan kalau gilirannya tersisa {k} bintang.",
  "Hitung mundur dari akhir, lalu cari cara menyisakan {k} bintang.",
  "Sebelum mengambil, bayangkan Kiko menghadapi {k} bintang.",
  "Hati-hati, jangan sampai kamu yang menghadapi {k} bintang.",
  "Ingat angka {k}. Itu jumlah yang bagus untuk disisakan bagi Kiko.",
];

const paidRematches: StarsLevel[] = REMATCHES.map(([title, total, moves, lastLoses], index) => {
  const nearest = losingPile(moves, lastLoses);
  // Later rounds plan one step further ahead.
  const pile = index < 8 ? nearest : losingPile(moves, lastLoses, nearest);
  return {
    kind: "stars",
    id: index + 6,
    title,
    total,
    moves,
    lastLoses,
    hint: `Yang mengambil bintang terakhir ${lastLoses ? "kalah" : "menang"}. ${PILE_HINTS[index % PILE_HINTS.length].replace("{k}", String(pile))}`,
  };
});

export const STARS_LEVELS: readonly StarsLevel[] = [
  { kind: "stars", id: 1, title: "Bintang Terakhir", hint: "Ambil satu atau dua bintang. Siapa yang mengambil bintang terakhir menang.", total: 2, moves: [1, 2] },
  { kind: "stars", id: 2, title: "Satu Giliran untuk Kiko", hint: "Pilih jumlah yang kamu ambil agar bisa menang sesudah giliran Kiko.", total: 4, moves: [1, 2] },
  { kind: "stars", id: 3, title: "Dua Cara Kiko Membalas", hint: "Rencanakan balasan jika Kiko mengambil satu atau dua bintang.", total: 5, moves: [1, 2] },
  { kind: "stars", id: 4, title: "Boleh Ambil Tiga", hint: "Kamu dan Kiko sekarang boleh mengambil sampai tiga bintang.", total: 7, moves: [1, 2, 3] },
  { kind: "stars", id: 5, title: "Jangan Ambil yang Terakhir", hint: "Aturannya terbalik. Siapa yang mengambil bintang terakhir kalah.", total: 6, moves: [1, 2], lastLoses: true },
  ...paidRematches,
];
