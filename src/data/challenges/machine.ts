import type { MachineCard, MachineLevel, MachineRule } from "@/lib/challenge-rules";

const leaf = { id: "leaf", traits: ["daun"] } as const satisfies MachineCard;
const star = { id: "star", traits: ["bintang"] } as const satisfies MachineCard;
const stripedLeaf = { id: "striped-leaf", traits: ["daun", "garis"] } as const satisfies MachineCard;
const dottedStar = { id: "dotted-star", traits: ["bintang", "titik"] } as const satisfies MachineCard;
const leafLight = { traits: ["daun"], signal: "lampu" } as const satisfies MachineRule;
const stripesBell = { traits: ["garis"], signal: "bel" } as const satisfies MachineRule;
const outputs = [[], ["lampu"], ["bel"], ["lampu", "bel"]] as const;

const dottedLeaf = { id: "dotted-leaf", traits: ["daun", "titik"] } as const satisfies MachineCard;
const stripedStar = { id: "striped-star", traits: ["bintang", "garis"] } as const satisfies MachineCard;
const plainDot = { id: "dot", traits: ["titik"] } as const satisfies MachineCard;
const plainStripe = { id: "stripe", traits: ["garis"] } as const satisfies MachineCard;
const starLight = { traits: ["bintang"], signal: "lampu" } as const satisfies MachineRule;
const dotBell = { traits: ["titik"], signal: "bel" } as const satisfies MachineRule;
const eitherLight = { traits: ["daun", "bintang"], signal: "lampu", match: "any" } as const satisfies MachineRule;
const leafDotLight = { traits: ["daun", "titik"], signal: "lampu" } as const satisfies MachineRule;
const starStripeBell = { traits: ["bintang", "garis"], signal: "bel" } as const satisfies MachineRule;
const starDotBell = { traits: ["bintang", "titik"], signal: "bel" } as const satisfies MachineRule;
const stripeOrDotBell = { traits: ["garis", "titik"], signal: "bel", match: "any" } as const satisfies MachineRule;

function predict(id: number, title: string, hint: string, card: MachineCard, rules: readonly MachineRule[]): MachineLevel {
  return {
    kind: "machine", id, title, hint, rules,
    task: { direction: "predict", card, options: outputs },
  };
}

function reverse(
  id: number,
  title: string,
  hint: string,
  result: typeof outputs[number],
  options: readonly MachineCard[],
  rules: readonly MachineRule[],
): MachineLevel {
  return {
    kind: "machine", id, title, hint, rules,
    task: { direction: "reverse", result, options },
  };
}

