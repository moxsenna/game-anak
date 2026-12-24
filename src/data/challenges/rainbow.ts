import type { MapColor, MapRegion, RainbowLevel } from "@/lib/challenge-rules";

function region(id: string, x: number, y: number, width = 1, height = 1, fixed?: MapRegion["fixed"]): MapRegion {
  return { id, x, y, width, height, fixed };
}

// Repeated letters form one rectangular region. Dots leave gaps in the map.
type MapLayout = readonly [title: string, hint: string, rows: readonly string[], clues: Partial<Record<string, MapColor>>, twoColors?: boolean];

const MAPS: readonly MapLayout[] = [
  ["Jalan di Tepi Kebun", "Hanya ada dua warna. Petak A merah, jadi petak yang menempel padanya harus biru.", ["AABB", "CCDD"], { A: "red" }, true],
  ["Lima Petak di Jalan", "Petak C tidak menempel pada A, jadi warnanya boleh sama dengan A.", ["ABBC", "ADDC", "EEE."], { A: "blue" }],
  ["Lorong Dua Warna", "Petak-petak ini berbaris seperti ular. Warnanya bergantian merah dan biru.", ["AAB", "..C", "EDD"], { A: "red" }, true],
  ["Jendela di Timur", "Petak B terjepit di antara biru dan merah. Warna apa yang tersisa?", ["ABC", "DDE", "FFG"], { A: "blue", C: "red" }],
  ["Rumah Berselang", "Petak C tidak menempel pada D. Cukup bedakan warnanya dari A dan F.", ["AAABB", "C.DEE", "FFFEE"], { A: "yellow", D: "red" }],
  ["Pasar Pagi", "Petak B menempel pada lima petak lain. Warnai B dulu, lalu ikuti tetangganya.", ["AABCC", "DDBEE", "FFGHH"], { A: "red", C: "blue" }],
  ["Dermaga Panjang", "Petak E yang merah menempel pada B, D, dan G. Ketiganya tidak boleh merah.", ["AABBB", "CCDDE", "FFGGE"], { A: "blue", E: "red" }],
  ["Tiga Gang Kota", "Petak A dan D sama-sama merah. Boleh begitu, karena keduanya tidak berbagi sisi.", ["AABBB", "CCCDD", "EFFGG"], { A: "red", D: "red" }],
  ["Pulau Berpetak", "Petak B menempel pada A yang merah dan G yang biru. Pilih warna ketiga.", ["AAB.", "CCBD", "EFGG"], { A: "red", G: "blue" }],
  ["Petak Besar di Tengah", "Petak E di tengah menempel pada semua petak lain. Warna E tidak boleh dipakai lagi.", ["ABCD", "EEED", "FGHH"], { A: "blue", F: "blue" }],
  ["Jembatan Tiga Warna", "Petak yang terpisah ruang kosong tidak berbagi sisi, jadi warnanya boleh sama.", ["AAA.B", "C.DEF", "CGGEF"], { A: "red", B: "yellow", C: "blue" }],
  ["Peta Tepi Sungai", "Petak F menempel pada C yang biru dan J yang merah. Jadi, warna F sudah pasti.", ["ABBCC", "DEEFF", "GGHIJ"], { A: "red", C: "blue", J: "red", D: "yellow" }],
  ["Kampung Bertingkat", "Petak E menempel pada lima petak. Cari warna yang belum dipakai B dan H.", ["ABCCD", "EEFFG", "HIJKG"], { B: "red", H: "yellow", G: "blue" }],
  ["Kebun Tiga Baris", "Ada tiga petak merah yang terkunci. Petak yang menempel pada salah satunya tidak boleh merah.", ["AABCD", "EFGCD", "EHHII", "JJKKL"], { A: "red", C: "red", L: "red" }],
  ["Taman di Lereng", "Di peta ini, setiap petak hanya punya satu warna yang cocok. Ikuti petak yang disorot satu per satu.", ["ABCCD", "ABEEF", "GGHHI", "JKLMI"], { A: "red", C: "blue", J: "yellow" }],
  ["Pasar Tiga Gang", "Petak A yang merah menempel pada lima petak. Kelimanya tidak boleh merah.", ["AAAAB", "CDEFB", "CGH.I", "JJKKL"], { A: "red", F: "blue", J: "blue" }],
  ["Peta dengan Lubang", "Ruang kosong di tengah tidak perlu diwarnai. Petak E dan F terpisah, jadi boleh sama warna.", ["ABBCD", "EE.FD", "GG.HI", "JJKKL"], { A: "yellow", D: "red", K: "blue" }],
  ["Kota di Tepi Danau", "Petak D menempel pada A yang kuning dan E yang merah. Warnai D, lalu lanjut ke petak I di bawahnya.", ["AABBC", "DEFFC", "DE.HH", "IIJJK"], { A: "yellow", E: "red", K: "yellow" }],
  ["Persimpangan Pelangi", "Petak C yang merah menempel pada B, D, dan E. Ketiganya harus kuning atau biru.", ["ABCCD", "ABEEF", "G.HHF", "IJKLL"], { C: "red", G: "blue", L: "yellow", A: "yellow" }],
  ["Peta Besar Kiko", "Tantangan akhir Bab 1! Empat petak sudah berwarna. Pakai semuanya sebagai petunjuk.", ["AABCC", "DEBFF", "DE.GH", "IIJKL"], { A: "blue", F: "yellow", I: "blue", L: "red" }],
];

