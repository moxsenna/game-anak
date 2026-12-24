import type { GameModuleId } from "@/lib/game-types";

type WalkthroughStep =
  | { kind: "clue"; target: string; message: string }
  | { kind: "action"; target: string; message: string };

function clue(target: string, message: string): WalkthroughStep {
  return { kind: "clue", target, message };
}

function action(target: string, message: string): WalkthroughStep {
  return { kind: "action", target, message };
}

/** Level 1 guides for the ages 5–6 levels. */
export const BEGINNER_WALKTHROUGHS: Partial<Record<GameModuleId, readonly WalkthroughStep[]>> = {
  target: [
    clue("number-goal", "Target kita 3. Kita perlu dua kartu yang titiknya pas 3."),
    action("card-0", "Kartu ini punya 1 titik. Ketuk kartu 1."),
    action("card-1", "Sudah ada 1 titik. Tambah 2 titik supaya jadi 3. Ketuk kartu 2."),
  ],
  balance: [
    clue("scale", "Lihat timbangannya. Di kiri ada 2 titik. Di kanan baru 1 titik."),
    action("weight-1", "Sisi kanan butuh 1 titik lagi supaya sama berat. Ketuk balok 1."),
  ],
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
    clue("maze-map", "Aku mulai di pojok kiri atas. Tujuannya bendera di kanan bawah. Kita harus menghindari batu."),
    action("ArrowRight", "Jalan di sebelah kanan terbuka. Ketuk panah kanan."),
    clue("maze-map", "Sekarang ada batu di kanan. Lihat jalan yang terbuka di bawahku."),
    action("ArrowDown", "Ketuk panah bawah untuk belok."),
    action("ArrowDown", "Jalan di bawah masih terbuka. Ketuk panah bawah sekali lagi."),
    action("ArrowRight", "Sekarang belok kanan menuju bendera."),
    action("ArrowRight", "Maju satu petak lagi ke kanan."),
    action("ArrowDown", "Benderanya tepat di bawahku. Ketuk panah bawah!"),
  ],
  sorting: [
    clue("sorting-card", "Lihat bentuk kartunya. Ini lingkaran. Kita akan mencari semua kartu berbentuk lingkaran."),
    action("yes", "Bentuknya lingkaran, jadi ketuk Ya."),
    clue("sorting-card", "Kartu berikutnya bersudut tiga. Bentuknya segitiga."),
    action("no", "Segitiga tidak cocok dengan aturan kita. Ketuk Tidak."),
    action("yes", "Yang ini hijau, tapi bentuknya tetap lingkaran. Ketuk Ya."),
    action("no", "Kartu terakhir berbentuk persegi. Ketuk Tidak untuk selesai."),
  ],
  story: [
    clue("story-slots", "Susun ceritaku dari awal. Setiap kartu akan mengisi satu tempat sesuai urutan kejadian."),
    action("story-0", "Apa yang kulakukan pertama? Ketuk Tanam benih di tanah."),
    action("story-1", "Setelah ditanam, benih perlu air. Ketuk Siram benih dengan air."),
    action("story-2", "Benih yang sudah disiram mulai tumbuh. Ketuk Tunas mulai tumbuh."),
  ],
  detective: [
    clue("detective-clues", "Baca petunjuk ini. Kucing mendapat bola. Jadi apel untuk Kelinci."),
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
  rainbow: [
    clue("rainbow-map", "Petak A sudah biru. Garis tebal menunjukkan sisi yang bersentuhan dengan B. Kedua petak harus beda warna."),
    action("color-red", "A sudah biru, jadi ketuk Merah untuk petak B."),
  ],
  stars: [
    clue("stars-rule", "Baca aturannya. Siapa yang mengambil bintang terakhir akan menang."),
    action("take-2", "Tersisa dua bintang. Ketuk Ambil 2 agar kamu mendapat bintang terakhir."),
  ],
};
