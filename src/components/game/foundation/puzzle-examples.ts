import type { BalancePuzzle, BridgePuzzle, MazePuzzle, PuzzleExample, ShapeSpec, SortingPuzzle, StoryPuzzle, TargetPuzzle } from "./puzzle-types";

const redTriangle = { shape: "segitiga", color: "merah" } as const;
const blueCircle = { shape: "lingkaran", color: "biru" } as const;
const greenSquare = { shape: "persegi", color: "hijau" } as const;
const blueSquare = { shape: "persegi", color: "biru" } as const;
const redCircle = { shape: "lingkaran", color: "merah" } as const;
const greenTriangle = { shape: "segitiga", color: "hijau" } as const;
const smallCircle = { ...blueCircle, size: "kecil" } as const;
const bigCircle = { ...blueCircle, size: "besar" } as const;
const mediumSquare = { ...greenSquare, size: "sedang" } as const;
const shapes: readonly ShapeSpec[] = [redTriangle, blueCircle, greenSquare, redCircle];

const balance: readonly PuzzleExample<BalancePuzzle>[] = [
  { title: "Satu celah di kanan", prompt: "Pilih balok agar kedua sisi sama berat.", puzzle: { left: [6, 4], right: [3, null], choices: [5, 7, 8] } },
  { title: "Celah di kiri", prompt: "Perhatikan sisi yang punya slot kosong.", puzzle: { left: [4, null], right: [6, 5], choices: [4, 7, 9] } },
  { title: "Dua celah", prompt: "Isi celah di kedua sisi. Ketuk celah untuk memilihnya.", puzzle: { left: [8, null], right: [3, null], choices: [2, 5, 7, 8] } },
  { title: "Pindahkan balok", prompt: "Pilih satu balok di sisi kiri lalu pindahkan ke kanan.", puzzle: { left: [8, 4], right: [4], choices: [], action: "Pindahkan" } },
  { title: "Ganti balok", prompt: "Ketuk balok yang ingin diganti, lalu pilih penggantinya.", puzzle: { left: [7, 4], right: [3, 5], choices: [6, 7, 8], action: "Ganti balok" } },
  { title: "Berat benda misterius", prompt: "Pilih dugaan berat kotak misterius.", puzzle: { left: [3, "Kotak"], right: [8], choices: [4, 5, 6], action: "Tebak berat" } },
  { title: "Dua timbangan", prompt: "Gunakan timbangan petunjuk untuk mencari balok yang hilang.", puzzle: { left: ["Kotak", 2], right: [null], choices: [6, 8, 11], clue: { left: ["Kotak", 3], right: [9] }, action: "Tebak berat" } },
  { title: "Pindah atau ganti", prompt: "Pilih balok. Pindahkan ke sisi lain atau ganti dengan balok baru.", puzzle: { left: [4, 6], right: [2], choices: [4, 10], action: "Pindah atau ganti" } },
];

const target: readonly PuzzleExample<TargetPuzzle>[] = [
  { title: "Capai target", prompt: "Gabungkan kartu sampai jumlahnya pas.", puzzle: { targets: [10], choices: [2, 4, 6, 7] } },
  { title: "Jumlah kartu tertentu", prompt: "Capai 15 dengan tepat tiga kartu.", puzzle: { targets: [15], choices: [3, 4, 6, 8], slots: 3 } },
  { title: "Kartu wajib", prompt: "Mulai dari angka tetap, lalu tambahkan kartu pilihanmu.", puzzle: { targets: [14], fixed: [6], choices: [2, 4, 8] } },
  { title: "Tambah atau kurang", prompt: "Pilih tanda operasi sebelum memasukkan kartu.", puzzle: { targets: [8], fixed: [12], choices: [2, 4, 6], operators: true, slots: 1 } },
  { title: "Kartu kosong", prompt: "Isi selisih dengan satu kartu pilihan.", puzzle: { targets: [15], fixed: [9], choices: [5, 6, 7], slots: 1 } },
  { title: "Dua target berurutan", prompt: "Kartu yang sudah dipakai tidak bisa dipakai lagi.", puzzle: { targets: [9, 10], choices: [4, 5, 2, 8] } },
  { title: "Dua kombinasi", prompt: "Cari dua gabungan angka yang berbeda untuk target yang sama.", puzzle: { targets: [10], choices: [2, 3, 7, 8], requireSecondSolution: true } },
  { title: "Pilih strategimu", prompt: "Capai target dengan cara sendiri. Coba gunakan kartu sesedikit mungkin.", puzzle: { targets: [12], choices: [3, 4, 5, 7, 8, 12] } },
];

