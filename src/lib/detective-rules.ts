import type { AgeGroup } from "./age-group";
import type { ChallengeLevel, GameToken } from "./challenge-rules";

/** What a clue says. Animals, gifts and hats are named by id. The street is read from left to right. */
export type DetectiveClue =
  | { kind: "gift"; animal: string; gift: string; excludes?: boolean }
  | { kind: "hat"; animal: string; hat: string; excludes?: boolean }
  /** The animal with this hat got this gift. */
  | { kind: "with"; hat: string; gift: string; excludes?: boolean }
  /** The animal got neither of the two. */
  | { kind: "neither"; animal: string; gifts: readonly string[] }
  /** One of the two is true: one animal and two gifts, or one gift and two animals. */
  | { kind: "either"; animals: readonly string[]; gifts: readonly string[] }
  /** The present of the animal is bigger than the present of the other one. */
  | { kind: "bigger"; animal: string; than: string }
  /** The owner of the gift stands further to the left than the owner of the other gift. */
  | { kind: "left"; gift: string; of: string }
  /** The owner of the gift stands right next to this animal, or next to the owner of this gift. */
  | { kind: "beside"; gift: string; animal?: string; other?: string }
  /** The owner of the gift stands at one of the ends of the street. */
  | { kind: "end"; gift: string };

export interface DetectivePuzzle {
  /** In the order in which they stand in the street. */
  animals: readonly GameToken[];
  /** Boxes go from small to big. */
  gifts: readonly GameToken[];
  hats?: readonly GameToken[];
  clues: readonly DetectiveClue[];
  /** Exactly one of the clues is wrong. */
  lies?: 1;
}

export interface DetectiveLevel extends ChallengeLevel, DetectivePuzzle {
  kind: "detective";
  /** The puzzle for the other ages, see `decodeCase`. */
  ages?: Record<Exclude<AgeGroup, "7-8">, { code: string; hint: string }>;
}

/** Gifts by animal, and hats by `hatKey(animal)`. */
export type Assignments = Readonly<Record<string, string | undefined>>;
export const hatKey = (animal: string) => `${animal}+hat`;

// --- Short codes for the level file ---

const token = (id: string, label: string, icon: string): GameToken => ({ id, label, icon });

const ANIMALS: Record<string, GameToken> = {
  c: token("cat", "Kucing", "🐱"), r: token("rabbit", "Kelinci", "🐰"), b: token("bear", "Beruang", "🐻"),
  f: token("fox", "Rubah", "🦊"), o: token("owl", "Burung hantu", "🦉"), p: token("panda", "Panda", "🐼"),
  l: token("lion", "Singa", "🦁"), e: token("elephant", "Gajah", "🐘"), t: token("turtle", "Kura-kura", "🐢"), k: token("frog", "Katak", "🐸"),
};
const GIFTS: Record<string, GameToken> = {
  B: token("ball", "Bola", "⚽"), A: token("apple", "Apel", "🍎"), W: token("carrot", "Wortel", "🥕"), U: token("book", "Buku", "📕"),
  L: token("kite", "Layangan", "🪁"), T: token("teddy", "Boneka", "🧸"), G: token("grapes", "Anggur", "🍇"), P: token("banana", "Pisang", "🍌"),
  M: token("car", "Mobil", "🚗"), R: token("guitar", "Gitar", "🎸"),
};
/** Boxes by size. The icons are drawn by the scene. */
const BOXES: Record<string, GameToken> = {
  V: token("box-1", "Kado mungil", "box-1"), W: token("box-2", "Kado kecil", "box-2"), X: token("box-3", "Kado sedang", "box-3"),
  Y: token("box-4", "Kado besar", "box-4"), Z: token("box-5", "Kado raksasa", "box-5"),
};
const HATS: Record<string, GameToken> = {
  1: token("hat-red", "Topi merah", "hat-red"), 2: token("hat-blue", "Topi biru", "hat-blue"),
  3: token("hat-yellow", "Topi kuning", "hat-yellow"), 4: token("hat-green", "Topi hijau", "hat-green"),
};
export const CASE_LETTERS = { animals: Object.keys(ANIMALS), gifts: Object.keys(GIFTS), boxes: Object.keys(BOXES), hats: Object.keys(HATS) } as const;

