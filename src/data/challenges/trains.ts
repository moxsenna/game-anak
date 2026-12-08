import type { TrainsLevel } from "@/lib/challenge-rules";

const cat = { id: "cat", label: "Kucing", icon: "🐱" };
const rabbit = { id: "rabbit", label: "Kelinci", icon: "🐰" };
const bear = { id: "bear", label: "Beruang", icon: "🐻" };
const fox = { id: "fox", label: "Rubah", icon: "🦊" };
const owl = { id: "owl", label: "Burung hantu", icon: "🦉" };

export const TRAINS_LEVELS: readonly TrainsLevel[] = [
  { kind: "trains", id: 1, title: "Tukar Dua Gerbong", hint: "Samakan urutan gerbong dengan contoh.", cars: [cat, rabbit], target: ["rabbit", "cat"], moveLimit: 1 },
  { kind: "trains", id: 2, title: "Beruang ke Depan", hint: "Geser Beruang ke depan lewat dua kali tukar.", cars: [cat, rabbit, bear], target: ["bear", "cat", "rabbit"], moveLimit: 2 },
  { kind: "trains", id: 3, title: "Balik Urutannya", hint: "Susun tiga gerbong seperti contoh dalam tiga kali tukar.", cars: [cat, rabbit, bear], target: ["bear", "rabbit", "cat"], moveLimit: 3 },
  { kind: "trains", id: 4, title: "Dua Pasang Tertukar", hint: "Lihat gerbong mana saja yang perlu bertukar tempat.", cars: [cat, rabbit, bear, fox], target: ["rabbit", "cat", "fox", "bear"], moveLimit: 2 },
  { kind: "trains", id: 5, title: "Lima Gerbong Pulang", hint: "Rencanakan langkah sebelum menukar gerbong. Kamu punya lima kali tukar.", cars: [cat, rabbit, bear, fox, owl], target: ["owl", "cat", "bear", "rabbit", "fox"], moveLimit: 5 },
];
