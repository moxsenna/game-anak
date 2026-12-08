import type { DetectiveLevel } from "@/lib/challenge-rules";

const cat = { id: "cat", label: "Kucing", icon: "🐱" };
const rabbit = { id: "rabbit", label: "Kelinci", icon: "🐰" };
const bear = { id: "bear", label: "Beruang", icon: "🐻" };
const fox = { id: "fox", label: "Rubah", icon: "🦊" };
const ball = { id: "ball", label: "Bola", icon: "⚽" };
const apple = { id: "apple", label: "Apel", icon: "🍎" };
const carrot = { id: "carrot", label: "Wortel", icon: "🥕" };
const book = { id: "book", label: "Buku", icon: "📕" };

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
];