/**
 * "crb BAW 123 c=B,r!A": the animals, the gifts, the hats (or -), and the clues. A ? at the end means that one clue is wrong.
 * Clues: c=B c!B gift, c-BA neither, c=1 c!1 hat, 1=B 1!B gift under a hat, c|BA and B|cr either, c>r bigger, B<A further left,
 * B~c and B~A next to, B^ at an end. Boxes are written as "+" and their sizes: "+WXY".
 */
export function decodeCase(code: string): DetectivePuzzle {
  const [animals, gifts, hats, clues, lie] = code.split(" ");
  const things = gifts.startsWith("+") ? BOXES : GIFTS;
  const animalId = (letter: string) => ANIMALS[letter].id;
  const giftId = (letter: string) => things[letter].id;
  return {
    animals: [...animals].map((letter) => ANIMALS[letter]),
    gifts: [...gifts.replace("+", "")].map((letter) => things[letter]),
    ...(hats === "-" ? {} : { hats: [...hats].map((letter) => HATS[letter]) }),
    clues: clues.split(",").map((clue): DetectiveClue => {
      const [first, sign, second, third] = clue;
      const excludes = sign === "!" ? { excludes: true } : {};
      const isAnimal = first in ANIMALS;
      switch (sign) {
        case "|": return isAnimal
          ? { kind: "either", animals: [animalId(first)], gifts: [giftId(second), giftId(third)] }
          : { kind: "either", animals: [animalId(second), animalId(third)], gifts: [giftId(first)] };
        case "-": return { kind: "neither", animal: animalId(first), gifts: [giftId(second), giftId(third)] };
        case ">": return { kind: "bigger", animal: animalId(first), than: animalId(second) };
        case "<": return { kind: "left", gift: giftId(first), of: giftId(second) };
        case "~": return second in ANIMALS
          ? { kind: "beside", gift: giftId(first), animal: animalId(second) }
          : { kind: "beside", gift: giftId(first), other: giftId(second) };
        case "^": return { kind: "end", gift: giftId(first) };
        default: return first in HATS ? { kind: "with", hat: HATS[first].id, gift: giftId(second), ...excludes }
          : second in HATS ? { kind: "hat", animal: animalId(first), hat: HATS[second].id, ...excludes }
            : { kind: "gift", animal: animalId(first), gift: giftId(second), ...excludes };
      }
    }),
    ...(lie ? { lies: 1 as const } : {}),
  };
}

// --- Checking an answer ---

export function isClueTrue({ animals, gifts }: DetectivePuzzle, clue: DetectiveClue, given: Assignments): boolean {
  const place = (gift: string) => animals.findIndex(({ id }) => given[id] === gift);
  const size = (animal: string) => gifts.findIndex(({ id }) => id === given[animal]);
  switch (clue.kind) {
    case "gift": return (given[clue.animal] === clue.gift) !== Boolean(clue.excludes);
    case "hat": return (given[hatKey(clue.animal)] === clue.hat) !== Boolean(clue.excludes);
    case "with": return animals.some(({ id }) => given[id] === clue.gift && given[hatKey(id)] === clue.hat) !== Boolean(clue.excludes);
    case "neither": return !clue.gifts.includes(given[clue.animal] ?? "");
    case "either": return clue.animals.some((animal) => clue.gifts.includes(given[animal] ?? ""));
    case "bigger": return size(clue.animal) > size(clue.than);
    case "left": return place(clue.gift) < place(clue.of);
    case "beside": return Math.abs(place(clue.gift) - (clue.animal ? animals.findIndex(({ id }) => id === clue.animal) : place(clue.other!))) === 1;
    case "end": return [0, animals.length - 1].includes(place(clue.gift));
  }
}

export const brokenClues = (puzzle: DetectivePuzzle, given: Assignments) => puzzle.clues.filter((clue) => !isClueTrue(puzzle, clue, given));

export function checkAssignments(puzzle: DetectivePuzzle, given: Assignments) {
  const gifts = puzzle.animals.map(({ id }) => given[id]);
  const hats = puzzle.hats ? puzzle.animals.map(({ id }) => given[hatKey(id)]) : [];
  if (gifts.some((id) => !id) || hats.some((id) => !id)) return "incomplete";
  if (new Set(gifts).size !== gifts.length || new Set(hats).size !== hats.length) return "duplicate";
  return brokenClues(puzzle, given).length === (puzzle.lies ?? 0) ? "correct" : "incorrect";
}

