import type { BalanceLevelConfig } from "@/lib/game-types";

export const BALANCE_LEVELS: BalanceLevelConfig[] = [
  // ===========================================================================
  // BAB 1 (1-25): Isi satu celah di kanan
  // ===========================================================================

  // 1-5: Kenalkan mekanik bab lewat soal pendek & petunjuk visual
  {
    id: 1,
    free: true,
    left: [6, 4],
    rightFixed: [3],
    choices: [5, 7, 8],
    hint: "Kiri bernilai 10, kanan sudah ada 3. Pilih balok pelengkapnya!",
  },
  {
    id: 2,
    free: true,
    title: "Samakan ke 15",
    left: [8, 7],
    rightFixed: [6],
    choices: [8, 9, 10],
    hint: "Sisi kiri berjumlah 15. Berapa yang perlu ditambah ke 6?",
  },
  {
    id: 3,
    free: true,
    title: "Hitung Sendiri",
    left: [9, 8],
    rightFixed: [5],
    choices: [10, 12, 13],
    hint: "Jumlahkan dua balok di kiri, lalu pilih balok agar sisi kanan sama.",
    showSums: false,
  },
  {
    id: 4,
    free: false,
    title: "Pasangan 12",
    left: [7, 5],
    rightFixed: [4],
    choices: [6, 8, 9],
    hint: "Sisi kiri berjumlah 12. Kanan baru 4, butuh berapa lagi?",
  },
  {
    id: 5,
    free: false,
    title: "Timbangan 14",
    left: [8, 6],
    rightFixed: [5],
    choices: [7, 9, 11],
    hint: "Jumlah di kiri adalah 14. Tambahkan balok ke 5 agar seimbang!",
  },

  // 6-10: Variasi jumlah balok di kiri dan kanan
  {
    id: 6,
    free: false,
    title: "Dua Balok Kanan",
    left: [11, 7],
    rightFixed: [5, 4],
    choices: [7, 9, 10],
    hint: "Kiri bernilai 18, kanan sudah ada 5 + 4 = 9. Cari pelengkapnya!",
  },
  {
    id: 7,
    free: false,
    title: "Tiga Balok Pertama",
    left: [5, 6, 4],
    rightFixed: [7],
    choices: [6, 8, 9],
    hint: "Ada tiga balok di kiri: 5 + 6 + 4 = 15. Kanan masih 7!",
  },
  {
    id: 8,
    free: false,
    title: "Jembatan 19",
    left: [10, 9],
    rightFixed: [6, 3],
    choices: [8, 10, 12],
    hint: "Sisi kiri totalnya 19, sedangkan kanan 6 + 3 = 9.",
  },
  {
    id: 9,
    free: false,
    title: "Tiga Sahabat",
    left: [7, 8, 5],
    rightFixed: [9],
    choices: [9, 11, 13],
    hint: "Kiri berjumlah 20. Berapa ditambah 9 supaya hasilnya 20?",
  },
  {
    id: 10,
    free: false,
    title: "Tebak Tanpa Jumlah",
    left: [12, 9],
    rightFixed: [6, 5],
    choices: [8, 10, 11, 12],
    hint: "Hitung dulu 12 + 9, lalu kurangi dengan 6 + 5!",
    showSums: false,
  },

  // 11-15: Jumlah lebih besar & gabungan aturan tanpa penunjuk jumlah
  {
    id: 11,
    free: false,
    title: "Pulau 24",
    left: [14, 10],
    rightFixed: [7, 6],
    choices: [9, 11, 12, 14],
    hint: "Kiri 24 dan kanan 13. Hitung 24 dikurangi 13!",
  },
  {
    id: 12,
    free: false,
    title: "Hitung Cepat 25",
    left: [15, 10],
    rightFixed: [8, 4],
    choices: [11, 13, 14, 16],
    hint: "Jumlahkan balok kiri dan kanan, lalu cari selisihnya.",
    showSums: false,
  },
  {
    id: 13,
    free: false,
    title: "Lomba Seimbang",
    left: [9, 8, 6],
    rightFixed: [7, 5],
    choices: [9, 11, 12, 14],
    hint: "Kiri total 23, kanan baru 7 + 5 = 12. Pilih pelengkapnya!",
  },
  {
    id: 14,
    free: false,
    title: "Rahasia 26",
    left: [11, 9, 6],
    rightFixed: [8, 7],
    choices: [9, 10, 11, 13],
    hint: "Hitung total di kiri (26) dan di kanan (15), lalu samakan!",
    showSums: false,
  },
  {
    id: 15,
    free: false,
    title: "Uji Fokus 28",
    left: [12, 9, 7],
    rightFixed: [10, 6],
    choices: [10, 12, 13, 15],
    hint: "Jumlahkan ketiga balok di kiri, lalu kurangi jumlah di kanan.",
    showSums: false,
  },

  // 16-20: 3 balok vs 2 balok dengan pilihan lebih rapat
  {
    id: 16,
    free: false,
    title: "Tiga Lawan Dua",
    left: [11, 12, 7],
    rightFixed: [9, 8],
    choices: [11, 12, 13, 15],
    hint: "Kiri berjumlah 30 dan kanan 17. Pilih balok yang tepat!",
  },
  {
    id: 17,
    free: false,
    title: "Petualangan 32",
    left: [14, 10, 8],
    rightFixed: [11, 6],
    choices: [13, 14, 15, 17],
    hint: "Total kiri 32, kanan 17. Berapa lagi agar jadi 32?",
    showSums: false,
  },
  {
    id: 18,
    free: false,
    title: "Menara 34",
    left: [15, 11, 8],
    rightFixed: [12, 7],
    choices: [14, 15, 16, 18],
    hint: "Jumlah di kiri 34, sedangkan kanan 19. Ayo cari selisihnya!",
  },
  {
    id: 19,
    free: false,
    title: "Angka Kembar",
    left: [12, 12, 11],
    rightFixed: [10, 9],
    choices: [14, 15, 16, 17],
    hint: "12 + 12 + 11 = 35. Kanan baru 19, kurang berapa?",
    showSums: false,
  },
  {
    id: 20,
    free: false,
    title: "Teka-Teki 38",
    left: [16, 12, 10],
    rightFixed: [13, 9],
    choices: [15, 16, 17, 18],
    hint: "Jumlahkan balok kiri dulu, lalu kurangi dengan jumlah balok kanan.",
    showSums: false,
  },

  // 21-25: Ronde ringan lalu tantangan akhir Bab 1
  {
    id: 21,
    free: false,
    title: "Puluhan Rapi 30",
    left: [15, 15],
    rightFixed: [10, 8],
    choices: [10, 12, 14],
    hint: "Kiri 30 dan kanan 18. Angka puluhan membuatnya lebih mudah!",
  },
  {
    id: 22,
    free: false,
    title: "Keseimbangan 35",
    left: [20, 15],
    rightFixed: [12, 8],
    choices: [13, 15, 17],
    hint: "Total kiri 35, kanan sudah ada 20. Berapa tambahannya?",
  },
  {
    id: 23,
    free: false,
    title: "Jembatan 40",
    left: [17, 13, 10],
    rightFixed: [15, 10],
    choices: [13, 15, 16, 18],
    hint: "Sisi kiri tepat 40, sisi kanan sudah ada 25.",
  },
  {
    id: 24,
    free: false,
    title: "Pemanasan Akhir Bab",
    left: [18, 14, 10],
    rightFixed: [14, 11],
    choices: [15, 16, 17, 19],
    hint: "Hitung total kiri (42) dan kanan (25) sebelum memilih.",
    showSums: false,
  },
  {
    id: 25,
    free: false,
    title: "Tantangan Akhir Bab 1",
    left: [19, 15, 11],
    rightFixed: [16, 12],
    choices: [15, 16, 17, 19],
    hint: "Tantangan Bab 1! Kiri 45, kanan 28. Seimbangkan tanpa penunjuk jumlah!",
    showSums: false,
  },

  // ===========================================================================
  // BAB 2 (26-50): Isi celah di kiri atau kanan
  // ===========================================================================

  // 26-30: Kenalkan celah di sisi kiri
  {
    id: 26,
    free: false,
    title: "Celah Pindah ke Kiri",
    slotSide: "left",
    left: [4],
    rightFixed: [6, 5],
    choices: [5, 7, 9],
    hint: "Sekarang celah kosong ada di kiri! Kanan berjumlah 11, kiri baru 4.",
  },
  {
    id: 27,
    free: false,
    title: "Lengkapi Sisi Kiri",
    slotSide: "left",
    left: [6],
    rightFixed: [9, 6],
    choices: [8, 9, 11],
    hint: "Sisi kanan berjumlah 15. Tambahkan balok ke 6 di kiri!",
  },
  {
    id: 28,
    free: false,
    title: "Dua Balok di Kiri",
    slotSide: "left",
    left: [5, 4],
    rightFixed: [11, 7],
    choices: [7, 9, 10],
    hint: "Kiri sudah punya 5 + 4 = 9, sedangkan kanan 18.",
  },
  {
    id: 29,
    free: false,
    title: "Baca Kanan Dulu",
    slotSide: "left",
    left: [8],
    rightFixed: [12, 8],
    choices: [10, 12, 14],
    hint: "Hitung total di kanan (12 + 8), lalu cari pasangan untuk 8 di kiri.",
    showSums: false,
  },
  {
    id: 30,
    free: false,
    title: "Tiga Balok Kanan",
    slotSide: "left",
    left: [7, 5],
    rightFixed: [9, 8, 6],
    choices: [9, 11, 12, 13],
    hint: "Kanan punya tiga balok (23). Kiri baru 12, butuh berapa lagi?",
    showSums: false,
  },

  // 31-35: Bergantian kiri dan kanan agar pemain teliti membaca kedua sisi
  {
    id: 31,
    free: false,
    title: "Giliran Kanan Lagi",
    slotSide: "right",
    left: [13, 11],
    rightFixed: [9, 5],
    choices: [8, 10, 12, 13],
    hint: "Perhatikan posisi tanda tanya! Sekarang ada di kanan.",
  },
  {
    id: 32,
    free: false,
    title: "Pindah ke Kiri",
    slotSide: "left",
    left: [8, 7],
    rightFixed: [14, 12],
    choices: [9, 11, 12, 13],
    hint: "Celah kembali ke kiri. Kanan bernilai 26, kiri baru 15.",
  },
  {
    id: 33,
    free: false,
    title: "Cek Sisi Kosong",
    slotSide: "right",
    left: [11, 9, 8],
    rightFixed: [10, 6],
    choices: [10, 12, 13, 14],
    hint: "Tiga balok di kiri berjumlah 28. Kanan baru 16!",
  },
  {
    id: 34,
    free: false,
    title: "Tiga Lawan Dua Terbalik",
    slotSide: "left",
    left: [9, 7],
    rightFixed: [12, 10, 8],
    choices: [12, 14, 15, 16],
    hint: "Sisi kanan ada 30, sisi kiri baru 16. Isi celah di kiri!",
  },
  {
    id: 35,
    free: false,
    title: "Fokus Dua Arah",
    slotSide: "left",
    left: [11, 8],
    rightFixed: [14, 11, 7],
    choices: [11, 13, 14, 15],
    hint: "Jumlahkan kanan (32), lalu kurangi kiri (19).",
    showSums: false,
  },

  // 36-40: Tanpa penunjuk jumlah & banyak balok di kedua sisi
  {
    id: 36,
    free: false,
    title: "Misteri Sisi Kiri",
    slotSide: "left",
    left: [12, 9],
    rightFixed: [15, 11, 9],
    choices: [12, 14, 15, 16],
    hint: "Jumlahkan sisi kanan dulu, lalu kurangi dengan jumlah sisi kiri.",
    showSums: false,
  },
  {
    id: 37,
    free: false,
    title: "Misteri Sisi Kanan",
    slotSide: "right",
    left: [16, 13, 9],
    rightFixed: [12, 10],
    choices: [14, 15, 16, 18],
    hint: "Kali ini celah ada di kanan! Hitung 38 dikurangi 22.",
    showSums: false,
  },
  {
    id: 38,
    free: false,
    title: "Timbangan 40",
    slotSide: "left",
    left: [13, 11],
    rightFixed: [16, 14, 10],
    choices: [14, 16, 17, 18],
    hint: "Sisi kanan totalnya 40, sisi kiri sudah ada 24.",
    showSums: false,
  },
  {
    id: 39,
    free: false,
    title: "Keseimbangan 44",
    slotSide: "right",
    left: [18, 14, 12],
    rightFixed: [15, 11],
    choices: [16, 17, 18, 20],
    hint: "Kiri berjumlah 44 dan kanan 26. Cari selisihnya!",
    showSums: false,
  },
  {
    id: 40,
    free: false,
    title: "Arena 46",
    slotSide: "left",
    left: [14, 13],
    rightFixed: [19, 15, 12],
    choices: [17, 18, 19, 21],
    hint: "Kanan total 46, kiri 27. Pilih angka yang menyeimbangkan!",
    showSums: false,
  },

  // 41-45: Pilihan pengecoh lebih dekat (selisih 1-2)
  {
    id: 41,
    free: false,
    title: "Jebakan Satu Angka",
    slotSide: "left",
    left: [16, 12],
    rightFixed: [20, 15, 13],
    choices: [18, 19, 20, 21],
    hint: "Hitung cermat! Kanan 48 dan kiri 28, jangan sampai meleset satu angka.",
    showSums: false,
  },
  {
    id: 42,
    free: false,
    title: "Benteng 50",
    slotSide: "right",
    left: [21, 16, 13],
    rightFixed: [17, 14],
    choices: [17, 18, 19, 20],
    hint: "Total kiri tepat 50! Kanan sudah ada 31.",
    showSums: false,
  },
  {
    id: 43,
    free: false,
    title: "Roket 52",
    slotSide: "left",
    left: [17, 14],
    rightFixed: [22, 16, 14],
    choices: [19, 20, 21, 22],
    hint: "Cek satuan dulu: kanan berakhir 2, kiri berakhir 1. Selisihnya berakhir 1!",
    showSums: false,
  },
  {
    id: 44,
    free: false,
    title: "Kastil 54",
    slotSide: "right",
    left: [22, 18, 14],
    rightFixed: [19, 14],
    choices: [19, 20, 21, 22],
    hint: "Kiri 54 dan kanan 33. Pilih jawaban yang paling tepat!",
    showSums: false,
  },
  {
    id: 45,
    free: false,
    title: "Samudra 56",
    slotSide: "left",
    left: [18, 16],
    rightFixed: [23, 18, 15],
    choices: [20, 21, 22, 24],
    hint: "Total kanan 56, total kiri 34. Berapa pelengkap di kiri?",
    showSums: false,
  },

  // 46-50: Ronde ringan lalu tantangan akhir Bab 2
  {
    id: 46,
    free: false,
    title: "Kelipatan Sepuluh",
    slotSide: "left",
    left: [15, 10],
    rightFixed: [20, 15, 10],
    choices: [15, 20, 25],
    hint: "Kanan berjumlah 45 dan kiri 25. Mudah dihitung dengan puluhan!",
  },
  {
    id: 47,
    free: false,
    title: "Puluhan Kembar",
    slotSide: "right",
    left: [20, 20, 10],
    rightFixed: [15, 15],
    choices: [15, 20, 25],
    hint: "Kiri total 50, kanan 30. Pilih angka bulat yang tepat!",
  },
  {
    id: 48,
    free: false,
    title: "Orbit 58",
    slotSide: "left",
    left: [19, 17],
    rightFixed: [24, 19, 15],
    choices: [20, 21, 22, 24],
    hint: "Hampir selesai! Kanan 58, kiri baru 36.",
    showSums: false,
  },
  {
    id: 49,
    free: false,
    title: "Gerbang Juara 60",
    slotSide: "right",
    left: [25, 20, 15],
    rightFixed: [21, 16],
    choices: [21, 22, 23, 25],
    hint: "Kiri tepat 60, kanan 37. Satu langkah lagi menuju akhir Bab 2!",
    showSums: false,
  },
  {
    id: 50,
    free: false,
    title: "Master Timbangan Bab 2",
    slotSide: "left",
    left: [21, 18],
    rightFixed: [26, 21, 17],
    choices: [23, 24, 25, 26],
    hint: "Tantangan puncak Bab 2! Kanan berjumlah 64, kiri baru 39. Seimbangkan!",
    showSums: false,
  },
  {
    "id": 51,
    "free": false,
    "title": "Dua Celah Kanan 1",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      4,
      5
    ],
    "rightFixed": [
      2
    ],
    "choices": [
      3,
      4,
      5,
      7
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 9."
  },
  {
    "id": 52,
    "free": false,
    "title": "Dua Celah Kanan 2",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      5,
      7
    ],
    "rightFixed": [
      1
    ],
    "choices": [
      5,
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 12."
  },
  {
    "id": 53,
    "free": false,
    "title": "Dua Celah Kanan 3",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      6,
      9
    ],
    "rightFixed": [
      2
    ],
    "choices": [
      6,
      7,
      8,
      10
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 15."
  },
  {
    "id": 54,
    "free": false,
    "title": "Dua Celah Kanan 4",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      7,
      11
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      7,
      8,
      9,
      11
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 18."
  },
  {
    "id": 55,
    "free": false,
    "title": "Dua Celah Kanan 5",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      8,
      7
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      5,
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 15."
  },
  {
    "id": 56,
    "free": false,
    "title": "Dua Celah Kiri 6",
    "slotCount": 2,
    "slotSide": "left",
    "mode": "fill",
    "left": [
      4
    ],
    "rightFixed": [
      13,
      11
    ],
    "choices": [
      10,
      11,
      13
    ],
    "hint": "Isi dua celah di kiri agar totalnya sama dengan 24."
  },
  {
    "id": 57,
    "free": false,
    "title": "Seimbang Kiri & Kanan 7",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      7
    ],
    "rightFixed": [
      6
    ],
    "choices": [
      7,
      8,
      9,
      11
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!"
  },
  {
    "id": 58,
    "free": false,
    "title": "Dua Celah Kiri 8",
    "slotCount": 2,
    "slotSide": "left",
    "mode": "fill",
    "left": [
      6
    ],
    "rightFixed": [
      9,
      9
    ],
    "choices": [
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kiri agar totalnya sama dengan 18."
  },
  {
    "id": 59,
    "free": false,
    "title": "Seimbang Kiri & Kanan 9",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      9
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      5,
      7,
      10,
      13
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!"
  },
  {
    "id": 60,
    "free": false,
    "title": "Dua Celah Kiri 10",
    "slotCount": 2,
    "slotSide": "left",
    "mode": "fill",
    "left": [
      4
    ],
    "rightFixed": [
      11,
      7
    ],
    "choices": [
      7,
      8,
      10
    ],
    "hint": "Isi dua celah di kiri agar totalnya sama dengan 18."
  },
  {
    "id": 61,
    "free": false,
    "title": "Dua Celah Kanan 11",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      10,
      13
    ],
    "rightFixed": [
      16
    ],
    "choices": [
      3,
      4,
      5,
      7
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 23.",
    "showSums": false
  },
  {
    "id": 62,
    "free": false,
    "title": "Seimbang Kiri & Kanan 12",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      7
    ],
    "rightFixed": [
      7
    ],
    "choices": [
      8,
      10,
      11
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!",
    "showSums": false
  },
  {
    "id": 63,
    "free": false,
    "title": "Dua Celah Kanan 13",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      6,
      11
    ],
    "rightFixed": [
      6
    ],
    "choices": [
      5,
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 17.",
    "showSums": false
  },
  {
    "id": 64,
    "free": false,
    "title": "Dua Celah Kiri 14",
    "slotCount": 2,
    "slotSide": "left",
    "mode": "fill",
    "left": [
      4
    ],
    "rightFixed": [
      9,
      9
    ],
    "choices": [
      7,
      8,
      10
    ],
    "hint": "Isi dua celah di kiri agar totalnya sama dengan 18.",
    "showSums": false
  },
  {
    "id": 65,
    "free": false,
    "title": "Seimbang Kiri & Kanan 15",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      10
    ],
    "rightFixed": [
      6
    ],
    "choices": [
      7,
      9,
      11,
      14
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!",
    "showSums": false
  },
  {
    "id": 66,
    "free": false,
    "title": "Seimbang Kiri & Kanan 16",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      6
    ],
    "rightFixed": [
      7
    ],
    "choices": [
      7,
      8,
      10
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!"
  },
  {
    "id": 67,
    "free": false,
    "title": "Dua Celah Kanan 17",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      11,
      13
    ],
    "rightFixed": [
      16
    ],
    "choices": [
      4,
      6,
      7
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 24.",
    "showSums": false
  },
  {
    "id": 68,
    "free": false,
    "title": "Seimbang Kiri & Kanan 18",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      8
    ],
    "rightFixed": [
      5
    ],
    "choices": [
      6,
      8,
      9,
      12
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!"
  },
  {
    "id": 69,
    "free": false,
    "title": "Dua Celah Kanan 19",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      7,
      10
    ],
    "rightFixed": [
      5
    ],
    "choices": [
      6,
      8,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 17.",
    "showSums": false
  },
  {
    "id": 70,
    "free": false,
    "title": "Seimbang Kiri & Kanan 20",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      10
    ],
    "rightFixed": [
      7
    ],
    "choices": [
      8,
      10,
      11,
      14
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!"
  },
  {
    "id": 71,
    "free": false,
    "title": "Dua Celah Kanan 21",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      10,
      15
    ],
    "rightFixed": [
      14
    ],
    "choices": [
      5,
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 25."
  },
  {
    "id": 72,
    "free": false,
    "title": "Dua Celah Kanan 22",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      11,
      10
    ],
    "rightFixed": [
      8
    ],
    "choices": [
      6,
      7,
      8,
      10
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 21."
  },
  {
    "id": 73,
    "free": false,
    "title": "Dua Celah Kanan 23",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      12,
      12
    ],
    "rightFixed": [
      15
    ],
    "choices": [
      4,
      5,
      6,
      8
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 24."
  },
  {
    "id": 74,
    "free": false,
    "title": "Dua Celah Kanan 24",
    "slotCount": 2,
    "slotSide": "right",
    "mode": "fill",
    "left": [
      13,
      14
    ],
    "rightFixed": [
      16
    ],
    "choices": [
      5,
      6,
      7,
      9
    ],
    "hint": "Isi dua celah di kanan agar totalnya sama dengan 27."
  },
  {
    "id": 75,
    "free": false,
    "title": "Master Dua Celah Bab 3",
    "slotCount": 2,
    "slotSide": "both",
    "mode": "fill",
    "left": [
      10
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      5,
      7,
      11,
      14
    ],
    "hint": "Pilih 2 angka: satu untuk kiri dan satu untuk kanan agar kedua sisi sama berat!",
    "showSums": false
  },
  {
    "id": 76,
    "free": false,
    "title": "Pindah Balok 1",
    "mode": "move",
    "left": [
      12,
      4
    ],
    "rightFixed": [
      8
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 77,
    "free": false,
    "title": "Pindah Balok 2",
    "mode": "move",
    "left": [
      12,
      5
    ],
    "rightFixed": [
      7
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 78,
    "free": false,
    "title": "Pindah Balok 3",
    "mode": "move",
    "left": [
      14,
      6
    ],
    "rightFixed": [
      8
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 79,
    "free": false,
    "title": "Pindah Balok 4",
    "mode": "move",
    "left": [
      14,
      7
    ],
    "rightFixed": [
      7
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 80,
    "free": false,
    "title": "Pindah Balok 5",
    "mode": "move",
    "left": [
      16,
      8
    ],
    "rightFixed": [
      8
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 81,
    "free": false,
    "title": "Pindah Balok 6",
    "mode": "move",
    "left": [
      7
    ],
    "rightFixed": [
      16,
      9
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 82,
    "free": false,
    "title": "Pindah Balok 7",
    "mode": "move",
    "left": [
      8
    ],
    "rightFixed": [
      18,
      10
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 83,
    "free": false,
    "title": "Pindah Balok 8",
    "mode": "move",
    "left": [
      7
    ],
    "rightFixed": [
      18,
      11
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 84,
    "free": false,
    "title": "Pindah Balok 9",
    "mode": "move",
    "left": [
      16
    ],
    "rightFixed": [
      20,
      4
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 85,
    "free": false,
    "title": "Pindah Balok 10",
    "mode": "move",
    "left": [
      15
    ],
    "rightFixed": [
      20,
      5
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 86,
    "free": false,
    "title": "Pindah Balok 11",
    "mode": "move",
    "left": [
      11,
      11,
      6
    ],
    "rightFixed": [
      16
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 87,
    "free": false,
    "title": "Pindah Balok 12",
    "mode": "move",
    "left": [
      15
    ],
    "rightFixed": [
      11,
      11,
      7
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 88,
    "free": false,
    "title": "Pindah Balok 13",
    "mode": "move",
    "left": [
      12,
      12,
      8
    ],
    "rightFixed": [
      16
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 89,
    "free": false,
    "title": "Pindah Balok 14",
    "mode": "move",
    "left": [
      15
    ],
    "rightFixed": [
      12,
      12,
      9
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 90,
    "free": false,
    "title": "Pindah Balok 15",
    "mode": "move",
    "left": [
      13,
      13,
      10
    ],
    "rightFixed": [
      16
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 91,
    "free": false,
    "title": "Pindah Balok 16",
    "mode": "move",
    "left": [
      7,
      8
    ],
    "rightFixed": [
      13,
      13,
      11
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 92,
    "free": false,
    "title": "Pindah Balok 17",
    "mode": "move",
    "left": [
      14,
      14,
      4
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 93,
    "free": false,
    "title": "Pindah Balok 18",
    "mode": "move",
    "left": [
      11,
      12
    ],
    "rightFixed": [
      14,
      14,
      5
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 94,
    "free": false,
    "title": "Pindah Balok 19",
    "mode": "move",
    "left": [
      15,
      15,
      6
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 95,
    "free": false,
    "title": "Pindah Balok 20",
    "mode": "move",
    "left": [
      11,
      12
    ],
    "rightFixed": [
      15,
      15,
      7
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 96,
    "free": false,
    "title": "Pindah Balok 21",
    "mode": "move",
    "left": [
      16,
      16,
      8
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 97,
    "free": false,
    "title": "Pindah Balok 22",
    "mode": "move",
    "left": [
      11,
      12
    ],
    "rightFixed": [
      16,
      16,
      9
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 98,
    "free": false,
    "title": "Pindah Balok 23",
    "mode": "move",
    "left": [
      17,
      17,
      10
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 99,
    "free": false,
    "title": "Pindah Balok 24",
    "mode": "move",
    "left": [
      11,
      12
    ],
    "rightFixed": [
      17,
      17,
      11
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!"
  },
  {
    "id": 100,
    "free": false,
    "title": "Master Pindah Balok Bab 4",
    "mode": "move",
    "left": [
      18,
      18,
      4
    ],
    "rightFixed": [
      16,
      16
    ],
    "choices": [],
    "hint": "Ketuk satu balok di sisi yang lebih berat untuk dipindahkan agar kedua sisi sama!",
    "showSums": false
  },
  {
    "id": 101,
    "free": false,
    "title": "Ganti Balok 1",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      8,
      7
    ],
    "rightFixed": [
      8,
      4
    ],
    "choices": [
      6,
      7,
      9,
      11
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 102,
    "free": false,
    "title": "Ganti Balok 2",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      9,
      9
    ],
    "rightFixed": [
      9,
      5
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 103,
    "free": false,
    "title": "Ganti Balok 3",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      10,
      11
    ],
    "rightFixed": [
      10,
      6
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 104,
    "free": false,
    "title": "Ganti Balok 4",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      11,
      7
    ],
    "rightFixed": [
      5,
      7
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 105,
    "free": false,
    "title": "Ganti Balok 5",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      12,
      9
    ],
    "rightFixed": [
      6,
      8
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 106,
    "free": false,
    "title": "Ganti Balok 6",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      12,
      4
    ],
    "rightFixed": [
      13,
      11
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 107,
    "free": false,
    "title": "Ganti Balok 7",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      13,
      5
    ],
    "rightFixed": [
      14,
      7
    ],
    "choices": [
      7,
      8,
      10,
      12
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 108,
    "free": false,
    "title": "Ganti Balok 8",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      7,
      6
    ],
    "rightFixed": [
      8,
      9
    ],
    "choices": [
      9,
      10,
      12,
      14
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 109,
    "free": false,
    "title": "Ganti Balok 9",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      8,
      7
    ],
    "rightFixed": [
      9,
      11
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 110,
    "free": false,
    "title": "Ganti Balok 10",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      3,
      8
    ],
    "rightFixed": [
      10,
      7
    ],
    "choices": [
      13,
      14,
      16,
      18
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 111,
    "free": false,
    "title": "Ganti Balok 11",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      11,
      9
    ],
    "rightFixed": [
      9,
      4
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 112,
    "free": false,
    "title": "Ganti Balok 12",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      10,
      5
    ],
    "rightFixed": [
      12,
      11
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 113,
    "free": false,
    "title": "Ganti Balok 13",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      13,
      7
    ],
    "rightFixed": [
      11,
      6
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 114,
    "free": false,
    "title": "Ganti Balok 14",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      12,
      7
    ],
    "rightFixed": [
      14,
      9
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 115,
    "free": false,
    "title": "Ganti Balok 15",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      8,
      11
    ],
    "rightFixed": [
      6,
      8
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 116,
    "free": false,
    "title": "Ganti Balok 16",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      6,
      4
    ],
    "rightFixed": [
      9,
      7
    ],
    "choices": [
      9,
      10,
      12,
      14
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 117,
    "free": false,
    "title": "Ganti Balok 17",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      10,
      9
    ],
    "rightFixed": [
      7,
      5
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 118,
    "free": false,
    "title": "Ganti Balok 18",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      8,
      6
    ],
    "rightFixed": [
      11,
      11
    ],
    "choices": [
      13,
      14,
      16,
      18
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 119,
    "free": false,
    "title": "Ganti Balok 19",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      12,
      7
    ],
    "rightFixed": [
      9,
      7
    ],
    "choices": [
      9,
      10,
      12,
      14
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 120,
    "free": false,
    "title": "Ganti Balok 20",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      10,
      8
    ],
    "rightFixed": [
      13,
      9
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 121,
    "free": false,
    "title": "Ganti Balok 21",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      14,
      11
    ],
    "rightFixed": [
      16,
      4
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 122,
    "free": false,
    "title": "Ganti Balok 22",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      4,
      5
    ],
    "rightFixed": [
      8,
      7
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 123,
    "free": false,
    "title": "Ganti Balok 23",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      9,
      9
    ],
    "rightFixed": [
      5,
      6
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 124,
    "free": false,
    "title": "Ganti Balok 24",
    "mode": "replace",
    "replaceableSide": "left",
    "left": [
      6,
      7
    ],
    "rightFixed": [
      10,
      11
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Ketuk salah satu balok di sisi kiri untuk dilepas, lalu pilih penggantinya!"
  },
  {
    "id": 125,
    "free": false,
    "title": "Master Ganti Balok Bab 5",
    "mode": "replace",
    "replaceableSide": "right",
    "left": [
      11,
      7
    ],
    "rightFixed": [
      7,
      8
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Ketuk salah satu balok di sisi kanan untuk dilepas, lalu pilih penggantinya!",
    "showSums": false
  },
  {
    "id": 126,
    "free": false,
    "title": "Benda Misterius 1",
    "mode": "mystery",
    "mysteryValue": 5,
    "mysteryLabel": "🎁",
    "left": [
      4
    ],
    "rightFixed": [
      9
    ],
    "choices": [
      4,
      5,
      7,
      9
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🎁 agar kedua sisi sama."
  },
  {
    "id": 127,
    "free": false,
    "title": "Benda Misterius 2",
    "mode": "mystery",
    "mysteryValue": 6,
    "mysteryLabel": "📦",
    "left": [
      5
    ],
    "rightFixed": [
      11
    ],
    "choices": [
      5,
      6,
      8,
      10
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 📦 agar kedua sisi sama."
  },
  {
    "id": 128,
    "free": false,
    "title": "Benda Misterius 3",
    "mode": "mystery",
    "mysteryValue": 7,
    "mysteryLabel": "💎",
    "left": [
      6
    ],
    "rightFixed": [
      13
    ],
    "choices": [
      6,
      7,
      9,
      11
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 💎 agar kedua sisi sama."
  },
  {
    "id": 129,
    "free": false,
    "title": "Benda Misterius 4",
    "mode": "mystery",
    "mysteryValue": 8,
    "mysteryLabel": "🧸",
    "left": [
      7
    ],
    "rightFixed": [
      15
    ],
    "choices": [
      7,
      8,
      10,
      12
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🧸 agar kedua sisi sama."
  },
  {
    "id": 130,
    "free": false,
    "title": "Benda Misterius 5",
    "mode": "mystery",
    "mysteryValue": 9,
    "mysteryLabel": "🔮",
    "left": [
      8
    ],
    "rightFixed": [
      17
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🔮 agar kedua sisi sama."
  },
  {
    "id": 131,
    "free": false,
    "title": "Benda Misterius 6",
    "mode": "mystery",
    "mysteryValue": 11,
    "mysteryLabel": "🍎",
    "left": [
      10,
      4
    ],
    "rightFixed": [
      12,
      13
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🍎 agar kedua sisi sama."
  },
  {
    "id": 132,
    "free": false,
    "title": "Benda Misterius 7",
    "mode": "mystery",
    "mysteryValue": 12,
    "mysteryLabel": "🎁",
    "left": [
      5,
      6
    ],
    "rightFixed": [
      11,
      12
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🎁 agar kedua sisi sama."
  },
  {
    "id": 133,
    "free": false,
    "title": "Benda Misterius 8",
    "mode": "mystery",
    "mysteryValue": 13,
    "mysteryLabel": "📦",
    "left": [
      6,
      8
    ],
    "rightFixed": [
      13,
      14
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 📦 agar kedua sisi sama."
  },
  {
    "id": 134,
    "free": false,
    "title": "Benda Misterius 9",
    "mode": "mystery",
    "mysteryValue": 14,
    "mysteryLabel": "💎",
    "left": [
      7,
      5
    ],
    "rightFixed": [
      13,
      13
    ],
    "choices": [
      13,
      14,
      16,
      18
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 💎 agar kedua sisi sama."
  },
  {
    "id": 135,
    "free": false,
    "title": "Benda Misterius 10",
    "mode": "mystery",
    "mysteryValue": 15,
    "mysteryLabel": "🧸",
    "left": [
      8,
      7
    ],
    "rightFixed": [
      15,
      15
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🧸 agar kedua sisi sama."
  },
  {
    "id": 136,
    "free": false,
    "title": "Benda Misterius 11",
    "mode": "mystery",
    "mysteryValue": 17,
    "mysteryLabel": "🔮",
    "left": [
      9,
      4
    ],
    "rightFixed": [
      15,
      15
    ],
    "choices": [
      16,
      17,
      19,
      21
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🔮 agar kedua sisi sama."
  },
  {
    "id": 137,
    "free": false,
    "title": "Benda Misterius 12",
    "mode": "mystery",
    "mysteryValue": 18,
    "mysteryLabel": "🍎",
    "left": [
      10,
      6
    ],
    "rightFixed": [
      17,
      17
    ],
    "choices": [
      17,
      18,
      20,
      22
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🍎 agar kedua sisi sama."
  },
  {
    "id": 138,
    "free": false,
    "title": "Benda Misterius 13",
    "mode": "mystery",
    "mysteryValue": 7,
    "mysteryLabel": "🎁",
    "left": [
      5,
      8
    ],
    "rightFixed": [
      10,
      10
    ],
    "choices": [
      6,
      7,
      9,
      11
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🎁 agar kedua sisi sama."
  },
  {
    "id": 139,
    "free": false,
    "title": "Benda Misterius 14",
    "mode": "mystery",
    "mysteryValue": 8,
    "mysteryLabel": "📦",
    "left": [
      6,
      5
    ],
    "rightFixed": [
      9,
      10
    ],
    "choices": [
      7,
      8,
      10,
      12
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 📦 agar kedua sisi sama."
  },
  {
    "id": 140,
    "free": false,
    "title": "Benda Misterius 15",
    "mode": "mystery",
    "mysteryValue": 9,
    "mysteryLabel": "💎",
    "left": [
      7,
      7
    ],
    "rightFixed": [
      11,
      12
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 💎 agar kedua sisi sama."
  },
  {
    "id": 141,
    "free": false,
    "title": "Benda Misterius 16",
    "mode": "mystery",
    "mysteryValue": 11,
    "mysteryLabel": "🧸",
    "left": [
      8,
      4
    ],
    "rightFixed": [
      11,
      12
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🧸 agar kedua sisi sama."
  },
  {
    "id": 142,
    "free": false,
    "title": "Benda Misterius 17",
    "mode": "mystery",
    "mysteryValue": 12,
    "mysteryLabel": "🔮",
    "left": [
      9,
      6
    ],
    "rightFixed": [
      13,
      14
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🔮 agar kedua sisi sama."
  },
  {
    "id": 143,
    "free": false,
    "title": "Benda Misterius 18",
    "mode": "mystery",
    "mysteryValue": 13,
    "mysteryLabel": "🍎",
    "left": [
      10,
      8
    ],
    "rightFixed": [
      15,
      16
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🍎 agar kedua sisi sama."
  },
  {
    "id": 144,
    "free": false,
    "title": "Benda Misterius 19",
    "mode": "mystery",
    "mysteryValue": 14,
    "mysteryLabel": "🎁",
    "left": [
      5,
      5
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [
      13,
      14,
      16,
      18
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🎁 agar kedua sisi sama."
  },
  {
    "id": 145,
    "free": false,
    "title": "Benda Misterius 20",
    "mode": "mystery",
    "mysteryValue": 15,
    "mysteryLabel": "📦",
    "left": [
      6,
      7
    ],
    "rightFixed": [
      14,
      14
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 📦 agar kedua sisi sama."
  },
  {
    "id": 146,
    "free": false,
    "title": "Benda Misterius 21",
    "mode": "mystery",
    "mysteryValue": 17,
    "mysteryLabel": "💎",
    "left": [
      7,
      4
    ],
    "rightFixed": [
      14,
      14
    ],
    "choices": [
      16,
      17,
      19,
      21
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 💎 agar kedua sisi sama."
  },
  {
    "id": 147,
    "free": false,
    "title": "Benda Misterius 22",
    "mode": "mystery",
    "mysteryValue": 18,
    "mysteryLabel": "🧸",
    "left": [
      8,
      6
    ],
    "rightFixed": [
      16,
      16
    ],
    "choices": [
      17,
      18,
      20,
      22
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🧸 agar kedua sisi sama."
  },
  {
    "id": 148,
    "free": false,
    "title": "Benda Misterius 23",
    "mode": "mystery",
    "mysteryValue": 19,
    "mysteryLabel": "🔮",
    "left": [
      9,
      8
    ],
    "rightFixed": [
      18,
      18
    ],
    "choices": [
      18,
      19,
      21,
      23
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🔮 agar kedua sisi sama."
  },
  {
    "id": 149,
    "free": false,
    "title": "Benda Misterius 24",
    "mode": "mystery",
    "mysteryValue": 20,
    "mysteryLabel": "🍎",
    "left": [
      10,
      5
    ],
    "rightFixed": [
      17,
      18
    ],
    "choices": [
      19,
      20,
      22,
      24
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🍎 agar kedua sisi sama."
  },
  {
    "id": 150,
    "free": false,
    "title": "Master Benda Misterius Bab 6",
    "mode": "mystery",
    "mysteryValue": 9,
    "mysteryLabel": "🎁",
    "left": [
      5,
      7
    ],
    "rightFixed": [
      10,
      11
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Timbangan sudah seimbang! Hitung berat 🎁 agar kedua sisi sama."
  },
  {
    "id": 151,
    "free": false,
    "title": "Dua Timbangan 1",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 4,
    "mysteryLabel": "💎",
    "clueScale": {
      "left": [
        "💎",
        3
      ],
      "right": [
        7
      ]
    },
    "left": [
      4
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      4,
      5,
      7,
      9
    ],
    "hint": "Cari dulu berat 💎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 152,
    "free": false,
    "title": "Dua Timbangan 2",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 5,
    "mysteryLabel": "🧸",
    "clueScale": {
      "left": [
        "🧸",
        4
      ],
      "right": [
        9
      ]
    },
    "left": [
      5
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      5,
      6,
      8,
      10
    ],
    "hint": "Cari dulu berat 🧸 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 153,
    "free": false,
    "title": "Dua Timbangan 3",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 6,
    "mysteryLabel": "🔮",
    "clueScale": {
      "left": [
        "🔮",
        5
      ],
      "right": [
        11
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      5
    ],
    "choices": [
      6,
      7,
      9,
      11
    ],
    "hint": "Cari dulu berat 🔮 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 154,
    "free": false,
    "title": "Dua Timbangan 4",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 7,
    "mysteryLabel": "🍎",
    "clueScale": {
      "left": [
        "🍎",
        6
      ],
      "right": [
        13
      ]
    },
    "left": [
      7
    ],
    "rightFixed": [
      6
    ],
    "choices": [
      7,
      8,
      10,
      12
    ],
    "hint": "Cari dulu berat 🍎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 155,
    "free": false,
    "title": "Dua Timbangan 5",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 8,
    "mysteryLabel": "🎁",
    "clueScale": {
      "left": [
        "🎁",
        7
      ],
      "right": [
        15
      ]
    },
    "left": [
      8
    ],
    "rightFixed": [
      7
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Cari dulu berat 🎁 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 156,
    "free": false,
    "title": "Dua Timbangan 6",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 9,
    "mysteryLabel": "📦",
    "clueScale": {
      "left": [
        "📦",
        "📦"
      ],
      "right": [
        18
      ]
    },
    "left": [
      4
    ],
    "rightFixed": [
      2
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Cari dulu berat 📦 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 157,
    "free": false,
    "title": "Dua Timbangan 7",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 10,
    "mysteryLabel": "💎",
    "clueScale": {
      "left": [
        "💎",
        "💎"
      ],
      "right": [
        20
      ]
    },
    "left": [
      5
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Cari dulu berat 💎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 158,
    "free": false,
    "title": "Dua Timbangan 8",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 11,
    "mysteryLabel": "🧸",
    "clueScale": {
      "left": [
        "🧸",
        "🧸"
      ],
      "right": [
        22
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Cari dulu berat 🧸 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 159,
    "free": false,
    "title": "Dua Timbangan 9",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 12,
    "mysteryLabel": "🔮",
    "clueScale": {
      "left": [
        "🔮",
        "🔮"
      ],
      "right": [
        24
      ]
    },
    "left": [
      7
    ],
    "rightFixed": [
      13
    ],
    "choices": [
      5,
      6,
      8,
      10
    ],
    "hint": "Cari dulu berat 🔮 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 160,
    "free": false,
    "title": "Dua Timbangan 10",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 4,
    "mysteryLabel": "🍎",
    "clueScale": {
      "left": [
        "🍎",
        "🍎"
      ],
      "right": [
        8
      ]
    },
    "left": [
      8
    ],
    "rightFixed": [
      5
    ],
    "choices": [
      6,
      7,
      9,
      11
    ],
    "hint": "Cari dulu berat 🍎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 161,
    "free": false,
    "title": "Dua Timbangan 11",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 5,
    "mysteryLabel": "🎁",
    "clueScale": {
      "left": [
        "🎁",
        3
      ],
      "right": [
        8
      ]
    },
    "left": [
      7
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Cari dulu berat 🎁 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 162,
    "free": false,
    "title": "Dua Timbangan 12",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 6,
    "mysteryLabel": "📦",
    "clueScale": {
      "left": [
        "📦",
        4
      ],
      "right": [
        10
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      11,
      11
    ],
    "choices": [
      9,
      10,
      12,
      14
    ],
    "hint": "Cari dulu berat 📦 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 163,
    "free": false,
    "title": "Dua Timbangan 13",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 7,
    "mysteryLabel": "💎",
    "clueScale": {
      "left": [
        "💎",
        5
      ],
      "right": [
        12
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      2
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Cari dulu berat 💎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 164,
    "free": false,
    "title": "Dua Timbangan 14",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 8,
    "mysteryLabel": "🧸",
    "clueScale": {
      "left": [
        "🧸",
        6
      ],
      "right": [
        14
      ]
    },
    "left": [
      4
    ],
    "rightFixed": [
      12,
      12
    ],
    "choices": [
      11,
      12,
      14,
      16
    ],
    "hint": "Cari dulu berat 🧸 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 165,
    "free": false,
    "title": "Dua Timbangan 15",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 9,
    "mysteryLabel": "🔮",
    "clueScale": {
      "left": [
        "🔮",
        7
      ],
      "right": [
        16
      ]
    },
    "left": [
      8
    ],
    "rightFixed": [
      4
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Cari dulu berat 🔮 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 166,
    "free": false,
    "title": "Dua Timbangan 16",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 10,
    "mysteryLabel": "🍎",
    "clueScale": {
      "left": [
        "🍎",
        3
      ],
      "right": [
        13
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      15,
      16
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Cari dulu berat 🍎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 167,
    "free": false,
    "title": "Dua Timbangan 17",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 11,
    "mysteryLabel": "🎁",
    "clueScale": {
      "left": [
        "🎁",
        4
      ],
      "right": [
        15
      ]
    },
    "left": [
      5
    ],
    "rightFixed": [
      8
    ],
    "choices": [
      7,
      8,
      10,
      12
    ],
    "hint": "Cari dulu berat 🎁 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 168,
    "free": false,
    "title": "Dua Timbangan 18",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 12,
    "mysteryLabel": "📦",
    "clueScale": {
      "left": [
        "📦",
        5
      ],
      "right": [
        17
      ]
    },
    "left": [
      4
    ],
    "rightFixed": [
      12,
      13
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Cari dulu berat 📦 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 169,
    "free": false,
    "title": "Dua Timbangan 19",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 4,
    "mysteryLabel": "💎",
    "clueScale": {
      "left": [
        "💎",
        6
      ],
      "right": [
        10
      ]
    },
    "left": [
      7
    ],
    "rightFixed": [
      1
    ],
    "choices": [
      9,
      10,
      12,
      14
    ],
    "hint": "Cari dulu berat 💎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 170,
    "free": false,
    "title": "Dua Timbangan 20",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 5,
    "mysteryLabel": "🧸",
    "clueScale": {
      "left": [
        "🧸",
        7
      ],
      "right": [
        12
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      11,
      11
    ],
    "choices": [
      10,
      11,
      13,
      15
    ],
    "hint": "Cari dulu berat 🧸 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 171,
    "free": false,
    "title": "Dua Timbangan 21",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 6,
    "mysteryLabel": "🔮",
    "clueScale": {
      "left": [
        "🔮",
        3
      ],
      "right": [
        9
      ]
    },
    "left": [
      10
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      12,
      13,
      15,
      17
    ],
    "hint": "Cari dulu berat 🔮 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 172,
    "free": false,
    "title": "Dua Timbangan 22",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 7,
    "mysteryLabel": "🍎",
    "clueScale": {
      "left": [
        "🍎",
        4
      ],
      "right": [
        11
      ]
    },
    "left": [
      4
    ],
    "rightFixed": [
      12,
      13
    ],
    "choices": [
      13,
      14,
      16,
      18
    ],
    "hint": "Cari dulu berat 🍎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 173,
    "free": false,
    "title": "Dua Timbangan 23",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 8,
    "mysteryLabel": "🎁",
    "clueScale": {
      "left": [
        "🎁",
        5
      ],
      "right": [
        13
      ]
    },
    "left": [
      10
    ],
    "rightFixed": [
      3
    ],
    "choices": [
      14,
      15,
      17,
      19
    ],
    "hint": "Cari dulu berat 🎁 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 174,
    "free": false,
    "title": "Dua Timbangan 24",
    "mode": "two-scales",
    "slotSide": "left",
    "mysteryValue": 9,
    "mysteryLabel": "📦",
    "clueScale": {
      "left": [
        "📦",
        6
      ],
      "right": [
        15
      ]
    },
    "left": [
      6
    ],
    "rightFixed": [
      15,
      16
    ],
    "choices": [
      15,
      16,
      18,
      20
    ],
    "hint": "Cari dulu berat 📦 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 175,
    "free": false,
    "title": "Master Dua Timbangan Bab 7",
    "mode": "two-scales",
    "slotSide": "right",
    "mysteryValue": 10,
    "mysteryLabel": "💎",
    "clueScale": {
      "left": [
        "💎",
        7
      ],
      "right": [
        17
      ]
    },
    "left": [
      8
    ],
    "rightFixed": [
      9
    ],
    "choices": [
      8,
      9,
      11,
      13
    ],
    "hint": "Cari dulu berat 💎 di timbangan petunjuk, lalu seimbangkan timbangan utama!"
  },
  {
    "id": 176,
    "free": false,
    "title": "Strategi Bebas 1",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      7,
      6,
      4
    ],
    "rightFixed": [
      4,
      5
    ],
    "choices": [
      10,
      12,
      14,
      17
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 177,
    "free": false,
    "title": "Strategi Bebas 2",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      8,
      8,
      5
    ],
    "rightFixed": [
      5,
      6
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 178,
    "free": false,
    "title": "Strategi Bebas 3",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      9,
      10,
      6
    ],
    "rightFixed": [
      6,
      7
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 179,
    "free": false,
    "title": "Strategi Bebas 4",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      10,
      7,
      7
    ],
    "rightFixed": [
      5,
      5
    ],
    "choices": [
      17,
      19,
      21,
      24
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 180,
    "free": false,
    "title": "Strategi Bebas 5",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      11,
      9,
      8
    ],
    "rightFixed": [
      6,
      6
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 181,
    "free": false,
    "title": "Strategi Bebas 6",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      12,
      6,
      9
    ],
    "rightFixed": [
      4,
      5
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 182,
    "free": false,
    "title": "Strategi Bebas 7",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      7,
      8,
      10
    ],
    "rightFixed": [
      2,
      3
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 183,
    "free": false,
    "title": "Strategi Bebas 8",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      8,
      10,
      4
    ],
    "rightFixed": [
      7,
      7
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 184,
    "free": false,
    "title": "Strategi Bebas 9",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      9,
      7,
      5
    ],
    "rightFixed": [
      5,
      6
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 185,
    "free": false,
    "title": "Strategi Bebas 10",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      10,
      9,
      6
    ],
    "rightFixed": [
      6,
      7
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 186,
    "free": false,
    "title": "Strategi Bebas 11",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      11,
      6,
      7
    ],
    "rightFixed": [
      5,
      5
    ],
    "choices": [
      17,
      19,
      21,
      24
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
  {
    "id": 187,
    "free": false,
    "title": "Strategi Bebas 12",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      12,
      8,
      8
    ],
    "rightFixed": [
      6,
      6
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
  {
    "id": 188,
    "free": false,
    "title": "Strategi Bebas 13",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      7,
      10,
      9
    ],
    "rightFixed": [
      4,
      4
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
  {
    "id": 189,
    "free": false,
    "title": "Strategi Bebas 14",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      8,
      7,
      10
    ],
    "rightFixed": [
      2,
      3
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
  {
    "id": 190,
    "free": false,
    "title": "Strategi Bebas 15",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      9,
      9,
      4
    ],
    "rightFixed": [
      7,
      7
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
  {
    "id": 191,
    "free": false,
    "title": "Strategi Bebas 16",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      10,
      6,
      5
    ],
    "rightFixed": [
      5,
      6
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 192,
    "free": false,
    "title": "Strategi Bebas 17",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      11,
      8,
      6
    ],
    "rightFixed": [
      6,
      7
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 193,
    "free": false,
    "title": "Strategi Bebas 18",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      12,
      10,
      7
    ],
    "rightFixed": [
      7,
      8
    ],
    "choices": [
      19,
      21,
      23,
      26
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 194,
    "free": false,
    "title": "Strategi Bebas 19",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      7,
      7,
      8
    ],
    "rightFixed": [
      3,
      3
    ],
    "choices": [
      17,
      19,
      21,
      24
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 195,
    "free": false,
    "title": "Strategi Bebas 20",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      8,
      9,
      9
    ],
    "rightFixed": [
      4,
      4
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 196,
    "free": false,
    "title": "Strategi Bebas 21",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      9,
      6,
      10
    ],
    "rightFixed": [
      2,
      3
    ],
    "choices": [
      20,
      22,
      24,
      27
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 197,
    "free": false,
    "title": "Strategi Bebas 22",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      10,
      8,
      4
    ],
    "rightFixed": [
      7,
      7
    ],
    "choices": [
      13,
      15,
      17,
      20
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 198,
    "free": false,
    "title": "Strategi Bebas 23",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      11,
      10,
      5
    ],
    "rightFixed": [
      8,
      8
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 199,
    "free": false,
    "title": "Strategi Bebas 24",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      12,
      7,
      6
    ],
    "rightFixed": [
      6,
      7
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!"
  },
  {
    "id": 200,
    "free": false,
    "title": "Grand Master Timbangan 200",
    "mode": "either",
    "replaceableSide": "right",
    "left": [
      7,
      9,
      7
    ],
    "rightFixed": [
      4,
      5
    ],
    "choices": [
      16,
      18,
      20,
      23
    ],
    "hint": "Pilih caramu sendiri: pindahkan 1 balok dari kiri, atau ganti 1 balok di kanan!",
    "showSums": false
  },
];
