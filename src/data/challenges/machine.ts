import type { MachineCard, MachineLevel, MachineRule } from "@/lib/challenge-rules";

const leaf = { id: "leaf", traits: ["daun"] } as const satisfies MachineCard;
const star = { id: "star", traits: ["bintang"] } as const satisfies MachineCard;
const stripedLeaf = { id: "striped-leaf", traits: ["daun", "garis"] } as const satisfies MachineCard;
const dottedStar = { id: "dotted-star", traits: ["bintang", "titik"] } as const satisfies MachineCard;
const leafLight = { traits: ["daun"], signal: "lampu" } as const satisfies MachineRule;
const stripesBell = { traits: ["garis"], signal: "bel" } as const satisfies MachineRule;
const outputs = [[], ["lampu"], ["bel"], ["lampu", "bel"]] as const;

export const MACHINE_LEVELS: readonly MachineLevel[] = [
  { kind: "machine", id: 1, title: "Nyalakan Lampu", hint: "Lihat kartu masuk dan tebak reaksi mesin.", rules: [leafLight], task: { direction: "predict", card: leaf, options: [[], ["lampu"]] } },
  { kind: "machine", id: 2, title: "Kartu Tanpa Reaksi", hint: "Cek apakah ada aturan yang cocok dengan kartu ini.", rules: [leafLight, stripesBell], task: { direction: "predict", card: star, options: outputs } },
  { kind: "machine", id: 3, title: "Dua Aturan Sekaligus", hint: "Satu kartu bisa memenuhi lebih dari satu aturan.", rules: [leafLight, stripesBell], task: { direction: "predict", card: stripedLeaf, options: outputs } },
  { kind: "machine", id: 4, title: "Kalau Salah Satu Cocok", hint: "Perhatikan bedanya ‘atau’ dan ‘dan’ pada aturan mesin.", rules: [
    { traits: ["daun", "titik"], signal: "lampu", match: "any" }, { traits: ["bintang", "garis"], signal: "bel" },
  ], task: { direction: "predict", card: dottedStar, options: outputs } },
  { kind: "machine", id: 5, title: "Temukan Kartu Masuk", hint: "Pilih kartu yang bisa membuat mesin bereaksi tepat seperti hasil contoh.", rules: [leafLight, stripesBell], task: { direction: "reverse", result: ["lampu", "bel"], options: [dottedStar, leaf, stripedLeaf, star] } },
];
