import type { TrainsLevel } from "@/lib/challenge-rules";

const cat = { id: "cat", label: "Kucing", icon: "🐱" };
const rabbit = { id: "rabbit", label: "Kelinci", icon: "🐰" };
const bear = { id: "bear", label: "Beruang", icon: "🐻" };
const fox = { id: "fox", label: "Rubah", icon: "🦊" };
const owl = { id: "owl", label: "Burung hantu", icon: "🦉" };
const frog = { id: "frog", label: "Katak", icon: "🐸" };
const turtle = { id: "turtle", label: "Kura-kura", icon: "🐢" };

const passengers = [cat, rabbit, bear, fox, owl, frog, turtle];
const ROUTES = [
  ["Rubah Lewat Tengah", "01324", "03142"],
  ["Saling Menyusul", "21340", "42013"],
  ["Beruang di Tengah", "04231", "13240"],
  ["Stasiun Hutan", "23140", "04213"],
  ["Dari Belakang ke Depan", "12340", "04132"],
  ["Katak Naik Kereta", "015234", "510423"],
  ["Gerbong Silang", "041235", "104352"],
  ["Kereta Pasar", "234501", "451023"],
  ["Bergantian ke Depan", "340512", "053241"],
  ["Putar Arah di Stasiun", "450123", "321054"],
  ["Kura-kura Ikut", "0123645", "6021345"],
  ["Dua Gerbong Baru", "5126034", "6512043"],
  ["Antrean Tepi Danau", "0431265", "1025643"],
  ["Hentian Kampung", "2103546", "5342106"],
  ["Jalur Menanjak", "6051432", "3240516"],
  ["Kereta Seberang Hutan", "2430615", "5061342"],
  ["Berangkat dari Ujung", "6135420", "2045316"],
  ["Satu Per Satu", "3501624", "6412035"],
  ["Semua Pindah Jalur", "1654023", "3204561"],
  ["Kereta Terakhir Kiko", "0426153", "3516240"],
] as const;

const paidRoutes: TrainsLevel[] = ROUTES.map(([title, start, finish], index) => {
  const cars = Array.from(start, (position) => passengers[Number(position)]);
  const target = Array.from(finish, (position) => passengers[Number(position)].id);
  // Every adjacent swap can remove at most one pair that is in the wrong order.
  const ranks = cars.map(({ id }) => target.indexOf(id));
  const moveLimit = ranks.reduce((sum, rank, position) =>
    sum + ranks.slice(position + 1).filter((next) => next < rank).length, 0);

  // Alternates between the ends, so neighbouring levels need a fresh look.
  const fromLeft = index % 3 !== 0;
  const isMisplaced = (id: string, position: number) => cars[position].id !== id;
  const misplaced = fromLeft ? target.findIndex(isMisplaced) : target.findLastIndex(isMisplaced);
  const next = passengers.find(({ id }) => id === target[misplaced])!.label;

  return {
    kind: "trains",
    id: index + 6,
    title,
    hint: `Mulai dari ${fromLeft ? "kiri" : "kanan"}. Geser ${next} ke tempat nomor ${misplaced + 1}. Kamu punya ${moveLimit} kali tukar.`,
    cars,
    target,
    moveLimit,
  };
});

export const TRAINS_LEVELS: readonly TrainsLevel[] = [
  { kind: "trains", id: 1, title: "Tukar Dua Gerbong", hint: "Samakan urutan gerbong dengan contoh.", cars: [cat, rabbit], target: ["rabbit", "cat"], moveLimit: 1 },
  { kind: "trains", id: 2, title: "Beruang ke Depan", hint: "Geser Beruang ke depan lewat dua kali tukar.", cars: [cat, rabbit, bear], target: ["bear", "cat", "rabbit"], moveLimit: 2 },
  { kind: "trains", id: 3, title: "Balik Urutannya", hint: "Susun tiga gerbong seperti contoh dalam tiga kali tukar.", cars: [cat, rabbit, bear], target: ["bear", "rabbit", "cat"], moveLimit: 3 },
  { kind: "trains", id: 4, title: "Dua Pasang Tertukar", hint: "Lihat gerbong mana saja yang perlu bertukar tempat.", cars: [cat, rabbit, bear, fox], target: ["rabbit", "cat", "fox", "bear"], moveLimit: 2 },
  { kind: "trains", id: 5, title: "Lima Gerbong Pulang", hint: "Rencanakan langkah sebelum menukar gerbong. Kamu punya lima kali tukar.", cars: [cat, rabbit, bear, fox, owl], target: ["owl", "cat", "bear", "rabbit", "fox"], moveLimit: 5 },
  ...paidRoutes,
];
