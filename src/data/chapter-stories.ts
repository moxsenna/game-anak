export interface ChapterStory {
  place: string;
  token: string;
  /** Sky and ground colours of the map. */
  colors: readonly [string, string];
  opening: string;
  ending: string;
}

/** One journey for every world: Kiko looks for the eight pieces of Grandfather's map. */
export const CHAPTER_STORIES: readonly ChapterStory[] = [
  {
    place: "Hutan Kancil", token: "🌳", colors: ["#DDF5C9", "#A9DD8B"],
    opening: "Kiko menemukan peta tua milik Kakek. Sayang, petanya robek jadi delapan bagian. Ayo cari bagian pertama di hutan!",
    ending: "Bagian pertama ketemu di bawah pohon besar! Di baliknya ada gambar sungai.",
  },
  {
    place: "Sungai Jernih", token: "🐟", colors: ["#DDF3FB", "#94D3EE"],
    opening: "Peta menunjuk ke sungai. Airnya deras, jadi Kiko harus berpikir sebelum melangkah.",
    ending: "Kura-kura menyimpan bagian kedua. Ia juga mengantar Kiko menyeberang.",
  },
  {
    place: "Kebun Buah", token: "🍎", colors: ["#FFF0D2", "#F7CF8B"],
    opening: "Di kebun, semua keranjang buah tertukar. Kiko mau membantu merapikannya.",
    ending: "Keranjangnya sudah rapi! Kelinci memberi Kiko bagian ketiga.",
  },
  {
    place: "Pantai Kerang", token: "🐚", colors: ["#FFF6DC", "#A6E3E4"],
    opening: "Ombak membawa banyak kerang ke pantai. Salah satunya menyimpan rahasia.",
    ending: "Kepiting membuka kerang yang paling besar. Di dalamnya ada bagian keempat!",
  },
  {
    place: "Gunung Angin", token: "🪁", colors: ["#E8EEF3", "#B9CDB4"],
    opening: "Jalan ke puncak berliku dan anginnya kencang. Pelan-pelan saja, yang penting teliti.",
    ending: "Dari puncak, Kiko melihat istana di kejauhan. Bagian kelima tersangkut di layang-layang!",
  },
  {
    place: "Kota Lampu", token: "💡", colors: ["#FFF1C4", "#E9B7A4"],
    opening: "Malam ini lampu kota padam. Kiko ikut mencari penyebabnya.",
    ending: "Lampunya menyala lagi! Warga kota memberi Kiko bagian keenam.",
  },
  {
    place: "Langit Bintang", token: "🚀", colors: ["#E4E0FB", "#B4A5E8"],
    opening: "Kiko naik roket kecil. Bintang-bintang membentuk petunjuk yang harus dibaca.",
    ending: "Burung hantu membaca bintang bersama Kiko. Bagian ketujuh jatuh dari langit!",
  },
  {
    place: "Istana Kancil", token: "🏰", colors: ["#FBE6F0", "#F2C36B"],
    opening: "Tinggal satu bagian lagi. Pintu istana hanya terbuka untuk pemikir yang sabar.",
    ending: "Petanya utuh! Harta Kakek ternyata sebuah buku berisi cerita petualanganmu.",
  },
];