const paidMaps: RainbowLevel[] = MAPS.map(([title, hint, rows, clues, twoColors], index) => ({
  kind: "rainbow",
  id: index + 6,
  title,
  hint,
  colors: twoColors ? ["red", "blue"] : ["red", "yellow", "blue"],
  regions: [...new Set(rows.join("").replaceAll(".", ""))].map((id) => {
    const cells = rows.flatMap((row, y) => Array.from(row).flatMap((letter, x) => letter === id ? [{ x, y }] : []));
    const columns = cells.map(({ x }) => x);
    const rowNumbers = cells.map(({ y }) => y);
    const x = Math.min(...columns);
    const y = Math.min(...rowNumbers);
    return region(id, x, y, Math.max(...columns) - x + 1, Math.max(...rowNumbers) - y + 1, clues[id]);
  }),
}));

export const RAINBOW_LEVELS: readonly RainbowLevel[] = [
  { kind: "rainbow", id: 1, title: "Dua Tetangga", hint: "Petak yang berbagi sisi harus beda warna.", colors: ["red", "blue"], regions: [region("A", 0, 0, 1, 1, "blue"), region("B", 1, 0)] },
  { kind: "rainbow", id: 2, title: "Empat Petak", hint: "Petak yang hanya bertemu di pojok boleh sama warna.", colors: ["red", "blue"], regions: [region("A", 0, 0, 1, 1, "blue"), region("B", 1, 0), region("C", 0, 1), region("D", 1, 1)] },
  { kind: "rainbow", id: 3, title: "Jalur Tiga Warna", hint: "Setiap petak berbagi sisi dengan dua petak lain.", colors: ["red", "yellow", "blue"], regions: [region("A", 0, 0, 2, 1, "blue"), region("B", 0, 1), region("C", 1, 1)] },
  { kind: "rainbow", id: 4, title: "Petak Bergembok", hint: "Lihat warna A dan D sebelum mewarnai petak kosong.", colors: ["red", "blue"], regions: [region("A", 0, 0, 1, 1, "red"), region("B", 1, 0), region("C", 0, 1), region("D", 1, 1, 1, 1, "red")] },
  { kind: "rainbow", id: 5, title: "Peta Lima Petak", hint: "Petak besar bisa berbagi sisi dengan beberapa petak sekaligus.", colors: ["red", "yellow", "blue"], regions: [
    region("A", 0, 0, 2, 1, "red"), region("B", 2, 0, 1, 2, "blue"), region("C", 0, 1), region("D", 1, 1), region("E", 0, 2, 3),
  ] },
  ...paidMaps,
];
