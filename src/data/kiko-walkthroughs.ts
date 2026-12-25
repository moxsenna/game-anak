import type { AgeGroup } from "@/lib/age-group";
import { AGE_SUPPORT } from "@/lib/age-support";
import type { GameModuleId } from "@/lib/game-types";

export type WalkthroughStep =
  | { kind: "clue"; target: string; message: string }
  | { kind: "action"; target: string; message: string };

function clue(target: string, message: string): WalkthroughStep {
  return { kind: "clue", target, message };
}

function action(target: string, message: string): WalkthroughStep {
  return { kind: "action", target, message };
}

/**
 * Level 1 guides for the other ages. Add one when `forAge` in `src/lib/tuning/<world>.ts` changes Level 1
 * so much that the guide for ages 7–8 below no longer fits. Read them with `getWalkthrough`.
 */
export const AGE_WALKTHROUGHS: Record<"5-6" | "9+", Partial<Record<GameModuleId, readonly WalkthroughStep[]>>> = {
  "5-6": {
    shapes: [
      clue("shape-mold", "Lihat cetakannya. Ada dua kotak di atas dan satu di kiri bawah. Keping siku bentuknya sama."),
      action("cell-0,0", "Kepingnya sudah menghadap ke arah yang benar. Ketuk pojok kiri atas cetakan untuk memasangnya."),
    ],
    target: [
      clue("number-goal", "Target kita 3. Kita perlu dua kartu yang titiknya pas 3."),
      action("card-0", "Kartu ini punya 1 titik. Ketuk kartu 1."),
      action("card-1", "Sudah ada 1 titik. Tambah 2 titik supaya jadi 3. Ketuk kartu 2."),
    ],
    balance: [
      clue("scale", "Lihat timbangannya. Di kiri ada 2 titik. Di kanan baru 1 titik."),
      action("weight-1", "Sisi kanan butuh 1 titik lagi supaya sama berat. Ketuk balok 1."),
    ],
    garden: [
      clue("garden-map", "Bunganya haus. Air harus mengalir lewat pipa, dari mata air sampai ke bunga."),
      action("pipe-1,0", "Hanya pipa ini yang belum menyambung. Ketuk untuk memutarnya."),
      action("valve", "Semua pipa sudah tersambung. Ketuk Buka Keran!"),
    ],
    stars: [
      clue("stars-rule", "Kita bergantian mengambil bintang. Siapa yang mengambil bintang terakhir akan menang."),
      action("take-1", "Ada tiga bintang. Ketuk Ambil 1, lalu giliranku."),
      action("take-1", "Aku juga ambil satu. Tersisa satu bintang. Ketuk Ambil 1 lagi!"),
    ],
  },
  "9+": {
    stars: [
      clue("stars-rule", "Baca aturannya. Siapa yang mengambil bintang terakhir akan menang."),
      action("take-2", "Ada lima bintang. Ketuk Ambil 2 supaya tersisa tiga. Dengan sisa tiga, Kiko tidak bisa menang."),
    ],
    target: [
      clue("number-goal", "Target kita 20. Kartu terbesar 11 dan 7 jumlahnya 18, jadi sisanya tidak pas. Kita perlu tiga kartu."),
      action("card-3", "Mulai dari kartu 11. Ketuk kartu 11."),
      action("card-1", "Dari 11 ke 20 kurang 9. Kartu 5 dan 4 jumlahnya 9. Ketuk kartu 5."),
      action("card-0", "Sekarang 16. Tinggal 4 lagi. Ketuk kartu 4."),
    ],
    balance: [
      clue("scale", "Hitung kedua sisi dulu. Kiri 9, 8, dan 6, jadi 23. Kanan 7 dan 5, jadi 12."),
      action("weight-11", "Dari 12 ke 23 kurang 11. Ketuk balok 11."),
    ],
    pattern: [
      clue("pattern-repeat", "Baca keping dari kiri. Dua segitiga merah, lalu satu lingkaran biru. Kelompok itu berulang."),
      clue("pattern-gap", "Setelah lingkaran biru yang terakhir baru ada satu segitiga merah. Keping apa berikutnya?"),
      action("piece-🔺", "Satu segitiga merah lagi! Ketuk keping ini."),
    ],
  },
};

