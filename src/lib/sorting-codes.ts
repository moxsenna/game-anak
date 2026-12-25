import type { ShapeCard, SortingBin, SortingLevel, SortingRule } from "@/data/logic-levels";
import { cardName } from "./sorting-rules";

/**
 * The puzzles of Gudang Bentuk as short codes, so that 200 levels for three ages stay small.
 *
 * Card or rule: one letter per trait, "lmc" = lingkaran merah kecil.
 * Rule of the belt:
 * - `=lm`   all traits must match, `|lm` one is enough, `!l-m` lingkaran except merah, `!-m` everything except merah
 * - `#l,s,*` crates, `*` = Lainnya; `#l,s>c,g` a second choice; `#l,s>c,g;m,u` a second choice for each first crate
 * - `?=lm`, `?|lm`, `?!l-m` the same rules, but the child has to find them from the examples
 * - `~l,s` crates that already hold cards
 * Puzzle: the rule, then the cards, as words. `=l lu sm /=m lm`: a word that starts with "/" changes the rule
 * from the next card on. A card with a digit lies in that crate, one with + or - is an example.
 */
const LETTERS = {
  l: { shape: "lingkaran" }, s: { shape: "segitiga" }, p: { shape: "persegi" }, b: { shape: "bintang" },
  m: { color: "merah" }, u: { color: "biru" }, h: { color: "hijau" }, k: { color: "kuning" },
  c: { size: "kecil" }, d: { size: "sedang" }, g: { size: "besar" },
  o: { pattern: "polos" }, r: { pattern: "bergaris" }, i: { pattern: "bertitik" },
} as const satisfies Record<string, Partial<ShapeCard>>;

export type Letter = keyof typeof LETTERS;

export const readTraits = (code: string) => Object.assign({}, ...[...code].map((letter) => LETTERS[letter as Letter])) as Partial<ShapeCard>;
const readCard = (code: string) => readTraits(code) as ShapeCard;

function readBins(code: string): SortingBin[] {
  return code.split(",").map((traits) => {
    const rule = traits === "*" ? {} : readTraits(traits);
    const name = cardName(rule) || "lainnya";
    return { label: name.charAt(0).toUpperCase() + name.slice(1), rule };
  });
}

export function readRule(code: string): SortingRule {
  const [kind, rest] = [code[0], code.slice(1)];
  if (kind === "?") return { ...readRule(rest), mode: "infer", ...(rest[0] === "|" ? { either: true } : {}) };
  if (kind === "#" || kind === "~") {
    const [first, second] = rest.split(">");
    const later = second?.split(";").map(readBins);
    return {
      mode: kind === "~" ? "fix-wrong" : later ? "two-stage" : "three-bins",
      rule: {},
      bins: readBins(first),
      ...(later && (later.length > 1 ? { branchBins: later } : { stageTwoBins: later[0] })),
    };
  }
  const [rule, exclude] = rest.split("-");
  if (kind === "!") return { mode: "not", rule: readTraits(rule), excludeRule: readTraits(exclude) };
  return { mode: kind === "|" ? "or" : rule.length > 1 ? "and" : "binary", rule: readTraits(rule) };
}

type Puzzle = Omit<SortingLevel, "id" | "title" | "hint" | "free" | "ages">;

export function readPuzzle(code: string): Puzzle {
  const [start, ...words] = code.split(" ");
  const cards: ShapeCard[] = [];
  const changes: (SortingRule & { from: number })[] = [];
  const preSorted: { card: ShapeCard; binIndex: number }[] = [];
  const examples: { card: ShapeCard; accepted: boolean }[] = [];
  for (const word of words) {
    const end = word.at(-1)!;
    if (word[0] === "/") changes.push({ ...readRule(word.slice(1)), from: cards.length });
    else if (end === "+" || end === "-") examples.push({ card: readCard(word.slice(0, -1)), accepted: end === "+" });
    else if (/\d/.test(end)) preSorted.push({ card: readCard(word.slice(0, -1)), binIndex: Number(end) });
    else cards.push(readCard(word));
  }
  return {
    ...readRule(start),
    cards: preSorted.length ? preSorted.map(({ card }) => card) : cards,
    ...(changes.length ? { changes } : {}),
    ...(preSorted.length ? { preSorted } : {}),
    ...(examples.length ? { examples } : {}),
  };
}