const permutations = <T,>(items: readonly T[]): T[][] => items.length < 2 ? [[...items]]
  : items.flatMap((item, index) => permutations(items.toSpliced(index, 1)).map((rest) => [item, ...rest]));

/** Every complete answer that the check accepts. */
export function allAnswers(puzzle: DetectivePuzzle): Assignments[] {
  const ids = puzzle.animals.map(({ id }) => id);
  const hats = puzzle.hats ? permutations(puzzle.hats.map(({ id }) => id)) : [[]];
  return permutations(puzzle.gifts.map(({ id }) => id)).flatMap((gifts) => hats.flatMap((worn) => {
    const given = Object.fromEntries([...ids.map((id, index) => [id, gifts[index]]), ...worn.map((hat, index) => [hatKey(ids[index]), hat])]);
    return checkAssignments(puzzle, given) === "correct" ? [given] : [];
  }));
}

// --- Solving step by step, without guessing ---

/** How much thinking one step takes. */
const COST = { read: 0.25, told: 1, crossed: 1.5, last: 1.5, onlyPlace: 2.5, choice: 2, street: 2, compare: 3, link: 3, pair: 4, lie: 5 } as const;

export interface DeductionStep {
  /** The clue that was used, or undefined when the step follows from what is known already. */
  clue?: DetectiveClue;
  /** Animals that are settled after this step, as keys of `Assignments`. */
  settled: readonly string[];
}
export interface Deduction {
  cost: number;
  steps: readonly DeductionStep[];
  answer: Assignments;
  /** The wrong clue, when there is one. */
  lie?: DetectiveClue;
}

