import type { MachineChange, MachineRule, MachineSignal, MachineToy, MachineTrait, ToyTest } from "./machine-rules";

/** The same words on the machine, in the hints and in what Kiko reads out. */
export const TRAIT_WORDS: Record<MachineTrait, string> = { daun: "daun", bintang: "bintang", bulan: "bulan", bunga: "bunga", garis: "garis", titik: "titik" };
export const SIGNAL_WORDS: Record<MachineSignal, string> = { lampu: "lampu menyala", bel: "bel berbunyi", balon: "balon terbang" };

const list = (items: readonly string[], last = "dan") => items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1)}`;

export const describeTraits = (traits: readonly MachineTrait[]) => list(traits.map((trait) => TRAIT_WORDS[trait]));
export const describeSignals = (signals: readonly MachineSignal[]) => list(signals.map((signal) => SIGNAL_WORDS[signal])) || "tidak ada reaksi";
export const describeToy = ({ shape, big, count }: MachineToy) => `${count} ${TRAIT_WORDS[shape]} ${big ? "besar" : "kecil"}`;

/** "daun atau garis", "daun dan bukan titik". */
export function describeWhen({ traits, without, match }: MachineRule) {
  const wanted = list(traits.map((trait) => TRAIT_WORDS[trait]), match === "any" ? "atau" : "dan");
  return without ? `${wanted ? `${wanted} dan ` : ""}bukan ${TRAIT_WORDS[without]}` : wanted;
}

export const describeTest = (test: ToyTest) =>
  "shape" in test ? TRAIT_WORDS[test.shape] : "big" in test ? test.big ? "besar" : "kecil" : `${test.min} atau lebih`;

export function describeChange(change: MachineChange) {
  const what = change.kind === "add" ? change.by > 0 ? `tambah ${change.by}` : `kurangi ${-change.by}`
    : change.kind === "double" ? "jadi dua kali lipat"
    : change.kind === "size" ? "tukar besar dan kecil"
    : `ubah jadi ${TRAIT_WORDS[change.to]}`;
  return change.only ? `kalau ${describeTest(change.only)}, ${what}` : what;
}
