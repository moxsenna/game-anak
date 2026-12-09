import type { DetectiveLevel } from "@/lib/challenge-rules";

const cat = { id: "cat", label: "Kucing", icon: "🐱" };
const rabbit = { id: "rabbit", label: "Kelinci", icon: "🐰" };
const bear = { id: "bear", label: "Beruang", icon: "🐻" };
const fox = { id: "fox", label: "Rubah", icon: "🦊" };
const owl = { id: "owl", label: "Burung hantu", icon: "🦉" };
const ball = { id: "ball", label: "Bola", icon: "⚽" };
const apple = { id: "apple", label: "Apel", icon: "🍎" };
const carrot = { id: "carrot", label: "Wortel", icon: "🥕" };
const book = { id: "book", label: "Buku", icon: "📕" };
const kite = { id: "kite", label: "Layang-layang", icon: "🪁" };

const partyAnimals = [cat, rabbit, bear, fox, owl];
const partyGifts = [ball, apple, carrot, book, kite];
const CASES = [
  ["Piknik di Hutan", "2031"],
  ["Hadiah dari Keranjang", "3102"],
  ["Pesta di Bawah Pohon", "1320"],
  ["Kejutan di Tepi Sungai", "3012"],
  ["Bingkisan Empat Sahabat", "0213"],
  ["Petunjuk di Balik Pita", "2130"],
  ["Pesta Kebun", "1203"],
  ["Meja Bingkisan", "0321"],
  ["Hadiah di Balik Daun", "2310"],
  ["Teka-teki Kotak Kayu", "1032"],
  ["Lima Tamu di Rumah Kiko", "43021"],
  ["Kotak Pesta Burung Hantu", "12430"],
  ["Piknik Lima Sahabat", "30214"],
  ["Bingkisan Pasar Hutan", "21403"],
  ["Paket di Tepi Danau", "04132"],
  ["Jejak Lima Hadiah", "42013"],
  ["Karnaval Hutan", "14302"],
  ["Siapa Membawa Apa?", "31420"],
  ["Meja Pesta Terakhir", "20143"],
  ["Kasus Besar Detektif Kiko", "03241"],
] as const;

const paidCases: DetectiveLevel[] = CASES.map(([title, solution], index) => {
  const count = solution.length;
  const animals = index % 2 ? partyAnimals.slice(0, count).reverse() : partyAnimals.slice(-count);
  const gifts = (count === 5 ? partyGifts : index % 2 ? partyGifts.slice(1) : partyGifts.slice(0, count));
  const assigned = Array.from(solution, (position) => gifts[Number(position)]);
  const hasDirectClue = index < 5 || (index >= 10 && index < 15);
  // Each successive clue group leaves one possible gift after the previous assignments.
  const clues = animals.flatMap((animal, position) => position === 0 && hasDirectClue
    ? [{ animal: animal.id, gift: assigned[0].id }]
    : assigned.slice(position + 1).map((gift) => ({ animal: animal.id, gift: gift.id, excludes: true })));

  return {
    kind: "detective",
    id: index + 6,
    title,
    hint: hasDirectClue
      ? "Pasang hadiah yang sudah pasti. Setelah itu, cari hewan yang hanya punya satu pilihan tersisa."
      : "Temukan hewan yang disebut paling sering. Coret pilihan yang dilarang atau sudah dipakai.",
    animals,
    gifts,
    clues: index % 2 ? clues.reverse() : clues,
  };
});

export const DETECTIVE_LEVELS: readonly DetectiveLevel[] = [
  { kind: "detective", id: 1, title: "Dua Hadiah", hint: "Pilih satu hadiah berbeda untuk tiap hewan.", animals: [cat, rabbit], gifts: [apple, ball], clues: [
    { animal: "cat", gift: "ball" },
  ] },
  { kind: "detective", id: 2, title: "Siapa Dapat Apel?", hint: "Baca petunjuk, lalu pilih hadiah tiap hewan.", animals: [bear, fox], gifts: [apple, book], clues: [
    { animal: "fox", gift: "apple", excludes: true },
  ] },
  { kind: "detective", id: 3, title: "Pesta Tiga Teman", hint: "Gunakan kedua petunjuk untuk membagikan hadiah.", animals: [cat, rabbit, bear], gifts: [carrot, apple, ball], clues: [
    { animal: "cat", gift: "ball" }, { animal: "rabbit", gift: "carrot", excludes: true },
  ] },
  { kind: "detective", id: 4, title: "Petunjuk Tanpa Nama Hadiah", hint: "Coret dalam pikiranmu hadiah yang tidak cocok.", animals: [fox, bear, rabbit], gifts: [apple, book, carrot], clues: [
    { animal: "fox", gift: "carrot", excludes: true }, { animal: "fox", gift: "apple", excludes: true },
    { animal: "bear", gift: "carrot", excludes: true },
  ] },
  { kind: "detective", id: 5, title: "Empat Hadiah Tertukar", hint: "Mulai dari petunjuk yang langsung memberi tahu hadiahnya.", animals: [cat, fox, rabbit, bear], gifts: [book, ball, carrot, apple], clues: [
    { animal: "bear", gift: "book" }, { animal: "cat", gift: "carrot", excludes: true },
    { animal: "cat", gift: "ball", excludes: true }, { animal: "rabbit", gift: "ball", excludes: true },
  ] },
  ...paidCases,
];