/** Null when it gets stuck, "contradiction" when the clues cannot all be true. */
function propagate(puzzle: DetectivePuzzle, clues: readonly DetectiveClue[]): Deduction | "contradiction" | null {
  const { animals, gifts, hats = [] } = puzzle;
  const count = animals.length;
  const all = (1 << count) - 1;
  // One row of possible gifts, and one of possible hats, per animal. One bit per gift or hat.
  const can = { gift: animals.map(() => all), hat: animals.map(() => hats.length ? all : 0) };
  type Row = keyof typeof can;
  const animalAt = (id: string) => animals.findIndex((item) => item.id === id);
  const giftAt = (id: string) => gifts.findIndex((item) => item.id === id);
  const hatAt = (id: string) => hats.findIndex((item) => item.id === id);
  const bits = (mask: number) => animals.flatMap((_, index) => mask & (1 << index) ? [index] : []);
  const owners = (row: Row, item: number) => animals.reduce((mask, _, animal) => can[row][animal] & (1 << item) ? mask | (1 << animal) : mask, 0);
  const isSingle = (mask: number) => mask !== 0 && (mask & (mask - 1)) === 0;
  const steps: DeductionStep[] = [];
  let cost = COST.read * puzzle.clues.length;
  const isTold = (key: string) => clues.some((clue) => clue.kind === "gift" && clue.animal === key && !clue.excludes);
  let failed = false;
  const settled = new Set<string>();

  function keep(row: Row, animal: number, mask: number): boolean {
    const next = can[row][animal] & mask;
    if (next === can[row][animal]) return false;
    can[row][animal] = next;
    if (!next) failed = true;
    return true;
  }
  const keepOwners = (row: Row, item: number, mask: number) =>
    animals.map((_, animal) => mask & (1 << animal) ? false : keep(row, animal, ~(1 << item))).some(Boolean);

  /** Uses one clue on what is known now. Returns its cost when it ruled something out. */
  function apply(clue: DetectiveClue): number {
    switch (clue.kind) {
      case "gift":
      case "hat": {
        const row = clue.kind;
        const item = 1 << (clue.kind === "gift" ? giftAt(clue.gift) : hatAt(clue.hat));
        return keep(row, animalAt(clue.animal), clue.excludes ? ~item : item) ? (clue.excludes ? COST.crossed : COST.told) : 0;
      }
      case "neither": return keep("gift", animalAt(clue.animal), ~clue.gifts.reduce((bit, id) => bit | (1 << giftAt(id)), 0)) ? COST.choice : 0;
      case "either": {
        const mask = clue.animals.length === 1
          ? keep("gift", animalAt(clue.animals[0]), clue.gifts.reduce((bit, id) => bit | (1 << giftAt(id)), 0))
          : keepOwners("gift", giftAt(clue.gifts[0]), clue.animals.reduce((bit, id) => bit | (1 << animalAt(id)), 0));
        return mask ? COST.choice : 0;
      }
      case "with": {
        const [hat, gift] = [hatAt(clue.hat), giftAt(clue.gift)];
        const changes = animals.map((_, animal) => {
          const [hasHat, hasGift] = [can.hat[animal] & (1 << hat), can.gift[animal] & (1 << gift)];
          if (!clue.excludes) return hasHat && !hasGift ? keep("hat", animal, ~(1 << hat)) : !hasHat && hasGift ? keep("gift", animal, ~(1 << gift)) : false;
          if (can.hat[animal] === 1 << hat) return keep("gift", animal, ~(1 << gift));
          return can.gift[animal] === 1 << gift ? keep("hat", animal, ~(1 << hat)) : false;
        });
        return changes.some(Boolean) ? COST.link : 0;
      }
      case "bigger": {
        const [big, small] = [animalAt(clue.animal), animalAt(clue.than)];
        const low = bits(can.gift[small])[0] ?? 0;
        const high = bits(can.gift[big]).at(-1) ?? 0;
        return [keep("gift", big, all & ~((2 << low) - 1)), keep("gift", small, (1 << high) - 1)].some(Boolean) ? COST.compare : 0;
      }
      case "left": {
        const [first, second] = [giftAt(clue.gift), giftAt(clue.of)];
        const high = bits(owners("gift", second)).at(-1) ?? 0;
        const low = bits(owners("gift", first))[0] ?? 0;
        return [keepOwners("gift", first, (1 << high) - 1), keepOwners("gift", second, all & ~((2 << low) - 1))].some(Boolean) ? COST.compare : 0;
      }
      case "beside": {
        const near = (mask: number) => all & ((mask << 1) | (mask >> 1));
        const gift = giftAt(clue.gift);
        if (clue.animal) return keepOwners("gift", gift, near(1 << animalAt(clue.animal))) ? COST.street : 0;
        const other = giftAt(clue.other!);
        return [keepOwners("gift", gift, near(owners("gift", other))), keepOwners("gift", other, near(owners("gift", gift)))].some(Boolean) ? COST.compare : 0;
      }
      case "end": return keepOwners("gift", giftAt(clue.gift), 1 | (1 << (count - 1))) ? COST.street : 0;
    }
  }

  /** An animal with one possibility left. The others cannot have it any more. */
  function settle(row: Row): string[] {
    const found: string[] = [];
    animals.forEach(({ id }, animal) => {
      const key = row === "gift" ? id : hatKey(id);
      if (!isSingle(can[row][animal]) || settled.has(key)) return;
      settled.add(key);
      found.push(key);
      animals.forEach((_, other) => { if (other !== animal) keep(row, other, ~can[row][animal]); });
    });
    return found;
  }
  const rows: readonly Row[] = hats.length ? ["gift", "hat"] : ["gift"];

  /** Two animals that share the same two possibilities leave nothing of them for the rest. */
  function pairs(row: Row): boolean {
    for (let a = 0; a < count; a++) for (let b = a + 1; b < count; b++) {
      const mask = can[row][a];
      if (mask !== can[row][b] || bits(mask).length !== 2) continue;
      if (animals.map((_, other) => other !== a && other !== b && keep(row, other, ~mask)).some(Boolean)) return true;
    }
    return false;
  }

  while (!failed && settled.size < count * rows.length) {
    // The easiest thing that still helps, like a child who looks for the sure ones first.
    let best: { cost: number; clue?: DetectiveClue } | undefined;
    const before = { gift: [...can.gift], hat: [...can.hat] };
    for (const clue of clues) {
      const price = apply(clue);
      const contradicts = failed;
      failed = false;
      can.gift = [...before.gift];
      can.hat = [...before.hat];
      if (contradicts) return "contradiction";
      if (price && (!best || price < best.cost)) best = { cost: price, clue };
    }
    if (best && best.cost <= COST.onlyPlace) apply(best.clue!);
    else {
      const only = rows.flatMap((row) => animals.map((_, item) => ({ row, item, mask: owners(row, item) }))).find(({ row, item, mask }) =>
        !mask || (isSingle(mask) && can[row][bits(mask)[0]] !== 1 << item));
      if (only && !only.mask) return "contradiction";
      if (only) {
        keep(only.row, bits(only.mask)[0], 1 << only.item);
        best = { cost: COST.onlyPlace };
      } else if (best) apply(best.clue!);
      else if (rows.some(pairs)) best = { cost: COST.pair };
      else return null;
    }
    cost += best!.cost;
    const done: string[] = [];
    for (let more = true; more && !failed;) {
      const found = rows.flatMap(settle);
      more = found.length > 0;
      done.push(...found);
    }
    // What is left over has to be noticed, unless a clue tells it.
    cost += done.reduce((total, key) => total + (isTold(key) ? COST.told : COST.last), 0) - (best!.cost === COST.told ? COST.told : 0);
    steps.push({ clue: best!.clue, settled: done });
  }
  if (failed) return "contradiction";
  const answer = Object.fromEntries(animals.flatMap(({ id }, animal) => [
    [id, gifts[bits(can.gift[animal])[0]].id],
    ...(hats.length ? [[hatKey(id), hats[bits(can.hat[animal])[0]].id]] : []),
  ]));
  return clues.every((clue) => isClueTrue(puzzle, clue, answer)) ? { cost, steps, answer } : "contradiction";
}

