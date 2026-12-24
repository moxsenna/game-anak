import { rotatedPiece, type ShapesLevel } from "../../lib/challenge-rules";

const corner = { label: "Keping siku", grid: ["#.", "##"] };
const square = { label: "Keping persegi", grid: ["##", "##"] };
const pair = { label: "Keping dua petak", grid: ["##"] };
const strip = { label: "Keping tiga petak", grid: ["#", "#", "#"] };

// Title, hint, and layout. Each letter marks a complete piece in its solved position.
// Other solutions can exist, so a hint must hold for all of them.
const MOSAICS = [
  ["Perahu Kecil", "Cari tempat untuk keping persegi dulu. Keping lurus mengisi baris paling bawah.", ["A.BB", "AABB", ".CCC"]],
  ["Anak Tangga", "Keping lurus pas di anak tangga paling bawah. Dua keping lain mengisi tangga di atasnya.", ["AA...", "ABBB.", ".BCCC"]],
  ["Kincir Kertas", "Ujung bawah kincir hanya satu petak. Keping persegi tidak muat di sana, jadi coba keping lain.", [".AA.", "BAAC", "BBCC", ".B.."]],
  ["Mahkota Kiko", "Keping persegi hanya muat di satu tempat, yaitu di bagian bawah mahkota.", ["A...C", "AA.CC", ".BBC.", ".BB.."]],
  ["Jalan Berkelok", "Ketiga keping mirip huruf L. Satu di atas, satu di tengah, dan satu di bawah.", ["AAA.", "..AB", ".BBB", ".CCC", "...C"]],
  ["Jendela Panjang", "Taruh keping yang berkelok di bagian bawah. Tiga keping siku mengisi sisanya.", ["AABB", "A..B", "CDD.", "CCDD"]],
  ["Sepatu Hujan", "Ujung sepatu menonjol di kanan bawah. Tentukan dulu keping yang mengisinya.", ["AAB.", "ABB.", "CCB.", "CCDD"]],
  ["Layangan Miring", "Puncak layangan hanya satu petak. Keping yang mirip huruf T pas untuk puncaknya.", ["..A..", ".AAB.", ".CABD", ".CBBD", ".CC.."]],
  ["Gapura Hutan", "Keping terbesar menjadi atap gapura. Tiga keping siku mengisi sisanya.", ["AABBB", "A...B", "C...D", "CC.DD"]],
  ["Pulau Berundak", "Keping yang bercelah ada di bawah. Celahnya diisi ujung keping yang berkelok.", ["AA...", ".AB..", ".ABB.", "..CBC", "..CCC"]],
  ["Jembatan Berlubang", "Keping yang bercelah ada di kiri. Celahnya menjadi lubang jembatan, jadi biarkan kosong.", ["AABB.", "A.BBC", "AA.CC", "..DDC", "..DD."]],
  ["Teropong Bintang", "Ujung bawah teropong hanya satu petak. Coba mulai dari ujung itu.", [".AA..", "BBAC.", ".BBCC", "..DDC", "...D."]],
  ["Ikan dengan Sirip", "Keping terbesar mengisi sirip atas ikan. Setelah itu, cocokkan sisi kiri dan kanannya.", ["..A..", ".AA..", "BBAAC", ".BDCC", ".DDC."]],
  ["Tenda Pesta", "Keping terbesar mengisi puncak tenda. Setelah itu, isi kedua kakinya di kiri dan kanan.", ["..A..", ".AAB.", "AABBB", "CC.DD", "C...D"]],
  ["Bebek Mandi", "Kepala bebek ada di kanan atas. Isi bagian sempit itu dulu, baru badannya.", ["...BB", "...B.", ".AAC.", "AAACC", ".DDC."]],
  ["Bunga Lima Warna", "Bunga ini butuh lima keping. Mulai dari puncaknya yang hanya satu petak.", ["..A..", ".AABB", "CCAAB", ".CDDB", "..DE.", "..EE."]],
  ["Kereta Mini", "Cetakan kereta ini besar. Coba mulai dari keping terbesar, lalu isi ruang yang masih kosong.", ["...AA", ".BCAA", "BBCC.", "DBCCE", "DDEEE"]],
  ["Robot Penjaga", "Lengan robot ada di kiri dan kanan. Mulai dari ujung lengan yang hanya satu petak.", [".AAA.", ".ABA.", "CCBDD", "C.B.D", "..EEE", "..E.."]],
  ["Istana Bintang", "Ada lubang kecil di bagian bawah istana. Biarkan kosong, lalu pasang keping di sekelilingnya.", ["A.B.C", "AABCC", "ADBDC", ".DDD.", ".E.E.", ".EEE."]],
  ["Benteng Kiko", "Tantangan akhir Bab 1! Keping lurus menjadi dasar benteng. Bangun dindingnya dari bawah ke atas.", ["AA.BB", "A...B", "ACDBB", ".CD..", "CCDDD", ".EEEE"]],
] as const;

const paidMosaics: ShapesLevel[] = MOSAICS.map(([title, hint, layout], index) => {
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
    hint,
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
