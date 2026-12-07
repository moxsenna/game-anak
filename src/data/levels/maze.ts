import type { MazeLevel } from "@/data/logic-levels";

export const MAZE_LEVELS: MazeLevel[] = [
  {
    "id": 1,
    "title": "Cari Jalan Keluar",
    "hint": "Pakai panah untuk membawa Kiko ke bendera. Hindari batu.",
    "rows": [
      "S.X.",
      "X.X.",
      "....",
      ".XXG"
    ]
  },
  {
    "id": 2,
    "title": "Jalan Buntu",
    "hint": "Kalau jalannya buntu, mundur dan coba belokan lain.",
    "rows": [
      "S..X.",
      "XX.X.",
      ".....",
      ".XXX.",
      "...XG"
    ]
  },
  {
    "id": 3,
    "title": "Belokan Pertama",
    "hint": "Ikuti jalan tanah yang terbuka menuju bendera di pojok.",
    "rows": [
      "S..X",
      ".XX.",
      "....",
      "XX.G"
    ]
  },
  {
    "id": 4,
    "title": "Taman Batu",
    "hint": "Batu-batu ini membentuk lorong. Cari celah untuk lewat.",
    "rows": [
      "S.X.",
      "..X.",
      ".X..",
      "G..X"
    ]
  },
  {
    "id": 5,
    "title": "Lorong Zigzag",
    "hint": "Belok ke kanan, turun, lalu ikuti jalur menuju bendera.",
    "rows": [
      "S..X",
      "XX..",
      ".X..",
      "G..."
    ]
  },
  {
    "id": 6,
    "title": "Dua Pilihan",
    "hint": "Satu jalan mengarah ke jalan buntu, pilih yang tembus ke bendera.",
    "rows": [
      "S...X",
      ".XX..",
      "..X..",
      ".XX.X",
      "G...."
    ]
  },
  {
    "id": 7,
    "title": "Menyusuri Sungai",
    "hint": "Lewati jalan sempit di antara bebatuan menuju bendera.",
    "rows": [
      "S.X..",
      ".X.X.",
      ".....",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 8,
    "title": "Jembatan Kecil",
    "hint": "Temukan satu-satunya jalan di tengah deretan batu.",
    "rows": [
      "S...X",
      "XXX..",
      "....X",
      ".XXX.",
      "...G."
    ]
  },
  {
    "id": 9,
    "title": "Padang Rumput",
    "hint": "Perhatikan batu yang menghalangi sudut sebelum belok.",
    "rows": [
      "..S..",
      ".XXX.",
      ".....",
      "XX.XX",
      "G...."
    ]
  },
  {
    "id": 10,
    "title": "Liku-Liku Pagi",
    "hint": "Ikuti jalur memutar ke kanan lalu turun ke bawah.",
    "rows": [
      "S...X",
      "XXX..",
      "...X.",
      ".X...",
      ".X..G"
    ]
  },
  {
    "id": 11,
    "title": "Jalan Melingkar",
    "hint": "Kelilingi tumpukan batu di tengah untuk mencapai tujuan.",
    "rows": [
      "S....",
      ".XXX.",
      ".X.X.",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 12,
    "title": "Bukit Kerikil",
    "hint": "Hati-hati dengan lorong buntu di sebelah kiri.",
    "rows": [
      "X.S..",
      "X.XX.",
      "....X",
      ".XX..",
      "G...X"
    ]
  },
  {
    "id": 13,
    "title": "Perjalanan Panjang",
    "hint": "Jalur ini berliku dari kiri atas sampai kanan bawah.",
    "rows": [
      "S..X..",
      ".X.X..",
      ".X....",
      ".XXXX.",
      "......",
      "XXXX.G"
    ]
  },
  {
    "id": 14,
    "title": "Tangga Batu",
    "hint": "Turun perlahan seperti menuruni anak tangga.",
    "rows": [
      "S.XXXX",
      "...XXX",
      ".X..XX",
      ".XX...",
      ".XXX..",
      "....XG"
    ]
  },
  {
    "id": 15,
    "title": "Tebing Berbatu",
    "hint": "Ikuti jalur sempit yang berbelok-belok menuju bendera.",
    "rows": [
      "S.....",
      "XXXXX.",
      "......",
      ".XXXXX",
      "......",
      "XXXX.G"
    ]
  },
  {
    "id": 16,
    "title": "Labirin Pertama",
    "hint": "Pilih belokan yang benar agar tidak terjebak di jalan buntu.",
    "rows": [
      "S....X",
      ".XXX..",
      "...X..",
      ".X.XX.",
      ".X....",
      "G..XX."
    ]
  },
  {
    "id": 17,
    "title": "Jalan Memutar",
    "hint": "Kalau jalan lurus buntu, coba putari dari sisi lain.",
    "rows": [
      "S..X..",
      ".X....",
      ".XXXX.",
      "....X.",
      ".XX...",
      "..X..G"
    ]
  },
  {
    "id": 18,
    "title": "Simpang Tiga",
    "hint": "Ada beberapa cabang jalan. Pilih yang menuju bendera.",
    "rows": [
      "S.X...",
      "..X.X.",
      "....X.",
      ".XXXX.",
      "......",
      ".X..XG"
    ]
  },
  {
    "id": 19,
    "title": "Dua Rute Taman",
    "hint": "Kamu bisa lewat jalur atas atau bawah untuk sampai ke bendera.",
    "rows": [
      "S.....",
      ".XXXX.",
      "......",
      ".X.XX.",
      ".X....",
      "....XG"
    ]
  },
  {
    "id": 20,
    "title": "Persimpangan Hutan",
    "hint": "Jangan terkecoh lorong lebar yang berakhir buntu.",
    "rows": [
      "..S...",
      ".XXXX.",
      "......",
      "XX.XXX",
      ".....X",
      "G.XX.."
    ]
  },
  {
    "id": 21,
    "title": "Langkah Santai",
    "hint": "Jalan terbuka lebar, cukup hindari beberapa batu besar.",
    "rows": [
      "S....",
      ".XX..",
      ".....",
      "..XX.",
      "....G"
    ]
  },
  {
    "id": 22,
    "title": "Lorong Terang",
    "hint": "Ikuti jalur lurus lalu belok di ujung peta.",
    "rows": [
      "S...X",
      "XXX..",
      ".....",
      "..XXX",
      "G...."
    ]
  },
  {
    "id": 23,
    "title": "Taman Ceria",
    "hint": "Cari celah di tengah pagar batu untuk menyeberang.",
    "rows": [
      "S..X..",
      "...X..",
      ".XX.XX",
      "......",
      "..XX..",
      "....XG"
    ]
  },
  {
    "id": 24,
    "title": "Menjelang Garis Akhir",
    "hint": "Satu putaran ringan sebelum tantangan akhir bab ini.",
    "rows": [
      "S.....",
      ".XXXX.",
      "....X.",
      ".XX...",
      "....X.",
      "XXX..G"
    ]
  },
  {
    "id": 25,
    "title": "Tantangan Akhir Bab 1",
    "hint": "Gabungkan semua pengalamanmu melewati labirin berbatu menuju bendera!",
    "rows": [
      "S..X...",
      ".X.X.X.",
      ".X...X.",
      ".XXX.X.",
      ".....X.",
      ".XXXXX.",
      "......G"
    ]
  },
  {
    "id": 26,
    "title": "Kunci Emas Pertama",
    "hint": "Ambil kunci emas dulu, lalu bawa ke bendera.",
    "rows": [
      "S...G",
      ".XXX.",
      "..K..",
      ".XXX.",
      "....."
    ]
  },
  {
    "id": 27,
    "title": "Kunci di Pojok",
    "hint": "Mampir ke pojok kanan untuk mengambil kunci sebelum ke bendera.",
    "rows": [
      "S..K",
      ".XX.",
      "....",
      "G.XX"
    ]
  },
  {
    "id": 28,
    "title": "Kunci di Bawah",
    "hint": "Gerbang masih terkunci. Cari kuncinya di bagian bawah.",
    "rows": [
      "S..XG",
      ".X...",
      ".X.XX",
      "..K..",
      "XX..."
    ]
  },
  {
    "id": 29,
    "title": "Kunci di Tengah",
    "hint": "Masuk ke tengah taman batu untuk mengambil kunci.",
    "rows": [
      "S....",
      ".XXX.",
      ".K.X.",
      ".X...",
      "...XG"
    ]
  },
  {
    "id": 30,
    "title": "Lorong Kunci",
    "hint": "Ikuti jalur lurus ke kunci, lalu teruskan ke bendera.",
    "rows": [
      "S...X",
      ".XX..",
      "..K.X",
      ".XX..",
      "G...."
    ]
  },
  {
    "id": 31,
    "title": "Putar Balik",
    "hint": "Setelah mengambil kunci, kembali lewat jalan yang sama menuju bendera.",
    "rows": [
      "G.X.K",
      "..X..",
      ".XX..",
      ".....",
      "S.XXX"
    ]
  },
  {
    "id": 32,
    "title": "Simpang Kunci",
    "hint": "Jangan langsung ke bendera, belok dulu ke sisi kiri untuk kunci.",
    "rows": [
      "..S.G",
      ".XXX.",
      "K....",
      ".XXX.",
      "....."
    ]
  },
  {
    "id": 33,
    "title": "Kunci di Ujung Taman",
    "hint": "Kunci berada di pojok kanan bawah. Ambil dulu sebelum ke kiri.",
    "rows": [
      "..S..",
      ".XXX.",
      ".....",
      "XX.XX",
      "G...K"
    ]
  },
  {
    "id": 34,
    "title": "Pulau Kunci",
    "hint": "Bendera ada di pojok atas, tapi kuncinya ada di bawah.",
    "rows": [
      "S...XG",
      ".XX...",
      "....X.",
      "XXX.X.",
      "..K...",
      "......"
    ]
  },
  {
    "id": 35,
    "title": "Kunci di Tengah Hutan",
    "hint": "Masuk ke cabang tengah untuk mengambil kunci, lalu keluar ke bendera.",
    "rows": [
      "S..X..",
      ".X.X..",
      "...K..",
      ".XXXX.",
      "......",
      "X.XXXG"
    ]
  },
  {
    "id": 36,
    "title": "Harta Karun Kiko",
    "hint": "Kunci emas tersembunyi di balik belokan ganda.",
    "rows": [
      "S..X..",
      ".X.X.K",
      ".X...X",
      ".XXXX.",
      "......",
      "X...XG"
    ]
  },
  {
    "id": 37,
    "title": "Gua Kecil",
    "hint": "Cari celah di antara dinding batu untuk mengambil kunci di bawah.",
    "rows": [
      "...S..",
      ".XXXX.",
      "......",
      "XXXX.X",
      "..K...",
      "G..XXX"
    ]
  },
  {
    "id": 38,
    "title": "Mencari Jalan Pulang",
    "hint": "Ambil kunci di pojok kiri bawah sebelum menuju kanan atas.",
    "rows": [
      "S....G",
      ".XXXX.",
      "......",
      ".X.XX.",
      ".X....",
      "K..XXX"
    ]
  },
  {
    "id": 39,
    "title": "Kunci di Balik Dinding",
    "hint": "Kamu harus memutari dinding tengah untuk mengambil kunci.",
    "rows": [
      "S.....G",
      ".XXXXX.",
      ".X...X.",
      ".X.K.X.",
      ".X.X.X.",
      "...X...",
      "XXXXXXX"
    ]
  },
  {
    "id": 40,
    "title": "Lorong Rahasia",
    "hint": "Jangan tertipu jalan lebar di atas, kuncinya ada di sisi kanan.",
    "rows": [
      "S.....X",
      ".XXXX..",
      "....X..",
      ".XX.X.K",
      ".X....X",
      ".XXXX..",
      "G......"
    ]
  },
  {
    "id": 41,
    "title": "Benteng Batu",
    "hint": "Masuk ke dalam benteng untuk mengambil kunci, lalu cari pintu keluar.",
    "rows": [
      "S......",
      ".XXXXX.",
      ".X...X.",
      ".X.K.X.",
      ".XXX.X.",
      ".....X.",
      "XXXX..G"
    ]
  },
  {
    "id": 42,
    "title": "Peta Petualang",
    "hint": "Ambil kunci di sisi kanan sebelum menuju bendera di kiri bawah.",
    "rows": [
      "S.....X",
      ".XXXX..",
      "....X.K",
      ".XX.X..",
      ".X....X",
      ".XXXXX.",
      "G......"
    ]
  },
  {
    "id": 43,
    "title": "Labirin Spiral",
    "hint": "Ikuti jalur memutar dari luar ke dalam, ambil kunci, lalu keluar lagi.",
    "rows": [
      "S......",
      "XXXXXX.",
      ".....X.",
      ".XXX.X.",
      ".X.K.X.",
      ".X.XXX.",
      "G......"
    ]
  },
  {
    "id": 44,
    "title": "Kunci di Ujung Lorong",
    "hint": "Kunci berada jauh di kanan atas. Ambil dulu sebelum turun ke bendera.",
    "rows": [
      "S....X.K",
      ".XXX.X..",
      "...X....",
      ".X.XXXX.",
      ".X......",
      ".XXXXXX.",
      "........",
      "XXXXXX.G"
    ]
  },
  {
    "id": 45,
    "title": "Gerbang Kembar",
    "hint": "Bendera ada di dekatmu, tapi kuncinya ada di seberang peta.",
    "rows": [
      "S.G.....",
      "X.XXXXX.",
      "X.......",
      "XXXXX.X.",
      "......X.",
      ".XXXXXX.",
      "....K...",
      "XXXXXXX."
    ]
  },
  {
    "id": 46,
    "title": "Kunci di Padang Terbuka",
    "hint": "Jalur lebih lapang. Ambil kunci di tengah lalu menuju bendera.",
    "rows": [
      "S.....",
      ".XX...",
      "..K...",
      "...XX.",
      ".....G"
    ]
  },
  {
    "id": 47,
    "title": "Istirahat Sejenak",
    "hint": "Mampir sebentar mengambil kunci di atas sebelum turun ke bendera.",
    "rows": [
      "S...K.",
      ".XXXX.",
      "......",
      ".XXXX.",
      ".....G"
    ]
  },
  {
    "id": 48,
    "title": "Misi Kunci Emas",
    "hint": "Ambil kunci di tengah labirin lalu cari jalan menuju pojok kanan bawah.",
    "rows": [
      "S...X...",
      ".XX.X.X.",
      "....X.X.",
      ".XXXX.X.",
      "..K...X.",
      ".XXXXXX.",
      "........",
      "XXXXX..G"
    ]
  },
  {
    "id": 49,
    "title": "Tantangan Bukit",
    "hint": "Lewati lorong atas ke kanan, turun, lalu ambil kunci sebelum ke bendera.",
    "rows": [
      "S......X",
      ".XXXXX..",
      ".....X..",
      ".XXX.X..",
      "...X....",
      ".X.XXXX.",
      ".X.K....",
      "XX.XXXXG"
    ]
  },
  {
    "id": 50,
    "title": "Juara Labirin Bab 2",
    "hint": "Tantangan akhir Bab 2! Kumpulkan kunci emas dan capai bendera kemenangan.",
    "rows": [
      "S..X....",
      ".X.X.XX.",
      ".X....X.",
      ".XXXX.X.",
      "...K..X.",
      ".XXXXXX.",
      "........",
      "XXXXX..G"
    ]
  },
  {
    "id": 51,
    "title": "Tombol Pertama",
    "hint": "Injak tombol B untuk membuka pintu D menuju bendera.",
    "rows": [
      "S..B.",
      ".XXX.",
      ".....",
      ".XXX.",
      "G..D."
    ]
  },
  {
    "id": 52,
    "title": "Pintu Terbuka",
    "hint": "Cari tombol B di pojok atas agar pintu D di bawah terbuka.",
    "rows": [
      "S...B",
      ".XXX.",
      "....X",
      ".XXD.",
      "G...."
    ]
  },
  {
    "id": 53,
    "title": "Dua Pintu Satu Tombol",
    "hint": "Satu tombol B membuka semua pintu D di peta.",
    "rows": [
      "S.B..",
      ".XXX.",
      "..D..",
      ".XXX.",
      "G..D."
    ]
  },
  {
    "id": 54,
    "title": "Lorong Sakelar",
    "hint": "Lewati lorong kanan untuk menekan tombol B terlebih dahulu.",
    "rows": [
      "S..X.",
      ".X.X.",
      ".X.B.",
      ".XXX.",
      "G..D."
    ]
  },
  {
    "id": 55,
    "title": "Gerbang Sakelar",
    "hint": "Pintu D menjaga bendera. Tekan B di sisi kiri dulu.",
    "rows": [
      "..S..",
      ".XXX.",
      "B...X",
      ".XXX.",
      "D...G"
    ]
  },
  {
    "id": 56,
    "title": "Tombol di Balik Batu",
    "hint": "Putari tumpukan batu untuk mencapai tombol B.",
    "rows": [
      "S....X",
      ".XXXX.",
      "....BX",
      ".XXXX.",
      "..D...",
      "G.XXXX"
    ]
  },
  {
    "id": 57,
    "title": "Jalan Buntu Sakelar",
    "hint": "Awas jalan buntu di kanan atas! Tombol B ada di bawah.",
    "rows": [
      "S...XX",
      ".XX...",
      "....X.",
      "XXX.X.",
      "B...D.",
      "XXXXXG"
    ]
  },
  {
    "id": 58,
    "title": "Dua Lorong",
    "hint": "Lorong atas menuju tombol B, lorong bawah menuju pintu D.",
    "rows": [
      "S....B",
      ".XXXX.",
      "......",
      ".XXXX.",
      "....DG",
      "XXXXXX"
    ]
  },
  {
    "id": 59,
    "title": "Sakelar Tersembunyi",
    "hint": "Masuk ke ruang tengah untuk menekan tombol B.",
    "rows": [
      "S..X..",
      ".X.X..",
      ".X.B..",
      ".XXXX.",
      "....D.",
      "XXX..G"
    ]
  },
  {
    "id": 60,
    "title": "Pintu Kembar",
    "hint": "Buka kedua pintu D dengan satu tombol B di sudut.",
    "rows": [
      "S...XB",
      ".XX...",
      "....X.",
      ".XX.X.",
      "D...D.",
      "G.XXXX"
    ]
  },
  {
    "id": 61,
    "title": "Kunci dan Tombol",
    "hint": "Tekan tombol B untuk membuka pintu, lalu ambil kunci K.",
    "rows": [
      "S..B..",
      ".XXXX.",
      "....D.",
      ".XXXX.",
      "K....G"
    ]
  },
  {
    "id": 62,
    "title": "Pintu Menjaga Kunci",
    "hint": "Kunci emas ada di balik pintu D. Tekan B dulu!",
    "rows": [
      "S....X",
      ".XXXX.",
      "B...D.",
      "XXXXX.",
      "G....K"
    ]
  },
  {
    "id": 63,
    "title": "Urutan Tepat",
    "hint": "Ambil kunci K, tekan B, lalu lewati pintu D menuju bendera.",
    "rows": [
      "S.K...",
      ".XXXX.",
      "....B.",
      ".XXXX.",
      "G..D.."
    ]
  },
  {
    "id": 64,
    "title": "Gudang Terkunci",
    "hint": "Buka pintu D untuk mengambil kunci, lalu kembali ke atas.",
    "rows": [
      "S....G",
      ".XXXX.",
      "B...DX",
      "XXXX.K",
      "......"
    ]
  },
  {
    "id": 65,
    "title": "Labirin Sakelar",
    "hint": "Cari tombol B sebelum pintu D, lalu ambil kunci K.",
    "rows": [
      "S..X..",
      ".X.B..",
      ".X.XX.",
      "....D.",
      "XXXXX.",
      "G..K.."
    ]
  },
  {
    "id": 66,
    "title": "Dua Rute Sakelar",
    "hint": "Ada dua jalan menuju tombol B. Pilih yang paling aman.",
    "rows": [
      "S.....",
      ".XX.X.",
      "....B.",
      ".XXXX.",
      "D....G",
      "XXXXXX"
    ]
  },
  {
    "id": 67,
    "title": "Menara Tombol",
    "hint": "Naik ke kanan atas untuk tombol B, lalu turun ke pintu D.",
    "rows": [
      "S..X.B",
      ".X.X..",
      ".X....",
      ".XXXX.",
      "....D.",
      "G.XXX."
    ]
  },
  {
    "id": 68,
    "title": "Simpang Sakelar",
    "hint": "Jangan langsung ke pintu D sebelum menekan tombol B.",
    "rows": [
      "S...X..",
      ".XX.X.B",
      "......X",
      ".XXXX.X",
      "....D..",
      "G.XXXX."
    ]
  },
  {
    "id": 69,
    "title": "Pintu di Tengah",
    "hint": "Pintu D memisahkan sisi kiri dan kanan peta.",
    "rows": [
      "S..X..G",
      "...D...",
      ".XXXXX.",
      "B......",
      ".XXXXX.",
      "......."
    ]
  },
  {
    "id": 70,
    "title": "Rahasia Benteng",
    "hint": "Masuk ke dalam benteng untuk tombol B, lalu keluar lewat pintu D.",
    "rows": [
      "S......",
      ".XXXXX.",
      ".X.B.X.",
      ".X.X.X.",
      "...D...",
      "XXXXXXG"
    ]
  },
  {
    "id": 71,
    "title": "Sakelar Santai",
    "hint": "Tekan B di dekat awal, lalu langsung menuju pintu D.",
    "rows": [
      "S.B..",
      ".XXX.",
      ".....",
      ".XXX.",
      "..D.G"
    ]
  },
  {
    "id": 72,
    "title": "Lorong Terbuka",
    "hint": "Jalan lebar menuju tombol B dan pintu D.",
    "rows": [
      "S....",
      ".XXB.",
      ".....",
      ".XXD.",
      "....G"
    ]
  },
  {
    "id": 73,
    "title": "Kunci di Balik Gerbang",
    "hint": "Buka pintu D dengan B, ambil K, lalu ke bendera.",
    "rows": [
      "S..B..",
      ".XXXX.",
      "....D.",
      ".XX.K.",
      "G....."
    ]
  },
  {
    "id": 74,
    "title": "Peta Berpintu",
    "hint": "Buka semua pintu D agar jalur menuju bendera terbuka.",
    "rows": [
      "S.....X",
      ".XXXXX.",
      "B.....D",
      ".XXXXX.",
      "....K.G"
    ]
  },
  {
    "id": 75,
    "title": "Tantangan Akhir Bab 3",
    "hint": "Gabungkan tombol B, pintu D, dan kunci K untuk menamatkan Bab 3!",
    "rows": [
      "S..X..B",
      ".X.X...",
      ".X...XX",
      ".XXXX.D",
      "....K.X",
      ".XXXXXX",
      "G......"
    ]
  },
  {
    "id": 76,
    "title": "Jalur Satu Arah",
    "hint": "Ikuti arah panah! Kamu tidak bisa berjalan melawan panah.",
    "rows": [
      "S>...",
      ".XXX.",
      "....v",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 77,
    "title": "Panah Penuntun",
    "hint": "Petak panah hanya bisa dilalui searah jarum panahnya.",
    "rows": [
      "S..>.",
      ".XXXv",
      ".....",
      "vXXX.",
      "G...."
    ]
  },
  {
    "id": 78,
    "title": "Belokan Panah",
    "hint": "Masuk ke petak panah yang mengarah ke jalur tujuan.",
    "rows": [
      "S...v",
      ".XXX.",
      "....>",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 79,
    "title": "Jembatan Panah",
    "hint": "Lewati deretan panah ke kanan untuk menyeberang.",
    "rows": [
      "S>>>.",
      "XXXXv",
      "....<",
      "vXXXX",
      "....G"
    ]
  },
  {
    "id": 80,
    "title": "Pintu Panah",
    "hint": "Hati-hati, jangan masuk ke panah yang mengarah ke jalan buntu.",
    "rows": [
      "S..>.",
      ".XX.v",
      "....<",
      ".XX..",
      "G...."
    ]
  },
  {
    "id": 81,
    "title": "Awas Terjebak",
    "hint": "Pilih panah yang benar agar tidak masuk lorong buntu.",
    "rows": [
      "S.>..X",
      ".X.XX.",
      "..v...",
      ".XXXX.",
      ".....G"
    ]
  },
  {
    "id": 82,
    "title": "Dua Arah Berbeda",
    "hint": "Panah atas mengarah ke kanan, panah bawah mengarah ke kiri.",
    "rows": [
      "S.>>>.",
      ".XXXXv",
      ".....<",
      "vXXXX.",
      "G....."
    ]
  },
  {
    "id": 83,
    "title": "Pusaran Panah",
    "hint": "Ikuti arus panah memutar sampai ke pintu keluar.",
    "rows": [
      "S>>>>v",
      ".XXXX.",
      "^...v<",
      ".XXX.X",
      "....G."
    ]
  },
  {
    "id": 84,
    "title": "Pilihan Panah",
    "hint": "Hanya satu jalur panah yang tembus ke bendera.",
    "rows": [
      "S..v..",
      ".XX.XX",
      "...>..",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 85,
    "title": "Lorong Searah",
    "hint": "Sekali lewat panah, kamu tidak bisa kembali lewat jalur itu.",
    "rows": [
      "S..>..",
      ".XX.XX",
      "....v.",
      ".XX.<.",
      "G....."
    ]
  },
  {
    "id": 86,
    "title": "Panah dan Kunci",
    "hint": "Ikuti panah untuk mengambil kunci, lalu turun ke bendera.",
    "rows": [
      "S..>.K",
      ".XX.Xv",
      "......",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 87,
    "title": "Kunci Searah",
    "hint": "Ambil kunci lewat jalur panah atas, lalu turun ke bendera.",
    "rows": [
      "S>>>K.",
      ".XXXXv",
      "......",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 88,
    "title": "Panah dan Tombol",
    "hint": "Lewati panah untuk menekan tombol B, lalu buka pintu D.",
    "rows": [
      "S..>.B",
      ".XX.Xv",
      "......",
      ".XXD..",
      "G....."
    ]
  },
  {
    "id": 89,
    "title": "Arus Sakelar",
    "hint": "Tekan B dulu sebelum masuk jalur panah menuju pintu D.",
    "rows": [
      "S.B.>.",
      ".XXX.v",
      "......",
      ".XXD..",
      "G....."
    ]
  },
  {
    "id": 90,
    "title": "Rute Panah Ganda",
    "hint": "Ambil kunci di kanan, lalu ikuti panah kembali ke kiri.",
    "rows": [
      "S....K",
      ".XXXXv",
      "....<.",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 91,
    "title": "Lingkaran Panah",
    "hint": "Gunakan jalur panah luar untuk memutari batu di tengah.",
    "rows": [
      "S>>>v.",
      ".XXX..",
      "^..X..",
      ".XXX..",
      "....G."
    ]
  },
  {
    "id": 92,
    "title": "Persimpangan Panah",
    "hint": "Perhatikan arah setiap panah sebelum melangkah.",
    "rows": [
      "S..>...",
      ".XX.XXv",
      "....<..",
      ".XX.XX.",
      "G......"
    ]
  },
  {
    "id": 93,
    "title": "Jalan Pulang Searah",
    "hint": "Pastikan kamu masih punya jalan keluar setelah mengambil kunci.",
    "rows": [
      "S..K..>",
      ".XXXX.v",
      "......<",
      ".XXXX..",
      "G......"
    ]
  },
  {
    "id": 94,
    "title": "Tiga Panah",
    "hint": "Rangkai langkahmu melewati tiga petak panah berturut-turut.",
    "rows": [
      "S.>..>.",
      ".X.XX.v",
      ".......",
      ".XXXX..",
      "....G.."
    ]
  },
  {
    "id": 95,
    "title": "Labirin Angin",
    "hint": "Panah bekerja seperti angin yang mendorongmu satu arah.",
    "rows": [
      "S..>...B",
      ".XX.XXXv",
      ".......<",
      ".XXXXXD.",
      "G......."
    ]
  },
  {
    "id": 96,
    "title": "Angin Pagi",
    "hint": "Ikuti dua panah sederhana menuju bendera.",
    "rows": [
      "S>>..",
      ".XXXv",
      ".....",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 97,
    "title": "Belok Kiri",
    "hint": "Gunakan panah ke kiri untuk memotong jalan.",
    "rows": [
      "S...v",
      ".XXX.",
      "..<<.",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 98,
    "title": "Panah dan Kunci Emas",
    "hint": "Ambil kunci di jalur kanan lalu turun lewat panah.",
    "rows": [
      "S..>.K",
      ".XX.Xv",
      "......",
      ".XXXX.",
      "...G.."
    ]
  },
  {
    "id": 99,
    "title": "Arus Cepat",
    "hint": "Tekan tombol B, ikuti panah, dan tembus pintu D.",
    "rows": [
      "S.B..>.",
      ".XXXX.v",
      "......<",
      ".XXXXD.",
      "G......"
    ]
  },
  {
    "id": 100,
    "title": "Tantangan Akhir Bab 4",
    "hint": "Kuasai jalur satu arah, kunci K, dan tombol B untuk menamatkan Bab 4!",
    "rows": [
      "S..>.B.",
      ".XX.XXv",
      "K.....<",
      ".XXXXXD",
      "G......"
    ]
  },
  {
    "id": 101,
    "title": "Jembatan Rapuh",
    "hint": "Jembatan (=) hanya bisa dilewati sekali sebelum runtuh!",
    "rows": [
      "S.=..",
      ".XXX.",
      ".....",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 102,
    "title": "Sekali Seberang",
    "hint": "Setelah menyeberangi jembatan (=), kamu tidak bisa kembali.",
    "rows": [
      "S..=.",
      ".XXX.",
      "....=",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 103,
    "title": "Dua Jembatan",
    "hint": "Seberangi jembatan pertama, lalu jembatan kedua ke bendera.",
    "rows": [
      "S.=.X",
      ".XX..",
      "...=.",
      ".XX..",
      "....G"
    ]
  },
  {
    "id": 104,
    "title": "Jembatan Tengah",
    "hint": "Gunakan jembatan di tengah untuk menyeberang ke sisi bawah.",
    "rows": [
      "S....",
      "XX=XX",
      ".....",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 105,
    "title": "Hati-Hati Runtuh",
    "hint": "Pilih jembatan yang benar menuju bendera.",
    "rows": [
      "S...=",
      ".XXX.",
      "....=",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 106,
    "title": "Jembatan Kembar",
    "hint": "Ada dua jembatan (=). Simpan satu untuk jalan pulang jika perlu.",
    "rows": [
      "S..=..G",
      "XXX.XXX",
      ".......",
      "XXX=XXX",
      "......."
    ]
  },
  {
    "id": 107,
    "title": "Pilih Jembatan",
    "hint": "Salah satu jembatan mengarah ke jalan buntu.",
    "rows": [
      "S.=.X.",
      ".X..=.",
      ".XXXX.",
      "......",
      "....XG"
    ]
  },
  {
    "id": 108,
    "title": "Lorong Jembatan",
    "hint": "Rencanakan urutan menyeberang agar tidak terkurung.",
    "rows": [
      "S.=...",
      ".XXX=.",
      "......",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 109,
    "title": "Pulau Terpisah",
    "hint": "Seberangi jembatan untuk mencapai pulau bendera.",
    "rows": [
      "S..X..",
      "...=..",
      "XXXX.X",
      "....=.",
      "G..XXX"
    ]
  },
  {
    "id": 110,
    "title": "Jejak Rapuh",
    "hint": "Setiap jembatan yang kamu lewati akan berubah menjadi batu.",
    "rows": [
      "S.=..=.",
      ".XX.XX.",
      ".......",
      ".XXXXX.",
      "......G"
    ]
  },
  {
    "id": 111,
    "title": "Jembatan dan Kunci",
    "hint": "Ambil kunci dulu di atas sebelum menyeberangi jembatan ke bawah!",
    "rows": [
      "S...K",
      "XX=XX",
      ".....",
      "XX=XX",
      "G...."
    ]
  },
  {
    "id": 112,
    "title": "Pulau Kunci Rapuh",
    "hint": "Ambil kunci di pulau atas, lalu seberangi kedua jembatan ke bawah.",
    "rows": [
      "S...K.",
      "XX=XXX",
      "..=...",
      "XX.XXX",
      "G....."
    ]
  },
  {
    "id": 113,
    "title": "Jembatan Sakelar",
    "hint": "Tekan tombol B sebelum menyeberangi jembatan menuju pintu D.",
    "rows": [
      "S.B=..",
      "XXXX..",
      "....D.",
      "XXXX..",
      "....G."
    ]
  },
  {
    "id": 114,
    "title": "Jembatan Searah",
    "hint": "Gabungkan panah satu arah dan jembatan sekali pakai.",
    "rows": [
      "S.>..=",
      ".XXXX.",
      ".....=",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 115,
    "title": "Kunci di Pulau Tengah",
    "hint": "Masuk lewat satu jembatan, ambil kunci, keluar lewat jembatan lain.",
    "rows": [
      "S..=...",
      "XXX.XXX",
      "..K.=..",
      "XXX.XXX",
      "G......"
    ]
  },
  {
    "id": 116,
    "title": "Jangan Salah Urutan",
    "hint": "Ambil kunci di kanan atas sebelum menyeberangi jembatan ke bawah.",
    "rows": [
      "S....K.",
      "XXX=XXX",
      ".......",
      "XXX=XXX",
      "G......"
    ]
  },
  {
    "id": 117,
    "title": "Tiga Jembatan",
    "hint": "Lewati ketiga jembatan secara berurutan tanpa memutus jalanmu sendiri.",
    "rows": [
      "S.=.=.G",
      ".X.X.X.",
      ".......",
      ".XXXXX.",
      "......."
    ]
  },
  {
    "id": 118,
    "title": "Lingkaran Jembatan",
    "hint": "Kelilingi danau melewati jembatan-jembatan kecil.",
    "rows": [
      "S.=...",
      ".XXX=.",
      ".....=",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 119,
    "title": "Jembatan dan Pintu",
    "hint": "Buka pintu D dengan B, lalu seberangi jembatan menuju bendera.",
    "rows": [
      "S..=..B",
      "XXX.XXX",
      "......=",
      "XXXXXD.",
      "G......"
    ]
  },
  {
    "id": 120,
    "title": "Rute Pulau Ganda",
    "hint": "Rencanakan rute dari pulau ke pulau hingga ke bendera.",
    "rows": [
      "S.=..=.",
      "XX.XX.X",
      "..K..=.",
      "XX.XXXX",
      "G......"
    ]
  },
  {
    "id": 121,
    "title": "Seberang Pagi",
    "hint": "Satu jembatan mudah menuju taman bendera.",
    "rows": [
      "S..=.",
      "XXXX.",
      ".....",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 122,
    "title": "Dua Langkah Aman",
    "hint": "Seberangi dua jembatan berurutan dengan tenang.",
    "rows": [
      "S.=.=",
      ".XXX.",
      ".....",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 123,
    "title": "Kunci di Seberang",
    "hint": "Ambil kunci di sisi kanan, lalu seberangi jembatan ke bawah.",
    "rows": [
      "S..K.",
      "XX=XX",
      ".....",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 124,
    "title": "Jembatan Benteng",
    "hint": "Tekan B dan seberangi jembatan terakhir menuju bendera.",
    "rows": [
      "S..=..B",
      "XXX.XXX",
      ".......",
      "XXX=XXD",
      "G......"
    ]
  },
  {
    "id": 125,
    "title": "Tantangan Akhir Bab 5",
    "hint": "Gabungkan jembatan rapuh, kunci K, dan tombol B untuk menamatkan Bab 5!",
    "rows": [
      "S.....B",
      "XX=XXXX",
      "..K.=..",
      "XXXX.XX",
      "....D.G"
    ]
  },
  {
    "id": 126,
    "title": "Lantai Es Pertama",
    "hint": "Di atas es (I), Kiko akan terus meluncur sampai menabrak batu atau lantai biasa.",
    "rows": [
      "S.III.",
      ".XXXX.",
      "......",
      ".XXXX.",
      ".....G"
    ]
  },
  {
    "id": 127,
    "title": "Meluncur ke Bawah",
    "hint": "Dorong Kiko ke petak es agar meluncur lurus ke bawah.",
    "rows": [
      "S....",
      ".IXX.",
      ".I...",
      ".IXX.",
      ".G..."
    ]
  },
  {
    "id": 128,
    "title": "Tumbukan Batu",
    "hint": "Gunakan batu sebagai penahan agar Kiko berhenti di tempat yang tepat.",
    "rows": [
      "S.IIIX",
      ".XXXX.",
      "....I.",
      ".XX.I.",
      "G...I."
    ]
  },
  {
    "id": 129,
    "title": "Seluncuran Taman",
    "hint": "Meluncur ke kanan, lalu meluncur ke bawah menuju bendera.",
    "rows": [
      "S.IIIX",
      ".XXXI.",
      "....I.",
      ".XXXI.",
      "....G."
    ]
  },
  {
    "id": 130,
    "title": "Es Berbelok",
    "hint": "Berhenti di lantai biasa sebelum meluncur ke arah baru.",
    "rows": [
      "S.II..",
      ".XXXI.",
      "....I.",
      ".XXX..",
      "G....."
    ]
  },
  {
    "id": 131,
    "title": "Penahan Batu",
    "hint": "Cari batu penahan untuk mengarahkan luncuran esmu.",
    "rows": [
      "S.IIIX",
      ".XXXI.",
      "....I.",
      "X...I.",
      ".IIII.",
      ".....G"
    ]
  },
  {
    "id": 132,
    "title": "Seluncuran Ganda",
    "hint": "Meluncur di dua jalur es yang berbeda untuk mencapai bendera.",
    "rows": [
      "S..IIX",
      ".XXXI.",
      "....I.",
      ".XXX..",
      "..III.",
      "....G."
    ]
  },
  {
    "id": 133,
    "title": "Danau Beku",
    "hint": "Di tengah danau es, pilih arah luncuran yang berhenti di dekat batu.",
    "rows": [
      "S.....",
      ".IIIIX",
      ".I..I.",
      ".I..I.",
      ".IIII.",
      "....G."
    ]
  },
  {
    "id": 134,
    "title": "Tebing Es",
    "hint": "Jangan sampai meluncur ke sudut buntu!",
    "rows": [
      "S.IIIX",
      ".XXXI.",
      "....I.",
      ".X.XI.",
      "G.III."
    ]
  },
  {
    "id": 135,
    "title": "Luncuran Zigzag",
    "hint": "Gunakan batu di tepi peta untuk membelokkan luncuran.",
    "rows": [
      "S.IIIX",
      "XXXXI.",
      "....I.",
      "XIIII.",
      "I.....",
      "G....."
    ]
  },
  {
    "id": 136,
    "title": "Kunci di Atas Es",
    "hint": "Meluncur melewati kunci K agar langsung terambil!",
    "rows": [
      "S.IIKX",
      ".XXXX.",
      "....I.",
      ".XX.I.",
      "G...I."
    ]
  },
  {
    "id": 137,
    "title": "Es dan Tombol",
    "hint": "Meluncur ke tombol B untuk membuka pintu D.",
    "rows": [
      "S.IIBX",
      ".XXXX.",
      "....I.",
      ".XXDI.",
      "G....."
    ]
  },
  {
    "id": 138,
    "title": "Es dan Jembatan",
    "hint": "Berhenti dari es, lalu seberangi jembatan rapuh menuju bendera.",
    "rows": [
      "S.IIIX",
      ".XXXI.",
      "....=.",
      ".XXX..",
      "G....."
    ]
  },
  {
    "id": 139,
    "title": "Kunci Beku",
    "hint": "Ambil kunci di pulau tengah dengan memanfaatkan batu penahan es.",
    "rows": [
      "S.IIIX",
      ".XXXI.",
      "..K.I.",
      ".XX.I.",
      "G.III."
    ]
  },
  {
    "id": 140,
    "title": "Sakelar Musim Dingin",
    "hint": "Tekan B di sudut es, lalu meluncur menuju pintu D.",
    "rows": [
      "S.IIIX",
      ".XXXB.",
      "....I.",
      ".XX.D.",
      "G.III."
    ]
  },
  {
    "id": 141,
    "title": "Dua Arah Es",
    "hint": "Pilih jalur es atas atau bawah yang membawamu ke bendera.",
    "rows": [
      "S.IIIX",
      ".I..I.",
      ".I..I.",
      ".IIII.",
      "....G."
    ]
  },
  {
    "id": 142,
    "title": "Istana Es",
    "hint": "Banyak petak es di sini. Gunakan dinding batu sebagai rem.",
    "rows": [
      "S..IIIX",
      ".XXXXI.",
      "....KI.",
      ".XXXXI.",
      "....II.",
      "G......"
    ]
  },
  {
    "id": 143,
    "title": "Luncuran Panjang",
    "hint": "Satu dorongan ke kanan membawamu meluncur jauh melintasi peta.",
    "rows": [
      "S.IIIIX",
      ".XXXXI.",
      ".....I.",
      ".XXXXI.",
      "G.IIII."
    ]
  },
  {
    "id": 144,
    "title": "Es dan Panah",
    "hint": "Masuk ke petak es dari arah panah yang tepat.",
    "rows": [
      "S.>IIX",
      ".XXXXI",
      "....KI",
      ".XXXXI",
      "G.IIII"
    ]
  },
  {
    "id": 145,
    "title": "Arena Seluncur",
    "hint": "Rencanakan titik berhenti di setiap sudut arena es.",
    "rows": [
      "S.IIIIX",
      ".I...I.",
      ".I.K.I.",
      ".I...I.",
      ".IIIII.",
      ".....G."
    ]
  },
  {
    "id": 146,
    "title": "Es Pagi",
    "hint": "Meluncur santai ke kanan lalu turun ke bendera.",
    "rows": [
      "S.IIX",
      ".XXXI",
      "....I",
      ".XXXI",
      "....G"
    ]
  },
  {
    "id": 147,
    "title": "Seluncuran Pendek",
    "hint": "Dua kali meluncur sudah cukup untuk sampai!",
    "rows": [
      "S.II.",
      ".XXXI",
      "....I",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 148,
    "title": "Kunci Musim Salju",
    "hint": "Meluncur ke kunci K, lalu lanjut ke bendera.",
    "rows": [
      "S.IK.",
      ".XXXI",
      "....I",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 149,
    "title": "Es dan Pintu Rahasia",
    "hint": "Meluncur ke tombol B lalu tembus pintu D.",
    "rows": [
      "S.IBX",
      ".XXX.",
      "....I",
      ".XXDI",
      "G...."
    ]
  },
  {
    "id": 150,
    "title": "Tantangan Akhir Bab 6",
    "hint": "Kuasai es licin, tombol B, pintu D, dan kunci K untuk menamatkan Bab 6!",
    "rows": [
      "S.IIIX.",
      ".XXXXI.",
      "B...KI.",
      "XXXXXI.",
      "....DI.",
      "G.IIII."
    ]
  },
  {
    "id": 151,
    "title": "Pos Berurutan",
    "hint": "Kunjungi pos 1 terlebih dahulu, lalu pos 2 sebelum ke bendera.",
    "rows": [
      "S.1..",
      ".XXX.",
      "..2..",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 152,
    "title": "Dua Pos Taman",
    "hint": "Jangan langsung ke pos 2! Mulai dari pos 1 di sisi kiri.",
    "rows": [
      "S...2",
      ".XXX.",
      "1....",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 153,
    "title": "Urutan Tepat",
    "hint": "Ikuti angka 1, kemudian 2, baru menuju bendera.",
    "rows": [
      "S..X2",
      ".X...",
      "1..XX",
      ".XXX.",
      "....G"
    ]
  },
  {
    "id": 154,
    "title": "Pos di Pojok",
    "hint": "Pos 1 ada di pojok kanan atas, pos 2 di kiri bawah.",
    "rows": [
      "S...1",
      ".XXX.",
      ".....",
      ".XXX.",
      "2...G"
    ]
  },
  {
    "id": 155,
    "title": "Rute Berangka",
    "hint": "Rencanakan jalan agar melewati 1 lalu 2 secara berurutan.",
    "rows": [
      "S.X.1",
      "..X..",
      ".....",
      ".XXX.",
      "2...G"
    ]
  },
  {
    "id": 156,
    "title": "Ujung ke Ujung",
    "hint": "Pos 1 dan pos 2 berada di sisi yang berlawanan.",
    "rows": [
      "S....1",
      ".XXXX.",
      "......",
      ".XXXX.",
      "2....G"
    ]
  },
  {
    "id": 157,
    "title": "Lorong Pos",
    "hint": "Hati-hati lorong buntu saat mencari pos 1.",
    "rows": [
      "S..X.1",
      ".X.X..",
      ".X....",
      ".XXXX.",
      "2....G"
    ]
  },
  {
    "id": 158,
    "title": "Pos Tersembunyi",
    "hint": "Masuk ke ruang tengah untuk pos 1 sebelum keluar ke pos 2.",
    "rows": [
      "S..X..",
      ".X.1..",
      ".X.XX.",
      ".....2",
      "XXXXX.",
      "G....."
    ]
  },
  {
    "id": 159,
    "title": "Dua Cabang",
    "hint": "Ambil cabang ke pos 1 dulu, baru cabang ke pos 2.",
    "rows": [
      "S...X.",
      ".XX.1.",
      "......",
      ".XX.2.",
      "G...X."
    ]
  },
  {
    "id": 160,
    "title": "Menyusuri Pos",
    "hint": "Pos 2 ada di dekat bendera, tapi kunjungi pos 1 dulu!",
    "rows": [
      "S....G",
      ".XXXX2",
      "......",
      ".XXXX.",
      "1....."
    ]
  },
  {
    "id": 161,
    "title": "Pos dan Kunci",
    "hint": "Kunjungi pos 1, pos 2, dan ambil kunci K sebelum ke bendera.",
    "rows": [
      "S..1..",
      ".XXXX.",
      "2...K.",
      ".XXXX.",
      ".....G"
    ]
  },
  {
    "id": 162,
    "title": "Pos dan Sakelar",
    "hint": "Tekan B untuk membuka pintu D menuju pos 2.",
    "rows": [
      "S.1.B.",
      ".XXXX.",
      "....D.",
      ".XXXX.",
      "2....G"
    ]
  },
  {
    "id": 163,
    "title": "Pos Satu Arah",
    "hint": "Gunakan panah satu arah untuk berpindah dari pos 1 ke pos 2.",
    "rows": [
      "S.1.>.",
      ".XXXXv",
      ".....2",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 164,
    "title": "Pos Jembatan Rapuh",
    "hint": "Jaga jangan sampai jembatan runtuh sebelum mengunjungi pos 1 dan 2!",
    "rows": [
      "S.1=..",
      "XXXX..",
      "..2...",
      "XXXX=.",
      "....G."
    ]
  },
  {
    "id": 165,
    "title": "Pos di Atas Es",
    "hint": "Meluncur melewati pos 1 lalu berbelok ke pos 2.",
    "rows": [
      "S.I1X",
      ".XXXI",
      "....2",
      ".XXX.",
      "G...."
    ]
  },
  {
    "id": 166,
    "title": "Urutan Jembatan",
    "hint": "Kunjungi pos 1 di sisi atas sebelum menyeberangi jembatan ke pos 2.",
    "rows": [
      "S..1..X",
      ".XXXX=.",
      ".....2.",
      ".XXXX..",
      "G......"
    ]
  },
  {
    "id": 167,
    "title": "Panah Berurutan",
    "hint": "Masuk ke jalur panah hanya setelah pos 1 terlewati.",
    "rows": [
      "S.1..>.",
      ".XXXX.v",
      ".....2.",
      ".XXXX..",
      "G......"
    ]
  },
  {
    "id": 168,
    "title": "Pos di Benteng",
    "hint": "Buka pintu D, lewati pos 1, lalu keluar ke pos 2.",
    "rows": [
      "S.B...X",
      ".XXXX..",
      "..1..D.",
      ".XXXX..",
      "2.....G"
    ]
  },
  {
    "id": 169,
    "title": "Luncuran Pos",
    "hint": "Gunakan batu penahan untuk berhenti tepat di dekat pos 1 dan 2.",
    "rows": [
      "S.IIIX",
      ".XXX1.",
      "....I.",
      ".XXX2.",
      "G....."
    ]
  },
  {
    "id": 170,
    "title": "Kombinasi Pos",
    "hint": "Pos 1, tombol B, pos 2, lalu bendera di ujung peta.",
    "rows": [
      "S.1..B.",
      ".XXXX..",
      "....D.2",
      ".XXXX..",
      "G......"
    ]
  },
  {
    "id": 171,
    "title": "Langkah Berurut",
    "hint": "Jalur sederhana melewati pos 1 dan pos 2.",
    "rows": [
      "S.1..",
      ".XX..",
      "..2..",
      ".XX..",
      "....G"
    ]
  },
  {
    "id": 172,
    "title": "Taman Angka",
    "hint": "Kunjungi 1 di tengah, lalu 2 di bawah.",
    "rows": [
      "S....",
      ".X1X.",
      ".....",
      ".X2X.",
      "....G"
    ]
  },
  {
    "id": 173,
    "title": "Pos dan Kunci Emas",
    "hint": "Kumpulkan kunci K sambil melewati pos 1 dan pos 2.",
    "rows": [
      "S.1.K.",
      ".XXXX.",
      "....2.",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 174,
    "title": "Dua Pos di Es",
    "hint": "Meluncur di jalur es untuk menyentuh pos 1 dan pos 2.",
    "rows": [
      "S.1IIX",
      ".XXXXI",
      ".....2",
      ".XXXX.",
      "G....."
    ]
  },
  {
    "id": 175,
    "title": "Tantangan Akhir Bab 7",
    "hint": "Selesaikan pos 1, pos 2, tombol B, dan kunci K untuk menamatkan Bab 7!",
    "rows": [
      "S.1..B.",
      ".XXXX..",
      "....DK.",
      ".XXXX..",
      "2.....G"
    ]
  },
  {
    "id": 176,
    "title": "Langkah Hemat",
    "hint": "Capai bendera dengan rute terpendek untuk mendapat bonus langkah!",
    "rows": [
      "S....",
      ".XXX.",
      ".....",
      ".XXX.",
      "....G"
    ],
    "parSteps": 8
  },
  {
    "id": 177,
    "title": "Kunci Hemat",
    "hint": "Ambil kunci K dan capai bendera dalam 8 langkah atau kurang.",
    "rows": [
      "S..K.",
      ".XXX.",
      ".....",
      ".XXX.",
      "....G"
    ],
    "parSteps": 8
  },
  {
    "id": 178,
    "title": "Sakelar Cepat",
    "hint": "Tekan B dan buka pintu D lewat jalur paling singkat.",
    "rows": [
      "S.B..",
      ".XXX.",
      "..D..",
      ".XXX.",
      "....G"
    ],
    "parSteps": 8
  },
  {
    "id": 179,
    "title": "Panah Pintas",
    "hint": "Gunakan jalur panah untuk memangkas jumlah langkah.",
    "rows": [
      "S.>>.",
      ".XXXv",
      ".....",
      ".XXX.",
      "....G"
    ],
    "parSteps": 8
  },
  {
    "id": 180,
    "title": "Jembatan Singkat",
    "hint": "Seberangi jembatan (=) untuk rute tercepat ke bendera.",
    "rows": [
      "S..=.",
      ".XXX.",
      ".....",
      ".XXX.",
      "....G"
    ],
    "parSteps": 8
  },
  {
    "id": 181,
    "title": "Jalan Pintas Es",
    "hint": "Meluncur di atas es jauh lebih cepat daripada memutar!",
    "rows": [
      "S.IIX",
      ".XXXI",
      "....I",
      ".XXX.",
      "....G"
    ],
    "parSteps": 10
  },
  {
    "id": 182,
    "title": "Dua Rute Kunci",
    "hint": "Ambil kunci di atas lalu seberangi jembatan menuju bendera.",
    "rows": [
      "S....K",
      "XX=XXX",
      "......",
      "XX.XXX",
      ".....G"
    ],
    "parSteps": 17
  },
  {
    "id": 183,
    "title": "Sakelar atau Memutar",
    "hint": "Tekan B untuk memotong jalan lewat pintu D.",
    "rows": [
      "S.B...G",
      ".X.XXX.",
      "..D....",
      ".XXXXX.",
      "......."
    ],
    "parSteps": 10
  },
  {
    "id": 184,
    "title": "Pos Pintas",
    "hint": "Kunjungi pos 1 dan 2 dengan urutan langkah seefisien mungkin.",
    "rows": [
      "S.1.2.",
      ".XXXX.",
      "......",
      ".XXXX.",
      ".....G"
    ],
    "parSteps": 10
  },
  {
    "id": 185,
    "title": "Angin Cepat",
    "hint": "Ikuti panah searah untuk menghindari jalan memutar.",
    "rows": [
      "S..>..",
      ".XX.XX",
      "....v.",
      ".XX...",
      "....G."
    ],
    "parSteps": 8
  },
  {
    "id": 186,
    "title": "Kunci dan Jembatan",
    "hint": "Gabungkan kunci K dan jembatan (=) dalam satu perjalanan.",
    "rows": [
      "S.=.K.",
      ".XXXX.",
      "......",
      ".XXXX.",
      "G....."
    ],
    "parSteps": 16
  },
  {
    "id": 187,
    "title": "Es dan Pos",
    "hint": "Meluncur melewati pos 1 dan 2 menuju bendera.",
    "rows": [
      "S.1IIX",
      ".XXXXI",
      ".....2",
      ".XXXX.",
      "....G."
    ],
    "parSteps": 16
  },
  {
    "id": 188,
    "title": "Sakelar dan Panah",
    "hint": "Tekan B, ikuti panah, lalu tembus pintu D.",
    "rows": [
      "S.B.>.",
      ".XXX.v",
      ".....D",
      ".XXXX.",
      ".....G"
    ],
    "parSteps": 9
  },
  {
    "id": 189,
    "title": "Benteng Es",
    "hint": "Ambil kunci di atas es lalu buka jalur menuju bendera.",
    "rows": [
      "S.IIKX",
      ".XXXXI",
      ".....I",
      ".XXXX.",
      "G....."
    ],
    "parSteps": 10
  },
  {
    "id": 190,
    "title": "Tiga Aturan",
    "hint": "Kunci K, tombol B, dan pintu D bekerja bersama di sini.",
    "rows": [
      "S.K.B.",
      ".XXXX.",
      "....D.",
      ".XXXX.",
      "G....."
    ],
    "parSteps": 12
  },
  {
    "id": 191,
    "title": "Labirin Luas",
    "hint": "Cari rute terpendek melintasi peta 7x7 menuju bendera.",
    "rows": [
      "S..X...",
      ".X.X.X.",
      ".X...X.",
      ".XXX.X.",
      ".....X.",
      ".XXXXX.",
      "......G"
    ],
    "parSteps": 14
  },
  {
    "id": 192,
    "title": "Strategi Kunci",
    "hint": "Pikirkan rute terhemat untuk mengambil kunci lalu ke bendera.",
    "rows": [
      "S.....X",
      ".XXXXX.",
      "B.....D",
      ".XXXXX.",
      "....K.G"
    ],
    "parSteps": 14
  },
  {
    "id": 193,
    "title": "Pulau Es",
    "hint": "Gunakan es untuk meluncur cepat ke sisi kanan peta.",
    "rows": [
      "S.IIIIX",
      ".XXXXI.",
      "....KI.",
      ".XXXXI.",
      "....DI.",
      "G.B...I"
    ],
    "parSteps": 16
  },
  {
    "id": 194,
    "title": "Pos Strategis",
    "hint": "Susun rute paling efisien melewati pos 1, pos 2, dan pintu D.",
    "rows": [
      "S.1..B.",
      ".XXXX..",
      "....D.2",
      ".XXXX..",
      "......G"
    ],
    "parSteps": 14
  },
  {
    "id": 195,
    "title": "Ujian Master Rute",
    "hint": "Gabungkan jembatan, kunci, dan panah dalam satu peta besar!",
    "rows": [
      "S.=.K..",
      ".XXXXv.",
      ".....<.",
      ".XXXX..",
      "G......"
    ],
    "parSteps": 14
  },
  {
    "id": 196,
    "title": "Pemanasan Akhir",
    "hint": "Rute singkat dengan satu kunci emas sebelum level terakhir.",
    "rows": [
      "S..K.",
      ".XXX.",
      ".....",
      ".XXX.",
      "G...."
    ],
    "parSteps": 10
  },
  {
    "id": 197,
    "title": "Luncuran Terakhir",
    "hint": "Meluncur di es menuju bendera dengan langkah minimal.",
    "rows": [
      "S.II.",
      ".XXXI",
      "....I",
      ".XXX.",
      "....G"
    ],
    "parSteps": 6
  },
  {
    "id": 198,
    "title": "Jembatan Kemenangan",
    "hint": "Seberangi jembatan dan lewati pos 1 & 2.",
    "rows": [
      "S.1=2.",
      ".XXXX.",
      "......",
      ".XXXX.",
      ".....G"
    ],
    "parSteps": 10
  },
  {
    "id": 199,
    "title": "Menuju Puncak",
    "hint": "Satu langkah lagi menuju tantangan terakhir Petualangan Logika!",
    "rows": [
      "S.B.K.",
      ".XXXX.",
      "....D.",
      ".XXXX.",
      "G....."
    ],
    "parSteps": 12
  },
  {
    "id": 200,
    "title": "Juara Agung Labirin",
    "hint": "Tantangan terakhir Level 200! Taklukkan tombol B, pintu D, pos 1 & 2, dan kunci K!",
    "rows": [
      "S.1..B..",
      ".XXXXXX.",
      "....D.2.",
      ".XXXXXX.",
      "..K.....",
      ".XXXXXX.",
      ".......G"
    ],
    "parSteps": 25
  }
];
