import type { PatternLevelConfig, PatternToken } from "./game-types";

/**
 * Finds the rule behind a complete row of pieces. The generator, the difficulty and the hints all use it,
 * so they agree about what the child has to discover.
 */
export type PatternRule =
  | { kind: "repeat"; unit: PatternToken[] }
  /** One piece comes back after a group that gets one piece longer every time: 🍎🍌🍎🍎🍌🍎🍎🍎. */
  | { kind: "growing"; many: PatternToken; one: PatternToken }
  /** The same steps over and over: +2, or +4 and −1. */
  | { kind: "steps"; steps: number[] }
  | { kind: "double" }
  /** Every step is `change` more than the step before. */
  | { kind: "widening"; steps: number[]; change: number }
  /** Two rows of numbers that take turns. */
  | { kind: "interleaved"; steps: [number, number] }
  /** Every number is the sum of the two before it. */
  | { kind: "add-previous" }
  /** A colour row and a shape row at the same time. */
  | { kind: "traits"; colors: string[]; shapes: string[] };

const isNumbers = (row: readonly PatternToken[]): row is number[] => row.every((token) => typeof token === "number");

/** Colour and shape of a two-trait piece such as "🔴▲". */
export function splitTraits(token: PatternToken): [color: string, shape: string] | undefined {
  const [color, shape, rest] = Array.from(String(token));
  return rest === undefined && "🔴🔵🟢🟡".includes(color) && shape && "▲●■★".includes(shape) ? [color, shape] : undefined;
}

/** The shortest group that repeats. It must be seen in full, and then again for at least half and two pieces. */
function findUnit<Item>(row: readonly Item[]): Item[] | undefined {
  for (let length = 1; length + Math.max(2, Math.ceil(length / 2)) <= row.length; length++) {
    if (row.every((item, index) => index < length || item === row[index - length])) return row.slice(0, length);
  }
  return undefined;
}

function findGrowing(row: readonly PatternToken[]): PatternRule | undefined {
  if (row.length < 7) return undefined;
  for (const start of [1, 2]) {
    const [many, one] = [row[0], row[start]];
    const expected: PatternToken[] = [];
    for (let group = start; expected.length < row.length; group++) expected.push(...Array<PatternToken>(group).fill(many), one);
    if (many !== one && row.every((token, index) => token === expected[index])) return { kind: "growing", many, one };
  }
  return undefined;
}

export function findRules(row: readonly PatternToken[]): PatternRule[] {
  const rules: PatternRule[] = [];
  if (isNumbers(row)) {
    const steps = row.slice(1).map((value, index) => value - row[index]);
    const unit = findUnit(steps);
    if (unit && unit.length <= 3) rules.push({ kind: "steps", steps: unit });
    if (row.length >= 4) {
      if (row[0] > 0 && row.every((value, index) => index === 0 || value === 2 * row[index - 1])) rules.push({ kind: "double" });
      const changes = steps.slice(1).map((step, index) => step - steps[index]);
      if (changes[0] !== 0 && changes.every((change) => change === changes[0])) rules.push({ kind: "widening", steps, change: changes[0] });
      if (row.length >= 5 && row.every((value, index) => index < 2 || value === row[index - 1] + row[index - 2])) rules.push({ kind: "add-previous" });
    }
    const skips = row.slice(2).map((value, index) => value - row[index]);
    if (row.length >= 6 && skips.every((skip, index) => index < 2 || skip === skips[index - 2]) && skips[0] !== skips[1]) {
      rules.push({ kind: "interleaved", steps: [skips[0], skips[1]] });
    }
    return rules;
  }
  const traits = row.map(splitTraits);
  if (traits.every((pair) => pair !== undefined)) {
    const colors = findUnit(traits.map(([color]) => color));
    const shapes = findUnit(traits.map(([, shape]) => shape));
    return colors && shapes ? [{ kind: "traits", colors, shapes }] : [];
  }
  const unit = findUnit(row);
  if (unit) rules.push({ kind: "repeat", unit });
  const growing = findGrowing(row);
  if (growing) rules.push(growing);
  return rules;
}

/** How much there is to discover. A plain AB row or counting by one is 1. */
export function ruleEffort(rule: PatternRule): number {
  const unitEffort = (unit: readonly unknown[]) => {
    const changes = unit.filter((item, index) => index > 0 && item !== unit[index - 1]).length;
    return unit.length === 1 ? 0.2 : 0.35 * unit.length + 0.25 * new Set(unit).size + 0.1 * changes - 0.3;
  };
  const stepEffort = (step: number) => 0.3 * Math.log2(1 + Math.abs(step)) + (step < 0 ? 0.35 : 0) + ([1, 2, 5, 10].includes(Math.abs(step)) ? 0 : 0.25);
  switch (rule.kind) {
    case "repeat": return unitEffort(rule.unit);
    case "growing": return 3;
    case "steps": return 0.7 + rule.steps.reduce((total, step) => total + stepEffort(step), 0) + (rule.steps.length - 1) * 0.9;
    case "double": return 2.6;
    case "widening": return 2.6 + stepEffort(rule.change) + 0.2 * stepEffort(rule.steps.at(-1)!);
    case "interleaved": return 2.8 + stepEffort(rule.steps[0]) + stepEffort(rule.steps[1]);
    case "add-previous": return 4;
    case "traits": return unitEffort(rule.colors) + unitEffort(rule.shapes) + (rule.colors.length === rule.shapes.length ? 0 : 0.5);
  }
}

/** The easiest rule that explains the row. */
export function findRule(row: readonly PatternToken[]): PatternRule | undefined {
  return findRules(row).sort((a, b) => ruleEffort(a) - ruleEffort(b))[0];
}

/** The same row read in a mirror: the middle piece, if there is one, has no partner. */
export function isMirror(row: readonly PatternToken[], add = 0): boolean {
  const half = Math.floor(row.length / 2);
  return row.slice(0, half).every((token, index) => {
    const partner = row[row.length - 1 - index];
    return typeof token === "number" && typeof partner === "number" ? partner === token + add : add === 0 && partner === token;
  });
}

export const levelAnswers = ({ answers, answer }: Pick<PatternLevelConfig, "answers" | "answer">) => answers ?? [answer];

/** The row with every gap filled and the wrong piece replaced. */
export function completeRow({ sequence, wrongIndex, answers, answer }: Pick<PatternLevelConfig, "wrongIndex" | "answers" | "answer"> & { sequence: readonly (PatternToken | null)[] }): PatternToken[] {
  const pieces = [...levelAnswers({ answers, answer })];
  return sequence.map((token, index) => index === wrongIndex ? answer : token ?? pieces.shift()!);
}

const signed = (step: number) => `${step < 0 ? "−" : "+"}${Math.abs(step)}`;

/** "+2", or "+4, −1". */
export const writeSteps = (steps: readonly number[]) => steps.map(signed).join(", ");
