import type { BalanceLevelConfig, TargetLevelConfig } from "@/lib/game-types";
import { FREE_LEVELS_PER_WORLD } from "@/lib/level-access";
import { BALANCE_LEVELS } from "./balance";
import { TARGET_LEVELS } from "./target";

/**
 * Bab 1 for ages 5–6. It starts with counting dots up to 5 and ends near 15.
 * Level numbers match the regular Bab 1, so stars and progress carry over if the age changes.
 */
type BalanceRow = [title: string, left: number[], right: number[], choices: number[], hint: string];
type TargetRow = [title: string, target: number, pool: number[], hint: string];

const BALANCE_ROWS: BalanceRow[] = [
  // 1–5: sampai 5
  ["Satu Lagi", [2], [1], [1, 2, 3], "Kiri ada 2. Kanan baru 1. Tambah berapa supaya sama?"],
  ["Sampai Tiga", [2, 1], [1], [1, 2, 3], "Hitung titik di kiri, jumlahnya 3. Kanan baru 1."],
  ["Dua dan Dua", [2, 2], [1], [1, 3, 4], "Dua tambah dua jadi 4. Kanan baru 1, kurang berapa?"],
  ["Menuju Lima", [3, 2], [3], [1, 2, 4], "Kiri ada 5. Kanan sudah 3. Cari balok yang kurang."],
  ["Lima Titik", [4, 1], [1], [2, 3, 4], "Kiri berisi 5 titik. Kanan baru 1 titik."],
  // 6–10: sampai 8
  ["Genap Enam", [3, 3], [4], [1, 2, 3], "Tiga tambah tiga jadi 6. Kanan sudah 4."],
  ["Enam Lagi", [5, 1], [3], [2, 3, 4], "Kiri ada 6. Lanjutkan hitungan kanan dari 3 sampai 6."],
  ["Rahasia Tujuh", [4, 3], [5], [1, 2, 3], "Kiri ada 7. Kanan sudah 5, tinggal sedikit lagi!"],
  ["Tujuh Buah", [5, 2], [4], [2, 3, 5], "Hitung kiri sampai 7. Lalu lengkapi sisi kanan dari 4."],
  ["Dua Balok Kanan", [4, 4], [3, 2], [2, 3, 4], "Kiri ada 8. Kanan punya 3 dan 2. Berapa lagi?"],
  // 11–18: sampai 10
  ["Delapan Titik", [5, 3], [4], [3, 4, 5], "Kiri ada 8. Kanan baru separuhnya."],
  ["Sembilan Titik", [5, 4], [6], [2, 3, 4], "Kiri ada 9. Lanjutkan dari 6: tujuh, delapan, sembilan."],
  ["Hampir Sepuluh", [6, 3], [7], [1, 2, 3], "Kanan sudah 7. Butuh berapa lagi supaya jadi 9?"],
  ["Teman Sepuluh", [5, 5], [6], [3, 4, 5], "Dua tangan punya 10 jari. Kanan sudah 6."],
  ["Sepuluh Lagi", [7, 3], [8], [1, 2, 3], "Kiri ada 10. Kanan sudah 8. Kurang berapa?"],
  ["Tiga Balok", [2, 3, 4], [5], [3, 4, 5], "Jumlahkan tiga balok di kiri dulu. Hasilnya 9."],
  ["Kanan Berdua", [6, 4], [3, 4], [2, 3, 4], "Kanan punya 3 dan 4, jadi 7. Kiri ada 10."],
  ["Sepuluh dari Tiga", [8, 2], [3], [6, 7, 8], "Kiri ada 10. Hitung maju dari 3 sampai 10."],
  // 19–25: sedikit di atas 10
  ["Lebih dari Sepuluh", [6, 5], [8], [2, 3, 4], "Enam tambah lima jadi 11. Kanan sudah 8."],
  ["Sebelas Buah", [7, 4], [5], [5, 6, 7], "Kiri ada 11. Kanan baru 5. Hitung maju, yuk!"],
  ["Dua Belas", [6, 6], [9], [2, 3, 4], "Enam tambah enam jadi 12. Kanan sudah 9."],
  ["Tiga Kembar", [4, 4, 4], [7], [4, 5, 6], "Empat, empat, dan empat jumlahnya 12. Kanan sudah 7."],
  ["Hitung Sendiri", [5, 4], [2], [6, 7, 8], "Sekarang jumlahnya disembunyikan. Hitung titik di kiri, ya!"],
  ["Dua Sisi Ramai", [7, 5], [4, 3], [4, 5, 6], "Kiri ada 12. Kanan punya 4 dan 3. Berapa yang kurang?"],
  ["Juara Timbangan", [8, 5], [6, 3], [3, 4, 5], "Kiri ada 13. Kanan punya 6 dan 3. Kamu pasti bisa!"],
];