/** Solves the case the way a child can: every step follows from the ones before. Null when it takes guessing or has no single answer. */
export function deduce(puzzle: DetectivePuzzle): Deduction | null {
  if (!puzzle.lies) {
    const result = propagate(puzzle, puzzle.clues);
    return result === "contradiction" ? null : result;
  }
  // Take away one clue at a time. Only without the wrong one do the others fit together, and then that clue is indeed wrong.
  let found: Deduction | null = null;
  let checks = 0;
  for (const lie of puzzle.clues) {
    const others = puzzle.clues.filter((clue) => clue !== lie);
    const result = propagate(puzzle, others);
    if (result === null) return null;
    if (result === "contradiction") checks += others.length / 4;
    else if (isClueTrue(puzzle, lie, result.answer) || found) return null;
    else found = { ...result, lie };
  }
  return found && { ...found, cost: found.cost + COST.lie + checks };
}

// --- Words ---

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The clue as one sentence without a full stop, for the note on the wall, the voice and the hints. */
export function clueText({ animals, gifts, hats = [] }: DetectivePuzzle, clue: DetectiveClue): string {
  const animal = (id: string) => animals.find((item) => item.id === id)!.label;
  const gift = (id: string) => gifts.find((item) => item.id === id)!.label;
  const hat = (id: string) => lower(hats.find((item) => item.id === id)!.label);
  switch (clue.kind) {
    case "gift": return `${animal(clue.animal)} ${clue.excludes ? "tidak mendapat" : "mendapat"} ${lower(gift(clue.gift))}`;
    case "hat": return `${animal(clue.animal)} ${clue.excludes ? "tidak memakai" : "memakai"} ${hat(clue.hat)}`;
    case "with": return `Yang ber${hat(clue.hat)} ${clue.excludes ? "tidak mendapat" : "mendapat"} ${lower(gift(clue.gift))}`;
    case "neither": return `${animal(clue.animal)} tidak mendapat ${clue.gifts.map((id) => lower(gift(id))).join(" maupun ")}`;
    case "either": return clue.animals.length === 1
      ? `${animal(clue.animals[0])} mendapat ${clue.gifts.map((id) => lower(gift(id))).join(" atau ")}`
      : `${gift(clue.gifts[0])} untuk ${clue.animals.map(animal).join(" atau ")}`;
    case "bigger": return `Kado ${animal(clue.animal)} lebih besar dari kado ${animal(clue.than)}`;
    case "left": return `${gift(clue.gift)} ada lebih kiri dari ${lower(gift(clue.of))}`;
    case "beside": return `${gift(clue.gift)} tepat di sebelah ${clue.animal ? animal(clue.animal) : lower(gift(clue.other!))}`;
    case "end": return `${gift(clue.gift)} ada di ujung barisan`;
  }
}