const pattern: readonly PuzzleExample<BridgePuzzle>[] = [
  { title: "Bentuk berulang", prompt: "Isi satu celah pada deretan keping.", puzzle: { lanes: [[redTriangle, blueCircle, redTriangle, null]], choices: shapes } },
  { title: "Celah di dua posisi", prompt: "Pilih celah di awal atau akhir, lalu pilih kepingnya.", puzzle: { lanes: [[null, greenSquare, blueCircle, greenSquare, null]], choices: shapes } },
  { title: "Lompatan angka", prompt: "Cari selisih dari angka ke angka.", puzzle: { lanes: [[2, 4, 6, null, 10]], choices: [7, 8, 9], clue: "Melompat +2" } },
  { title: "Aturan bergantian", prompt: "Ikuti dua lompatan bergantian.", puzzle: { lanes: [[1, 3, 4, 6, null]], choices: [7, 8, 9], clue: "+2 lalu +1" } },
  { title: "Pola cermin", prompt: "Isi keping yang mencerminkan sisi satunya.", puzzle: { lanes: [[redTriangle, blueCircle, greenSquare, null, redTriangle]], choices: shapes, clue: "Cerminkan dari keping tengah." } },
  { title: "Bentuk dan warna", prompt: "Baca perubahan kedua ciri sekaligus.", puzzle: { lanes: [[redTriangle, redCircle, { ...redTriangle, color: "biru" }, null]], choices: [blueCircle, greenSquare, redCircle] } },
  { title: "Perbaiki keping", prompt: "Ketuk keping yang ditandai, lalu pasang pengganti.", puzzle: { lanes: [[2, 4, 7, 8, 10]], choices: [3, 6, 9], replaceAt: 2 } },
  { title: "Dua jalur", prompt: "Pilih celah di salah satu cabang jembatan.", puzzle: { lanes: [[3, 6, null, 12], [2, 6, null, 14]], laneLabels: ["Jalur +3", "Jalur +4"], choices: [8, 9, 10] } },
];

const maze: readonly PuzzleExample<MazePuzzle>[] = [
  { title: "Rute dan batu", prompt: "Gerakkan Kiko sampai ke bendera.", puzzle: { rows: ["S.X.", "X.X.", "...G"] } },
  { title: "Kunci gerbang", prompt: "Ambil kunci sebelum mencapai bendera.", puzzle: { rows: ["S..G", ".XX.", ".K.."] } },
  { title: "Sakelar", prompt: "Injak sakelar untuk membuka gerbang.", puzzle: { rows: ["S.DG", ".XXX", "T..."] } },
  { title: "Jalur satu arah", prompt: "Ikuti arah petak panah sebelum menuju bendera.", puzzle: { rows: ["S>.X", "XXvG", "...."] } },
  { title: "Jembatan sekali pakai", prompt: "Jembatan putus setelah Kiko meninggalkannya.", puzzle: { rows: ["S.B.", "XX..", "..XG"] } },
  { title: "Petak licin", prompt: "Pilih arah masuk. Kiko meluncur melewati petak es.", puzzle: { rows: ["SIIG", "X.X.", "...."] } },
  { title: "Pos berurutan", prompt: "Kunjungi pos 1 lalu pos 2 sebelum sampai ke bendera.", puzzle: { rows: ["S.2G", ".XX.", ".1.."] } },
  { title: "Rute gabungan", prompt: "Aktifkan sakelar, ambil kunci, lalu capai bendera.", puzzle: { rows: ["S.D.G", ".XXXX", "T.BK."] } },
];

