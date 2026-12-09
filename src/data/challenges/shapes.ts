import { rotatedPiece, type ShapesLevel } from "../../lib/challenge-rules";

const corner = { label: "Keping siku", grid: ["#.", "##"] };
const square = { label: "Keping persegi", grid: ["##", "##"] };
const pair = { label: "Keping dua petak", grid: ["##"] };
const strip = { label: "Keping tiga petak", grid: ["#", "#", "#"] };

// Each letter marks a complete piece in its solved position.
const MOSAICS = [
  ["Perahu Kecil", ["A.BB", "AABB", ".CCC"]],
  ["Anak Tangga", ["AA...", "ABBB.", ".BCCC"]],
  ["Kincir Kertas", [".AA.", "BAAC", "BBCC", ".B.."]],
  ["Mahkota Kiko", ["A...C", "AA.CC", ".BBC.", ".BB.."]],
  ["Jalan Berkelok", ["AAA.", "..AB", ".BBB", ".CCC", "...C"]],
  ["Jendela Panjang", ["AABB", "A..B", "CDD.", "CCDD"]],
  ["Sepatu Hujan", ["AAB.", "ABB.", "CCB.", "CCDD"]],
  ["Layangan Miring", ["..A..", ".AAB.", ".CABD", ".CBBD", ".CC.."]],
  ["Gapura Hutan", ["AABBB", "A...B", "C...D", "CC.DD"]],
  ["Pulau Berundak", ["AA...", ".AB..", ".ABB.", "..CBC", "..CCC"]],
  ["Jembatan Berlubang", ["AABB.", "A.BBC", "AA.CC", "..DDC", "..DD."]],
  ["Teropong Bintang", [".AA..", "BBAC.", ".BBCC", "..DDC", "...D."]],
  ["Ikan dengan Sirip", ["..A..", ".AA..", "BBAAC", ".BDCC", ".DDC."]],
  ["Tenda Pesta", ["..A..", ".AAB.", "AABBB", "CC.DD", "C...D"]],
  ["Bebek Mandi", ["...BB", "...B.", ".AAC.", "AAACC", ".DDC."]],
  ["Bunga Lima Warna", ["..A..", ".AABB", "CCAAB", ".CDDB", "..DE.", "..EE."]],
  ["Kereta Mini", ["...AA", ".BCAA", "BBCC.", "DBCCE", "DDEEE"]],
  ["Robot Penjaga", [".AAA.", ".ABA.", "CCBDD", "C.B.D", "..EEE", "..E.."]],
  ["Istana Bintang", ["A.B.C", "AABCC", "ADBDC", ".DDD.", ".E.E.", ".EEE."]],
  ["Benteng Kiko", ["AA.BB", "A...B", "ACDBB", ".CD..", "CCDDD", ".EEEE"]],
] as const;

const paidMosaics: ShapesLevel[] = MOSAICS.map(([title, layout], index) => {
  const letters = [...new Set(layout.join("").replaceAll(".", ""))].sort();
  const pieces = letters.map((letter, position) => {
    const solved = layout.map((row) => row.replaceAll(/./g, (cell) => cell === letter ? "#" : "."));
    const cells = rotatedPiece(solved, (index + position + 1) % 4);
    const width = 1 + Math.max(...cells.map(({ x }) => x));
    const height = 1 + Math.max(...cells.map(({ y }) => y));
    return {
      label: `Keping ${position + 1}`,
      grid: Array.from({ length: height }, (_, y) =>
        Array.from({ length: width }, (_, x) => cells.some((cell) => cell.x === x && cell.y === y) ? "#" : ".").join("")),
    };
  });
  return {
    kind: "shapes",
    id: index + 6,
    title,
    hint: index < 10
      ? "Mulai dari sudut cetakan. Putar keping sampai sisinya pas."
      : "Perhatikan lekukan atau lubang. Uji tempat untuk keping terbesar terlebih dahulu.",
    target: layout.map((row) => row.replace(/[A-Z]/g, "#")),
    pieces,
  };
});

export const SHAPES_LEVELS: readonly ShapesLevel[] = [
  { kind: "shapes", id: 1, title: "Putar Si Siku", hint: "Putar keping siku agar pas dengan cetakan.", target: ["##", "#."], pieces: [corner] },
  { kind: "shapes", id: 2, title: "Isi Kotak Panjang", hint: "Isi cetakan dengan satu keping persegi dan satu keping dua petak.", target: ["###", "###"], pieces: [square, pair] },
  { kind: "shapes", id: 3, title: "Tangga Lima Petak", hint: "Cari tempat untuk keping siku agar tersisa ruang untuk keping pendek.", target: ["###", "##."], pieces: [corner, pair] },
  { kind: "shapes", id: 4, title: "Jendela Berlubang", hint: "Isi semua petak cetakan. Biarkan lubang di tengah tetap kosong.", target: ["###", "#.#", "###"], pieces: [corner, pair, strip] },
  { kind: "shapes", id: 5, title: "Cetakan Berundak", hint: "Susun tiga keping sampai jejak cetakan tertutup seluruhnya.", target: ["###.", "####", ".###"], pieces: [square, corner, strip] },
  ...paidMosaics,
];
