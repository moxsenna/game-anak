import type { ShapeCard, SortingBin, SortingLevel, SortingRule } from "@/data/logic-levels";

const AXIS = { shape: "bentuk", color: "warna", size: "ukuran", pattern: "corak" };
type Traits = Partial<ShapeCard>;
const TRAITS = Object.keys(AXIS) as (keyof ShapeCard)[];

/** The traits that a rule or card names. */
export const traitsOf = (rule: Traits = {}) => TRAITS.filter((trait) => rule[trait] !== undefined);

/** "lingkaran merah kecil bergaris" */
export const cardName = ({ shape, color, size, pattern }: Traits) => [shape, color, size, pattern].filter(Boolean).join(" ");

export const matchesRule = (card: ShapeCard, rule: Traits) => traitsOf(rule).every((trait) => card[trait] === rule[trait]);

/** The right answer for the levels that ask "Ya" or "Tidak". */
export function isAccepted({ mode, rule, excludeRule, either }: SortingRule, card: ShapeCard) {
  if (mode === "or" || either) return traitsOf(rule).some((trait) => card[trait] === rule[trait]);
  return matchesRule(card, rule) && !(excludeRule && matchesRule(card, excludeRule));
}

/** The rule that holds when card number `index` (counted from 0) comes in. */
export function ruleAt(level: SortingLevel, index: number): SortingRule {
  return level.changes?.findLast(({ from }) => from <= index) ?? level;
}

/** Which crate a card belongs in. "Lainnya" stands last, so it only gets what fits nowhere else. */
export const crateFor = (bins: readonly SortingBin[], card: ShapeCard) => bins.findIndex(({ rule }) => matchesRule(card, rule));

/** The crates of the second choice, when there is one. */
export function secondBins({ bins, stageTwoBins, branchBins }: SortingRule, first: number): readonly SortingBin[] | undefined {
  return bins?.length ? branchBins?.[first] ?? stageTwoBins : undefined;
}

/** What the crates differ in, when that is one single thing. */
export function crateAxis(bins: readonly SortingBin[]) {
  const traits = new Set(bins.flatMap(({ rule }) => traitsOf(rule)));
  return traits.size === 1 ? AXIS[[...traits][0]] : undefined;
}

export function describeRule({ shape, color, size, pattern }: Traits, joiner = " dan ") {
  return [shape && `berbentuk ${shape}`, color && `berwarna ${color}`, size && `berukuran ${size}`, pattern].filter(Boolean).join(joiner);
}

export function yesNoQuestion({ mode, rule, excludeRule }: SortingRule): { question: string; detail?: string } {
  if (mode === "infer") return { question: "Kartu ini boleh masuk?" };
  if (mode === "not" && excludeRule) {
    const welcome = traitsOf(rule).length ? `Kartu yang ${describeRule(rule)} boleh masuk` : "Semua kartu boleh masuk";
    return { question: "Kartu ini boleh masuk?", detail: `${welcome}, kecuali yang ${describeRule(excludeRule)}.` };
  }
  return {
    question: `Apakah kartu ini ${describeRule(rule, mode === "or" ? " atau " : " dan ")}?`,
    detail: mode === "or" ? "Cukup satu yang cocok, jawab Ya." : undefined,
  };
}