const sorting: readonly PuzzleExample<SortingPuzzle>[] = [
  { title: "Pilah satu ciri", prompt: "Pindahkan satu kartu ke keranjang pilihanmu.", puzzle: { cards: shapes, bins: ["Lingkaran", "Lainnya"], rule: "Cari yang berbentuk lingkaran." } },
  { title: "Tiga keranjang ukuran", prompt: "Bandingkan ukuran lambang pada kartu.", puzzle: { cards: [bigCircle, smallCircle, mediumSquare], bins: ["Kecil", "Sedang", "Besar"], rule: "Pilah berdasarkan ukuran." } },
  { title: "Dua syarat", prompt: "Gunakan bentuk dan warna secara bersamaan.", puzzle: { cards: [blueSquare, blueCircle, greenSquare], bins: ["Persegi biru", "Lainnya"], rule: "Bentuknya persegi dan warnanya biru." } },
  { title: "Salah satu syarat", prompt: "Kartu boleh memenuhi salah satu atau keduanya.", puzzle: { cards: shapes, bins: ["Cocok", "Lainnya"], rule: "Bulat atau merah." } },
  { title: "Ada pengecualian", prompt: "Baca pengecualian sebelum memilih keranjang.", puzzle: { cards: [smallCircle, bigCircle, mediumSquare], bins: ["Cocok", "Lainnya"], rule: "Semua lingkaran, kecuali yang kecil." } },
  { title: "Pilah dua kali", prompt: "Selesaikan tahap pertama untuk melihat aturan tahap kedua.", puzzle: { cards: [smallCircle, bigCircle, mediumSquare], bins: ["Cocok", "Lainnya"], rule: "Cari lingkaran.", rounds: ["Tahap 1 · Cari lingkaran.", "Tahap 2 · Cari ukuran besar."] } },
  { title: "Perbaiki kartu salah tempat", prompt: "Periksa kartu yang ditampilkan, lalu pilih keranjang yang semestinya.", puzzle: { cards: [greenTriangle, blueCircle], bins: ["Segitiga", "Lainnya"], rule: "Periksa keranjang segitiga.", accepted: [redTriangle], rejected: [blueCircle] } },
  { title: "Simpulkan aturannya", prompt: "Bandingkan contoh yang cocok dan yang tidak cocok.", puzzle: { cards: [redCircle, greenTriangle, blueSquare], bins: ["Cocok", "Lainnya"], rule: "Aturan tersembunyi.", accepted: [redTriangle, greenTriangle], rejected: [redCircle, blueSquare] } },
];

const story: readonly PuzzleExample<StoryPuzzle>[] = [
  { title: "Susun kejadian", prompt: "Pilih apa yang terjadi dulu, lalu lanjutkan ceritanya.", puzzle: { lanes: [{ slots: [null, null, null] }], cards: ["Tunas tumbuh", "Tanam benih", "Siram tanah"] } },
  { title: "Kejadian yang hilang", prompt: "Isi langkah di antara dua kejadian.", puzzle: { lanes: [{ slots: ["Ambil gelas kosong", null, "Minum air"] }], cards: ["Simpan buku", "Tuang air"] } },
  { title: "Sebab dan akibat", prompt: "Pilih kejadian yang menjelaskan hasilnya.", puzzle: { lanes: [{ title: "Sebab → Akibat", slots: [null, "Tanah menjadi basah"] }], cards: ["Hujan turun", "Buku dibuka"] } },
  { title: "Abaikan satu kartu", prompt: "Tentukan kejadian yang tidak termasuk dalam cerita.", puzzle: { lanes: [{ slots: [null, null] }], cards: ["Lipat baju", "Tanam benih", "Siram benih"], action: "Abaikan" } },
  { title: "Sebelum dan sesudah", prompt: "Susun kartu dengan mengikuti petunjuk.", puzzle: { lanes: [{ slots: [null, null, null] }], cards: ["Cuci gelas", "Minum air", "Tuang air"], clue: "Air dituang sebelum diminum. Gelas dicuci setelah minum." } },
  { title: "Beberapa urutan yang sah", prompt: "Pilih urutan yang memenuhi aturan.", puzzle: { lanes: [{ slots: [null, null, "Tutup tas"] }], cards: ["Masukkan pensil", "Masukkan buku"], clue: "Buku dan pensil masuk sebelum tas ditutup." } },
  { title: "Dua cerita bertemu", prompt: "Pilih slot pada cerita Kiko atau Lala sebelum memasang kartu.", puzzle: { lanes: [{ title: "Kiko", slots: ["Kiko siap berangkat", null] }, { title: "Lala", slots: ["Lala membawa bekal", null] }, { title: "Akhir", slots: ["Mereka bertemu di taman."] }], cards: ["Lala naik sepeda", "Kiko berjalan ke taman"] } },
  { title: "Menuju hasil akhir", prompt: "Lihat hasil akhirnya, lalu susun kejadian sebelumnya.", puzzle: { lanes: [{ slots: [null, null, "Roti siap disajikan"] }], cards: ["Masukkan adonan ke oven", "Aduk adonan"] } },
];

export const PUZZLE_EXAMPLES = { balance, target, pattern, maze, sorting, story };
