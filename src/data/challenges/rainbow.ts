import type { MapColor, MapRegion, RainbowLevel } from "@/lib/challenge-rules";

function region(id: string, x: number, y: number, width = 1, height = 1, fixed?: MapRegion["fixed"]): MapRegion {
  return { id, x, y, width, height, fixed };
}

// Repeated letters form one rectangular region. Dots leave gaps in the map.
type MapLayout = readonly [title: string, rows: readonly string[], clues: Partial<Record<string, MapColor>>, twoColors?: boolean];

const MAPS: readonly MapLayout[] = [
  ["Jalan di Tepi Kebun", ["AABB", "CCDD"], { A: "red" }, true],
  ["Lima Petak di Jalan", ["ABBC", "ADDC", "EEE."], { A: "blue" }],
  ["Lorong Dua Warna", ["AAB", "..C", "EDD"], { A: "red" }, true],
  ["Jendela di Timur", ["ABC", "DDE", "FFG"], { A: "blue", C: "red" }],
  ["Rumah Berselang", ["AAABB", "C.DEE", "FFFEE"], { A: "yellow", D: "red" }],
  ["Pasar Pagi", ["AABCC", "DDBEE", "FFGHH"], { A: "red", C: "blue" }],
  ["Dermaga Panjang", ["AABBB", "CCDDE", "FFGGE"], { A: "blue", E: "red" }],
  ["Tiga Gang Kota", ["AABBB", "CCCDD", "EFFGG"], { A: "red", D: "red" }],
  ["Pulau Berpetak", ["AAB.", "CCBD", "EFGG"], { A: "red", G: "blue" }],
  ["Petak Besar di Tengah", ["ABCD", "EEED", "FGHH"], { A: "blue", F: "blue" }],
  ["Jembatan Tiga Warna", ["AAA.B", "C.DEF", "CGGEF"], { A: "red", B: "yellow", C: "blue" }],
  ["Peta Tepi Sungai", ["ABBCC", "DEEFF", "GGHIJ"], { A: "red", C: "blue", J: "red", D: "yellow" }],
  ["Kampung Bertingkat", ["ABCCD", "EEFFG", "HIJKG"], { B: "red", H: "yellow", G: "blue" }],
  ["Kebun Tiga Baris", ["AABCD", "EFGCD", "EHHII", "JJKKL"], { A: "red", C: "red", L: "red" }],
  ["Taman di Lereng", ["ABCCD", "ABEEF", "GGHHI", "JKLMI"], { A: "red", C: "blue", J: "yellow" }],
  ["Pasar Tiga Gang", ["AAAAB", "CDEFB", "CGH.I", "JJKKL"], { A: "red", F: "blue", J: "blue" }],
  ["Peta dengan Lubang", ["ABBCD", "EE.FD", "GG.HI", "JJKKL"], { A: "yellow", D: "red", K: "blue" }],
  ["Kota di Tepi Danau", ["AABBC", "DEFFC", "DE.HH", "IIJJK"], { A: "yellow", E: "red", K: "yellow" }],
  ["Persimpangan Pelangi", ["ABCCD", "ABEEF", "G.HHF", "IJKLL"], { C: "red", G: "blue", L: "yellow", A: "yellow" }],
  ["Peta Besar Kiko", ["AABCC", "DEBFF", "DE.GH", "IIJKL"], { A: "blue", F: "yellow", I: "blue", L: "red" }],
];

const paidMaps: RainbowLevel[] = MAPS.map(([title, rows, clues, twoColors], index) => ({
  kind: "rainbow",
  id: index + 6,
  title,
  hint: "Lihat semua sisi petak yang disorot. Sudut yang bersentuhan tidak ikut dihitung.",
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
