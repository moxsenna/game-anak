import type { TrainClue, TrainsLevel } from "./challenge-rules";

/** Carriages that move as one: a chained pair, or a carriage of its own. */
export function trainUnits({ coupled = [] }: Pick<TrainsLevel, "coupled">, order: readonly string[]): string[][] {
  const units: string[][] = [];
  order.forEach((id, index) => {
    const chained = index > 0 && coupled.some((pair) => pair.includes(id) && pair.includes(order[index - 1]));
    if (chained) units.at(-1)!.push(id);
    else units.push([id]);
  });
  return units;
}

function moveUnits<T>(units: readonly T[], first: number, second: number, move: TrainsLevel["move"]): T[] | null {
  if (first === second) return null;
  const [from, to] = first < second ? [first, second] : [second, first];
  if (move === "turn") return [...units.slice(0, from), ...units.slice(from, to + 1).reverse(), ...units.slice(to + 1)];
  if (move !== "any" && to - from !== 1) return null;
  const next = [...units];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

/** The order after the move with these two carriages, or null when that move is not possible. */
export function moveTrain(level: Pick<TrainsLevel, "move" | "coupled">, order: readonly string[], first: string, second: string): string[] | null {
  const units = trainUnits(level, order);
  const at = (id: string) => units.findIndex((unit) => unit.includes(id));
  return moveUnits(units, at(first), at(second), level.move)?.flat() ?? null;
}

// --- Solving: every order of n units, seen from the finished train 0, 1, 2, … ---

type Order = readonly number[];
interface MoveTable {
  distance: Map<string, number>;
  /** winning[k]: the chance that random moves finish the train in at most k moves. */
  winning: Map<string, number>[];
  moves: Map<string, string[]>;
}
const tables = new Map<string, MoveTable>();

function moveTable(move: NonNullable<TrainsLevel["move"]>, count: number): MoveTable {
  const name = `${move}${count}`;
  const known = tables.get(name);
  if (known) return known;
  const start: Order = Array.from({ length: count }, (_, index) => index);
  const distance = new Map([[start.join(), 0]]);
  const moves = new Map<string, string[]>();
  const queue: Order[] = [start];
  for (const order of queue) {
    const next: string[] = [];
    for (let first = 0; first < count; first++) for (let second = first + 1; second < count; second++) {
      const moved = moveUnits(order, first, second, move);
      if (!moved) continue;
      const key = moved.join();
      next.push(key);
      if (!distance.has(key)) {
        distance.set(key, distance.get(order.join())! + 1);
        queue.push(moved);
      }
    }
    moves.set(order.join(), next);
  }
  const table = { distance, moves, winning: [new Map([...distance.keys()].map((key) => [key, key === start.join() ? 1 : 0]))] };
  tables.set(name, table);
  return table;
}

function winningChance(table: MoveTable, key: string, limit: number): number {
  while (table.winning.length <= limit) {
    const before = table.winning.at(-1)!;
    table.winning.push(new Map([...table.moves].map(([order, next]) =>
      [order, table.distance.get(order) === 0 ? 1 : next.reduce((sum, item) => sum + before.get(item)!, 0) / next.length])));
  }
  return table.winning[limit].get(key)!;
}

function ranks(level: TrainsLevel): { units: string[][]; key: string } {
  const goal = trainUnits(level, level.target).map((unit) => unit.join());
  const units = trainUnits(level, level.cars.map(({ id }) => id));
  return { units, key: units.map((unit) => goal.indexOf(unit.join())).join() };
}

/** The fewest moves that finish the train: for each move the two carriages to pick. */
export function solveTrains(level: TrainsLevel): [string, string][] {
  const { move = "next" } = level;
  if (move === "siding") return [];
  const { units, key } = ranks(level);
  const { distance } = moveTable(move, units.length);
  const goal = trainUnits(level, level.target);
  const steps: [string, string][] = [];
  let order = key.split(",").map(Number);
  while (distance.get(order.join())! > 0) {
    const left = distance.get(order.join())!;
    find: for (let first = 0; first < order.length; first++) for (let second = first + 1; second < order.length; second++) {
      const next = moveUnits(order, first, second, move);
      if (!next || distance.get(next.join())! >= left) continue;
      steps.push([goal[order[first]][0], goal[order[second]][0]]);
      order = next;
      break find;
    }
  }
  return steps;
}

// --- The yard with sidings (Bab 6+) ---

export interface YardState {
  /** The first one leaves first. */
  arriving: readonly string[];
  /** On every siding the last one in is the first one out. */
  sidings: readonly (readonly string[])[];
  train: readonly string[];
}
export type YardPlace = "train" | number;
export interface YardMove { car: string; to: YardPlace }

export const startYard = ({ cars, sidings = [] }: TrainsLevel): YardState => ({ arriving: cars.map(({ id }) => id), sidings: sidings.map(() => []), train: [] });

/** Carriages that nothing stands in front of. */
export const freeCars = ({ arriving, sidings }: YardState) => [arriving[0], ...sidings.map((siding) => siding.at(-1))].filter((id) => id !== undefined);

/** Moves a free carriage, or returns null when it is not free or there is no room. Coupling in the wrong order is allowed here. */
export function moveCar(level: TrainsLevel, state: YardState, { car, to }: YardMove): YardState | null {
  const fromArriving = state.arriving[0] === car;
  if (!freeCars(state).includes(car) || (to !== "train" && (!fromArriving || state.sidings[to].length >= level.sidings![to]))) return null;
  return {
    arriving: fromArriving ? state.arriving.slice(1) : state.arriving,
    sidings: state.sidings.map((siding, index) => index === to ? [...siding, car] : siding.at(-1) === car && !fromArriving ? siding.slice(0, -1) : siding),
    train: to === "train" ? [...state.train, car] : state.train,
  };
}

export const isNextInTrain = (level: TrainsLevel, state: YardState, car: string) => level.target[state.train.length] === car;

/** A way to finish from here, or null when the carriages block each other. */
export function solveYard(level: TrainsLevel, state: YardState): YardMove[] | null {
  const dead = new Set<string>();
  function search(now: YardState): YardMove[] | null {
    if (now.train.length === level.target.length) return [];
    const key = JSON.stringify([now.arriving, now.sidings]);
    if (dead.has(key)) return null;
    const ready = freeCars(now).find((car) => isNextInTrain(level, now, car));
    const options: YardMove[] = ready ? [{ car: ready, to: "train" }] : now.sidings.map((_, to) => ({ car: now.arriving[0], to }));
    for (const move of options) {
      const next = moveCar(level, now, move);
      const rest = next && search(next);
      if (rest) return [move, ...rest];
    }
    dead.add(key);
    return null;
  }
  return search(state);
}

/** How often a player who couples and parks at random gets the train out. */
function yardChance(level: TrainsLevel, start: YardState): number {
  const known = new Map<string, number>();
  function chance(state: YardState): number {
    if (state.train.length === level.target.length) return 1;
    const key = state.arriving.length + state.sidings.map((siding) => siding.join()).join("|");
    const before = known.get(key);
    if (before !== undefined) return before;
    const next = freeCars(state).flatMap((car) => (["train", ...state.sidings.keys()] as YardPlace[]).flatMap((to) => {
      const moved = moveCar(level, state, { car, to });
      return moved ? [to !== "train" || isNextInTrain(level, state, car) ? chance(moved) : 0] : [];
    }));
    const result = next.length ? next.reduce((sum, value) => sum + value, 0) / next.length : 0;
    known.set(key, result);
    return result;
  }
  return chance(start);
}

// --- Clues ---

export function matchesClue(level: Pick<TrainsLevel, "cars">, order: readonly string[], clue: TrainClue): boolean {
  switch (clue.kind) {
    case "first": return order[0] === clue.car;
    case "last": return order.at(-1) === clue.car;
    case "before": return order.indexOf(clue.car) < order.indexOf(clue.other);
    case "next": return order.indexOf(clue.car) + 1 === order.indexOf(clue.other);
    default: {
      const weights = order.map((id) => level.cars.find((car) => car.id === id)!.weight!);
      return weights.every((weight, index) => index === 0 || (clue.kind === "heavy-first" ? weights[index - 1] > weight : weights[index - 1] < weight));
    }
  }
}

export function describeClue({ cars }: Pick<TrainsLevel, "cars">, clue: TrainClue): string {
  const name = (id: string) => cars.find((car) => car.id === id)!.label;
  switch (clue.kind) {
    case "first": return `${name(clue.car)} paling depan`;
    case "last": return `${name(clue.car)} paling belakang`;
    case "before": return `${name(clue.car)} di depan ${name(clue.other)}`;
    case "next": return `${name(clue.car)} tepat di depan ${name(clue.other)}`;
    case "heavy-first": return "Yang paling berat di depan";
    case "light-first": return "Yang paling ringan di depan";
  }
}

/** All orders that agree with the clues. A level is fair when there is exactly one. */
export function ordersFromClues(level: Pick<TrainsLevel, "cars" | "clues">): string[][] {
  const { clues = [] } = level;
  const orders: string[][] = [];
  const extend = (order: string[], rest: string[]) => {
    if (!rest.length) {
      if (clues.every((clue) => matchesClue(level, order, clue))) orders.push(order);
      return;
    }
    const previous = order.at(-1);
    // Carriages that already break a clue are not tried any further.
    const breaks = (id: string) => clues.some((clue) => clue.kind === "first" ? !previous && id !== clue.car
      : clue.kind === "last" ? id === clue.car && rest.length > 1
      : clue.kind === "before" ? id === clue.other && !order.includes(clue.car)
      : clue.kind === "next" && (id === clue.other) !== (previous === clue.car));
    for (const id of rest) if (!breaks(id)) extend([...order, id], rest.filter((other) => other !== id));
  };
  extend([], level.cars.map(({ id }) => id));
  return orders;
}

const RULE_COST = { next: 0, any: 1, turn: 3, siding: 6 } as const;

/** Bits a random player would need: how rarely unplanned moves finish the train. Longer work, new rules and clues come on top. */
export function trainsDifficulty(level: TrainsLevel): number {
  const { move = "next", moveLimit, clues = [], coupled = [], sidings = [] } = level;
  const { units, key } = ranks(level);
  const isYard = move === "siding";
  const chance = isYard ? yardChance(level, startYard(level)) : winningChance(moveTable(move, units.length), key, moveLimit);
  const steps = isYard ? solveYard(level, startYard(level))?.length ?? 0 : moveTable(move, units.length).distance.get(key)!;
  const reading = clues.length ? clues.length + Math.log2(level.cars.length) : 0;
  return Math.round((steps / 2 - Math.log2(chance) + RULE_COST[move] + reading + coupled.length + Math.max(0, sidings.length - 1) * 2) * 10) / 10;
}