const TARGET_ROWS: TargetRow[] = [
  // 1–5: sampai 5
  ["Ayo Jadi 3", 3, [1, 2, 4], "Pilih 2 kartu supaya titiknya jadi 3."],
  ["Ayo Jadi 4", 4, [1, 2, 3], "Cari 2 kartu yang jumlahnya 4."],
  ["Ayo Jadi 5", 5, [1, 2, 3], "Kartu 3 butuh teman supaya jadi 5."],
  ["Lima Lagi", 5, [1, 3, 4], "Mulai dari kartu 4. Tambah berapa supaya jadi 5?"],
  ["Banyak Cara", 5, [1, 1, 3, 4], "Ada lebih dari satu cara. Pilih kartu sampai titiknya 5."],
  // 6–11: sampai 8
  ["Menuju 6", 6, [2, 3, 4, 5], "Cari kartu yang jumlahnya 6."],
  ["Kembar Tiga", 6, [1, 3, 3, 4], "Tiga tambah tiga jadi berapa, ya?"],
  ["Menuju 7", 7, [1, 2, 4, 5], "Mulai dari kartu 5, lalu cari temannya supaya jadi 7."],
  ["Tujuh Titik", 7, [3, 4, 5, 6], "Dua kartu ini hampir sama besar. Jumlahnya 7."],
  ["Menuju 8", 8, [2, 3, 5, 7], "Kartu 5 butuh teman supaya jadi 8."],
  ["Delapan Lagi", 8, [1, 2, 5, 6], "Kartu 6 butuh berapa lagi supaya jadi 8?"],
  // 12–19: sampai 10
  ["Menuju 9", 9, [2, 4, 5, 6], "Cari dua kartu yang jumlahnya 9."],
  ["Sembilan Titik", 9, [1, 3, 6, 7], "Mulai dari 6. Hitung maju sampai 9."],
  ["Teman Sepuluh", 10, [3, 5, 6, 7], "Kartu 7 butuh teman supaya jadi 10."],
  ["Sepuluh Jari", 10, [2, 4, 5, 6], "Angkat 6 jari. Berapa jari lagi supaya jadi 10?"],
  ["Tiga Teman", 6, [1, 2, 3, 7], "Coba pakai tiga kartu kecil supaya jadi 6."],
  ["Bertiga Lagi", 8, [1, 3, 4, 6], "Gabungkan 1, 3, dan satu kartu lagi supaya jadi 8."],
  ["Sepuluh Bertiga", 10, [2, 3, 5, 9], "Tiga kartu bisa jadi 10. Mulai dari kartu 5."],
  ["Sepuluh Berdua", 10, [1, 4, 8, 9], "Kartu 9 cuma butuh satu teman kecil."],
  // 20–25: sedikit di atas 10
  ["Menuju 11", 11, [4, 5, 6, 8], "Angka 5 dan 6 itu tetangga. Coba jumlahkan!"],
  ["Menuju 12", 12, [3, 5, 7, 8], "Kartu 7 butuh 5 lagi supaya jadi 12."],
  ["Kembar Enam", 12, [4, 6, 6, 9], "Ada dua kartu kembar. Kalau digabung, jadinya 12."],
  ["Dua Belas Bertiga", 12, [2, 4, 6, 7], "Coba gabungkan kartu 2, 4, dan 6."],
  ["Menuju 13", 13, [4, 5, 8, 10], "Mulai dari kartu 8, lalu hitung maju sampai 13."],
  ["Juara Angka", 15, [4, 5, 6, 8], "Tiga angka yang berurutan bisa jadi 15."],
];

export const BALANCE_BEGINNER_LEVELS: BalanceLevelConfig[] = [
  ...BALANCE_ROWS.map(([title, left, rightFixed, choices, hint], index): BalanceLevelConfig => ({
    id: index + 1,
    free: index < FREE_LEVELS_PER_WORLD,
    beginner: true,
    title,
    left,
    rightFixed,
    choices,
    hint,
    showSums: title !== "Hitung Sendiri",
  })),
  ...BALANCE_LEVELS.slice(BALANCE_ROWS.length),
];

export const TARGET_BEGINNER_LEVELS: TargetLevelConfig[] = [
  ...TARGET_ROWS.map(([title, target, pool, hint], index): TargetLevelConfig => ({
    id: index + 1,
    free: index < FREE_LEVELS_PER_WORLD,
    beginner: true,
    title,
    target,
    pool,
    hint,
  })),
  ...TARGET_LEVELS.slice(TARGET_ROWS.length),
];
