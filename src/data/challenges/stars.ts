import type { StarsLevel } from "@/lib/challenge-rules";

export const STARS_LEVELS: readonly StarsLevel[] = [
  { kind: "stars", id: 1, title: "Bintang Terakhir", hint: "Ambil satu atau dua bintang. Siapa yang mengambil bintang terakhir menang.", total: 2, moves: [1, 2] },
  { kind: "stars", id: 2, title: "Satu Giliran untuk Kiko", hint: "Pilih jumlah yang kamu ambil agar bisa menang sesudah giliran Kiko.", total: 4, moves: [1, 2] },
  { kind: "stars", id: 3, title: "Dua Cara Kiko Membalas", hint: "Rencanakan balasan jika Kiko mengambil satu atau dua bintang.", total: 5, moves: [1, 2] },
  { kind: "stars", id: 4, title: "Boleh Ambil Tiga", hint: "Kamu dan Kiko sekarang boleh mengambil sampai tiga bintang.", total: 7, moves: [1, 2, 3] },
  { kind: "stars", id: 5, title: "Jangan Ambil yang Terakhir", hint: "Aturannya terbalik. Siapa yang mengambil bintang terakhir kalah.", total: 6, moves: [1, 2], lastLoses: true },
];
