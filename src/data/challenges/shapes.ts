import type { ShapesLevel } from "@/lib/challenge-rules";

const corner = { label: "Keping siku", grid: ["#.", "##"] };
const square = { label: "Keping persegi", grid: ["##", "##"] };
const pair = { label: "Keping dua petak", grid: ["##"] };
const strip = { label: "Keping tiga petak", grid: ["#", "#", "#"] };

export const SHAPES_LEVELS: readonly ShapesLevel[] = [
  { kind: "shapes", id: 1, title: "Putar Si Siku", hint: "Putar keping siku agar pas dengan cetakan.", target: ["##", "#."], pieces: [corner] },
  { kind: "shapes", id: 2, title: "Isi Kotak Panjang", hint: "Isi cetakan dengan satu keping persegi dan satu keping dua petak.", target: ["###", "###"], pieces: [square, pair] },
  { kind: "shapes", id: 3, title: "Tangga Lima Petak", hint: "Cari tempat untuk keping siku agar tersisa ruang untuk keping pendek.", target: ["###", "##."], pieces: [corner, pair] },
  { kind: "shapes", id: 4, title: "Jendela Berlubang", hint: "Isi semua petak cetakan. Biarkan lubang di tengah tetap kosong.", target: ["###", "#.#", "###"], pieces: [corner, pair, strip] },
  { kind: "shapes", id: 5, title: "Cetakan Berundak", hint: "Susun tiga keping sampai jejak cetakan tertutup seluruhnya.", target: ["###.", "####", ".###"], pieces: [square, corner, strip] },
];
