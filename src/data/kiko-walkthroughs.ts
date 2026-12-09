import type { GameModuleId } from "@/lib/game-types";

interface WalkthroughStep {
  target: string;
  message: string;
}

export const KIKO_WALKTHROUGHS: Record<GameModuleId, readonly WalkthroughStep[]> = {
  target: [
    { target: "card-1", message: "Ayo buat angka 10 dari dua kartu. Ketuk kartu 4 dulu." },
    { target: "card-2", message: "Kita sudah punya 4. Ketuk kartu 6 supaya jumlahnya jadi 10." },
  ],
  balance: [
    { target: "weight-7", message: "Kiri berjumlah 10, kanan baru 3. Ketuk balok 7 agar kedua sisi sama berat." },
  ],
  pattern: [
    { target: "piece-🔵", message: "Lihat polanya. Segitiga, lingkaran, segitiga. Ketuk lingkaran biru untuk menyambung jembatan." },
  ],
  maze: [
    { target: "ArrowRight", message: "Bantu aku sampai ke bendera! Ketuk panah kanan untuk mulai." },
    { target: "ArrowDown", message: "Ada batu di kanan. Belok ke bawah." },
    { target: "ArrowDown", message: "Jalan di bawah masih terbuka. Ketuk panah bawah sekali lagi." },
    { target: "ArrowRight", message: "Sekarang belok kanan menuju bendera." },
    { target: "ArrowRight", message: "Maju satu petak lagi ke kanan." },
    { target: "ArrowDown", message: "Benderanya tepat di bawahku. Ketuk panah bawah!" },
  ],
  sorting: [
    { target: "yes", message: "Kita pilah kartu berdasarkan bentuknya. Kartu ini lingkaran, jadi ketuk Ya." },
    { target: "no", message: "Ini segitiga. Karena bentuknya berbeda, ketuk Tidak." },
    { target: "yes", message: "Yang ini hijau, tapi bentuknya tetap lingkaran. Ketuk Ya." },
    { target: "no", message: "Kartu terakhir berbentuk persegi. Ketuk Tidak untuk selesai." },
  ],
  story: [
    { target: "story-0", message: "Susun ceritaku dari awal. Ketuk kartu Tanam benih di tanah." },
    { target: "story-1", message: "Saat benih sudah ditanam, waktunya menyiram. Ketuk kartu Siram benih dengan air." },
    { target: "story-2", message: "Setelah disiram, benih mulai tumbuh. Ketuk kartu Tunas mulai tumbuh." },
  ],
  detective: [
    { target: "gift-ball", message: "Petunjuknya bilang Kucing mendapat bola. Ketuk hadiah Bola dulu." },
    { target: "animal-cat", message: "Bolanya sudah dipilih. Ketuk Kucing untuk memberikannya." },
    { target: "gift-apple", message: "Sekarang tinggal Apel. Ketuk hadiahnya." },
    { target: "animal-rabbit", message: "Ketuk Kelinci untuk memberikan Apel." },
    { target: "check-gifts", message: "Kedua teman sudah dapat hadiah. Ketuk Periksa Hadiah." },
  ],
  shapes: [
    { target: "rotate", message: "Keping siku sudah dipilih. Ketuk Putar satu kali agar bentuknya pas." },
    { target: "cell-0,0", message: "Pasangkan titik pada keping ke pojok kiri atas cetakan. Ketuk petak yang disorot." },
  ],
  machine: [
    { target: "reaction-lampu", message: "Aturan mesin bilang daun menyalakan lampu. Kartunya daun, jadi ketuk Lampu menyala." },
  ],
  trains: [
    { target: "car-cat", message: "Di contoh, Kelinci ada di depan. Ketuk gerbong Kucing untuk mulai menukar." },
    { target: "car-rabbit", message: "Ketuk gerbong Kelinci di sebelahnya. Kedua gerbong akan bertukar tempat." },
  ],
  rainbow: [
    { target: "color-red", message: "A sudah biru. Karena B berbagi sisi dengan A, ketuk Merah untuk petak B." },
  ],
  stars: [
    { target: "take-2", message: "Yang mengambil bintang terakhir menang. Ketuk Ambil 2 supaya kedua bintang jadi milikmu." },
  ],
};