export const MACHINE_LEVELS: readonly MachineLevel[] = [
  { kind: "machine", id: 1, title: "Nyalakan Lampu", hint: "Lihat kartu masuk dan tebak reaksi mesin.", rules: [leafLight], task: { direction: "predict", card: leaf, options: [[], ["lampu"]] } },
  { kind: "machine", id: 2, title: "Kartu Tanpa Reaksi", hint: "Cek apakah ada aturan yang cocok dengan kartu ini.", rules: [leafLight, stripesBell], task: { direction: "predict", card: star, options: outputs } },
  { kind: "machine", id: 3, title: "Dua Aturan Sekaligus", hint: "Satu kartu bisa memenuhi lebih dari satu aturan.", rules: [leafLight, stripesBell], task: { direction: "predict", card: stripedLeaf, options: outputs } },
  { kind: "machine", id: 4, title: "Kalau Salah Satu Cocok", hint: "Perhatikan bedanya ‘atau’ dan ‘dan’ pada aturan mesin.", rules: [
    { traits: ["daun", "titik"], signal: "lampu", match: "any" }, { traits: ["bintang", "garis"], signal: "bel" },
  ], task: { direction: "predict", card: dottedStar, options: outputs } },
  { kind: "machine", id: 5, title: "Temukan Kartu Masuk", hint: "Pilih kartu yang bisa membuat mesin bereaksi tepat seperti hasil contoh.", rules: [leafLight, stripesBell], task: { direction: "reverse", result: ["lampu", "bel"], options: [dottedStar, leaf, stripedLeaf, star] } },
  predict(6, "Titik Memanggil Bel", "Kartunya daun bertitik. Aturan mana yang meminta titik?", dottedLeaf, [starLight, dotBell]),
  predict(7, "Daun Tanpa Bel", "Cek aturan belnya. Apakah kartu ini punya garis?", dottedLeaf, [leafLight, stripesBell]),
  reverse(8, "Cari Bunyinya Saja", "Titik membunyikan bel. Pastikan kartunya tidak ikut menyalakan lampu.", ["bel"], [leaf, dottedStar, stripedLeaf, star], [leafLight, dotBell]),
  predict(9, "Dua Syarat untuk Bel", "Bel butuh dua tanda sekaligus. Apakah kartu ini punya keduanya?", stripedStar, [starLight, starStripeBell]),
  reverse(10, "Kartu Paling Sunyi", "Cari kartu yang tidak cocok dengan aturan mana pun.", [], [stripedLeaf, plainDot, star, dottedStar], [eitherLight, stripesBell]),
  predict(11, "Salah Satu Tanda", "Kata atau berarti satu tanda saja sudah cukup.", plainStripe, [eitherLight, stripeOrDotBell]),
  predict(12, "Dua Tanda Wajib", "Kata dan berarti semua tandanya harus ada. Lihat kartunya baik-baik.", leaf, [leafDotLight, stripesBell]),
  reverse(13, "Bel Tanpa Cahaya", "Daun atau bintang pasti menyalakan lampu. Kartu mana yang tidak punya keduanya?", ["bel"], [leaf, plainStripe, stripedStar, dottedLeaf], [eitherLight, stripeOrDotBell]),
  predict(14, "Titik Bukan Garis", "Titik dan garis itu berbeda. Aturan bel meminta yang mana?", dottedStar, [eitherLight, starStripeBell]),
  reverse(15, "Nyalakan Keduanya", "Mulai dari aturan lampu, karena syaratnya paling sulit dipenuhi.", ["lampu", "bel"], [dottedStar, leaf, plainStripe, dottedLeaf], [leafDotLight, stripeOrDotBell]),
  predict(16, "Lampu Cadangan", "Ada dua aturan untuk lampu. Satu yang cocok saja sudah cukup.", stripedStar, [leafDotLight, starLight, stripesBell]),
  predict(17, "Bel Cadangan", "Ada dua aturan untuk bel. Cocokkan tanda di kartu dengan keduanya.", dottedStar, [leafLight, starDotBell, starStripeBell]),
  reverse(18, "Hanya Lampu Boleh Menyala", "Garis atau titik membunyikan bel. Cari kartu yang tidak punya keduanya.", ["lampu"], [dottedLeaf, plainDot, stripedStar, star], [leafDotLight, starLight, stripeOrDotBell]),
  predict(19, "Dua Aturan Bel", "Dua aturan bel boleh cocok bersamaan. Lalu, bagaimana dengan lampunya?", stripedLeaf, [leafDotLight, stripeOrDotBell, stripesBell]),
  reverse(20, "Kode Mesin Sunyi", "Coret kartu yang menyalakan lampu. Lalu coret kartu yang membunyikan bel.", [], [leaf, stripedLeaf, dottedLeaf, dottedStar], [leafDotLight, stripesBell, starDotBell]),
  predict(21, "Empat Aturan Sekaligus", "Ada empat aturan. Baca dari atas dan ingat setiap reaksi yang muncul.", dottedStar, [eitherLight, leafDotLight, starDotBell, starStripeBell]),
  reverse(22, "Petunjuk Lampu Saja", "Lampu boleh menyala, tetapi bel tidak. Cek dua aturan bel dulu.", ["lampu"], [plainDot, stripedLeaf, dottedStar, dottedLeaf], [leafDotLight, stripesBell, starLight, starDotBell]),
  predict(23, "Dua Jalan ke Lampu", "Kartunya hanya daun polos. Aturan mana yang sudah cukup dengan daun saja?", leaf, [leafLight, eitherLight, starDotBell, starStripeBell]),
  reverse(24, "Uji Semua Kartu", "Lampu tidak boleh menyala. Kartu mana yang bukan daun dan bukan bintang?", ["bel"], [plainStripe, stripedStar, leaf, dottedLeaf], [eitherLight, leafDotLight, starStripeBell, stripeOrDotBell]),
  reverse(25, "Mesin Pesta Kiko", "Cari kartu yang menyalakan lampu. Lalu pastikan kartu yang sama membunyikan bel.", ["lampu", "bel"], [star, plainDot, dottedStar, stripedLeaf], [leafDotLight, starLight, starDotBell, starStripeBell]),
];