export const KIKO_WALKTHROUGHS: Record<GameModuleId, readonly WalkthroughStep[]> = {
  target: [
    clue("number-goal", "Target kita 10. Kita perlu dua kartu yang jumlahnya pas 10."),
    action("card-1", "Ketuk kartu 4 dulu."),
    action("card-2", "Kita sudah punya 4. Tambah 6 supaya jumlahnya jadi 10. Ketuk kartu 6."),
  ],
  balance: [
    clue("scale", "Lihat timbangannya. Sisi kiri berjumlah 10. Sisi kanan baru 3."),
    action("weight-7", "Sisi kanan butuh 7 lagi supaya sama berat. Ketuk balok 7."),
  ],
  pattern: [
    clue("pattern-repeat", "Baca keping dari kiri. Segitiga merah, lingkaran biru, lalu segitiga merah lagi. Kedua bentuk itu bergantian."),
    clue("pattern-gap", "Tanda tanya muncul setelah segitiga merah. Kalau polanya berulang, bentuk apa yang datang berikutnya?"),
    action("piece-🔵", "Giliran lingkaran biru! Ketuk keping ini untuk mengisi tempat yang kosong."),
  ],
  maze: [
    clue("maze-map", "Ini hutanku! Aku mau mengambil semua buah, lalu membuka peti harta."),
    action("ArrowRight", "Ada buah di sebelahku. Ketuk petaknya supaya aku melompat ke sana."),
    action("ArrowDown", "Hap, dapat! Jalannya belok ke bawah. Ketuk petak itu."),
    clue("maze-map", "Sekarang giliranmu! Ambil semua buah, lalu antar aku ke peti. Kamu juga bisa menggambar jalannya dengan jari."),
  ],
  sorting: [
    clue("sorting-card", "Lihat bentuk kartunya. Ini lingkaran. Kita akan mencari semua kartu berbentuk lingkaran."),
    action("yes", "Bentuknya lingkaran, jadi ketuk Ya."),
    clue("sorting-card", "Kartu berikutnya bersudut tiga. Bentuknya segitiga."),
    action("no", "Segitiga tidak cocok dengan aturan kita. Ketuk Tidak."),
    clue("sorting-card", "Sekarang giliranmu! Lihat setiap kartu baik-baik. Kartunya juga bisa digeser ke kotak."),
  ],
  story: [
    clue("story-slots", "Ayo susun ceritaku dari awal sampai akhir. Kejadian paling awal masuk ke halaman 1."),
    action("story-0", "Apa yang terjadi paling dulu? Ketuk kartu Awan hitam berkumpul."),
    action("slot-0", "Awan hitam berkumpul. Betul, itu yang pertama! Ketuk halaman 1 untuk menaruhnya."),
    clue("story-cards", "Kartu juga bisa digeser dengan jari. Geser kartu lain ke halaman berikutnya, lalu ketuk Periksa."),
  ],
  detective: [
    clue("detective-clues", "Baca petunjuknya dulu. Bola untuk siapa, ya? Bola untuk Kucing!"),
    action("gift-ball", "Ketuk hadiah Bola dulu."),
    action("animal-cat", "Ketuk Kucing untuk memberikan Bola."),
    action("gift-apple", "Sekarang tinggal Apel. Ketuk hadiahnya."),
    action("animal-rabbit", "Ketuk Kelinci untuk memberikan Apel."),
    action("check-gifts", "Kedua teman sudah dapat hadiah. Ketuk Periksa Hadiah."),
  ],
  shapes: [
    clue("shape-mold", "Lihat cetakannya. Ada dua kotak di atas dan satu di kiri bawah. Keping siku harus mengikuti bentuk itu."),
    action("rotate", "Ketuk Putar satu kali agar bentuk kepingnya cocok."),
    action("cell-0,0", "Ketuk pojok kiri atas cetakan untuk meletakkan titik pada keping di situ."),
  ],
  machine: [
    clue("machine-rule", "Baca aturan mesin. Kalau kartunya bergambar daun, lampu akan menyala."),
    clue("machine-input", "Lihat kartu yang masuk. Gambarnya daun, jadi aturan tadi berlaku."),
    action("reaction-lampu", "Ketuk Lampu menyala untuk menunjukkan reaksi mesin."),
  ],
  trains: [
    clue("train-order", "Lihat urutan tujuan. Kelinci ada di depan, lalu Kucing."),
    action("car-cat", "Pada rangkaianmu, Kucing masih di depan. Ketuk gerbong Kucing."),
    action("car-rabbit", "Ketuk gerbong Kelinci di sebelahnya untuk menukar posisi mereka."),
  ],
  garden: [
    clue("garden-map", "Bunganya haus. Air harus mengalir lewat pipa, dari mata air sampai ke bunga."),
    action("pipe-1,0", "Pipa ini belum menyambung ke mata air. Ketuk untuk memutarnya."),
    action("pipe-2,1", "Airnya mengalir! Ketuk pipa ini supaya sampai ke bunga."),
    action("valve", "Semua pipa sudah tersambung. Ketuk Buka Keran!"),
  ],
  stars: [
    clue("stars-rule", "Baca aturannya. Siapa yang mengambil bintang terakhir akan menang."),
    action("take-2", "Tersisa dua bintang. Ketuk Ambil 2 agar kamu mendapat bintang terakhir."),
  ],
};

/** The guide as this age gets it. The short one ends after the first action, and the child finds out the rest. */
export function getWalkthrough(world: GameModuleId, age: AgeGroup): readonly WalkthroughStep[] {
  const steps = (age === "7-8" ? undefined : AGE_WALKTHROUGHS[age][world]) ?? KIKO_WALKTHROUGHS[world];
  return AGE_SUPPORT[age].shortGuide ? steps.slice(0, steps.findIndex(({ kind }) => kind === "action") + 1) : steps;
}
