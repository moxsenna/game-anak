import type { AgeGroup } from "./age-group";
import type { ChallengeLevel } from "./challenge-rules";

export type MachineShape = "daun" | "bintang" | "bulan" | "bunga";
export type MachineTrait = MachineShape | "garis" | "titik";
export type MachineSignal = "lampu" | "bel" | "balon";

export interface MachineCard {
  id: string;
  traits: readonly MachineTrait[];
}

export interface MachineRule {
  /** The card needs all of these, or one of them with `match: "any"`. */
  traits: readonly MachineTrait[];
  /** The card may not have this. */
  without?: MachineTrait;
  signal: MachineSignal;
  match?: "any";
}

/** What runs through the changing machines: a few equal pictures, big or small. */
export interface MachineToy {
  shape: MachineShape;
  big: boolean;
  count: number;
}

/** What a changing machine looks at before it does anything. */
export type ToyTest = { shape: MachineShape } | { big: boolean } | { min: number };

export type MachineChange = (
  | { kind: "add"; by: number }
  | { kind: "double" }
  | { kind: "size" }
  | { kind: "shape"; to: MachineShape }
) & { only?: ToyTest };

export type MachineTask =
  | { direction: "predict"; card: MachineCard; options: readonly (readonly MachineSignal[])[] }
  | { direction: "reverse"; result: readonly MachineSignal[]; options: readonly MachineCard[] }
  /** The toy goes through every step. What comes out? */
  | { direction: "change"; toy: MachineToy; steps: readonly MachineChange[]; options: readonly MachineToy[] }
  /** One of the guesses is built in. Trying cards shows which. */
  | { direction: "secret"; tests: readonly MachineCard[]; guesses: readonly MachineRule[]; secret: number; /** Cards that may be tried. */ tries?: number }
  /** Put blocks in the empty places so that the toy comes out as the goal. Every block can be used once. */
  | { direction: "program"; toy: MachineToy; goal: MachineToy; blocks: readonly MachineChange[]; slots: number };

export interface MachinePuzzle {
  rules: readonly MachineRule[];
  task: MachineTask;
}

export interface MachineLevel extends ChallengeLevel, MachinePuzzle {
  kind: "machine";
  ages?: Partial<Record<AgeGroup, MachinePuzzle>>;
}

export function ruleFits({ traits, without, match }: MachineRule, card: MachineCard): boolean {
  if (without && card.traits.includes(without)) return false;
  const hasTrait = (trait: MachineTrait) => card.traits.includes(trait);
  return match === "any" ? traits.some(hasTrait) : traits.every(hasTrait);
}

export function machineResult(rules: readonly MachineRule[], card: MachineCard): MachineSignal[] {
  return [...new Set(rules.filter((rule) => ruleFits(rule, card)).map(({ signal }) => signal))];
}

export function sameSignals(a: readonly MachineSignal[], b: readonly MachineSignal[]) {
  return a.length === b.length && a.every((signal) => b.includes(signal));
}

export const sameToy = (a: MachineToy, b: MachineToy) => a.shape === b.shape && a.big === b.big && a.count === b.count;

export function toyPasses(toy: MachineToy, test: ToyTest | undefined): boolean {
  if (!test) return true;
  if ("shape" in test) return toy.shape === test.shape;
  return "big" in test ? toy.big === test.big : toy.count >= test.min;
}

export function changeToy(toy: MachineToy, change: MachineChange): MachineToy {
  if (!toyPasses(toy, change.only)) return toy;
  switch (change.kind) {
    case "add": return { ...toy, count: Math.max(1, toy.count + change.by) };
    case "double": return { ...toy, count: toy.count * 2 };
    case "size": return { ...toy, big: !toy.big };
    case "shape": return { ...toy, shape: change.to };
  }
}

/** The toy at the start and after every step. */
export function runChanges(toy: MachineToy, steps: readonly MachineChange[]): MachineToy[] {
  return steps.reduce<MachineToy[]>((toys, step) => [...toys, changeToy(toys.at(-1)!, step)], [toy]);
}

/** Every way to fill the places, as block numbers in order. */
export function programs(blocks: readonly unknown[], slots: number): number[][] {
  if (slots === 0) return [[]];
  return programs(blocks, slots - 1).flatMap((start) => blocks.flatMap((_, block) => start.includes(block) ? [] : [[...start, block]]));
}

type Program = Extract<MachineTask, { direction: "program" }>;
export const runProgram = ({ toy, blocks }: Pick<Program, "toy" | "blocks">, order: readonly number[]) => runChanges(toy, order.map((block) => blocks[block]));
export const solvePrograms = (task: Program) => programs(task.blocks, task.slots).filter((order) => sameToy(runProgram(task, order).at(-1)!, task.goal));

type Secret = Extract<MachineTask, { direction: "secret" }>;

/** The guesses that agree with everything the tried cards have shown. */
export function guessesLeft({ guesses, tests, secret }: Secret, tried: readonly number[]): number[] {
  return guesses.flatMap((guess, index) => tried.every((test) => ruleFits(guess, tests[test]) === ruleFits(guesses[secret], tests[test])) ? [index] : []);
}

/** The cards that are enough to be sure, as few as possible. Null when the cards cannot tell the guesses apart. */
export function proofCards(task: Secret): number[] | null {
  for (let size = 1; size <= task.tests.length; size++) {
    const found = programs(task.tests, size).find((tried) => guessesLeft(task, tried).length === 1);
    if (found) return found;
  }
  return null;
}
