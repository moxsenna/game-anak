import type { ChallengeLevel } from "./challenge-rules";
import type { AgeGroup } from "./age-group";

export interface StarsPuzzle {
  /** Stars in the sky, places in the row, or steps from the rocket to the moon. */
  total: number;
  /** How many stars may be taken, or steps flown, in one turn. */
  moves: readonly number[];
  /** Whoever makes the last move loses. */
  lastLoses?: boolean;
  /**
   * Without it there is one heap of stars.
   * - `piles`: several clouds. One turn takes stars from one cloud.
   * - `row`: stars side by side. Only neighbours can be taken together.
   * - `path`: a rocket flies to the moon and may not land on a storm cloud.
   * - `magic`: a string of stars, taken from its end. Whoever ends on a magic star goes again.
   */
  game?: "piles" | "row" | "path" | "magic";
  piles?: readonly number[];
  /** Storm clouds (steps from the moon) or magic stars (1 is the very last star), or places in the row that start empty (0 is the first). */
  special?: readonly number[];
  /** Kiko sees through the game once this many stars are left. Before that he just picks something. Absent: always. */
  kikoSees?: number;
  /** The child first decides who begins. */
  choosesFirst?: boolean;
}

export interface StarsLevel extends ChallengeLevel, StarsPuzzle {
  kind: "stars";
  ages?: Partial<Record<AgeGroup, StarsPuzzle>>;
}

/** One number per cloud, a 1 or 0 for every place in the row, or just what is left. */
export type StarsState = readonly number[];

export interface StarsMove {
  amount: number;
  /** The cloud, or the first star in the row. */
  at: number;
  next: StarsState;
  /** The same player goes again. */
  again: boolean;
}

export function startStars(level: StarsPuzzle): StarsState {
  if (level.game === "piles") return level.piles!;
  return level.game === "row" ? Array.from({ length: level.total }, (_, place) => level.special?.includes(place) ? 0 : 1) : [level.total];
}

export const starsLeft = (state: StarsState) => state.reduce((sum, value) => sum + value, 0);

export function starsMoves(level: StarsPuzzle, state: StarsState): StarsMove[] {
  if (level.game === "row") {
    return state.flatMap((_, at) => level.moves.flatMap((amount) =>
      at + amount <= state.length && state.slice(at, at + amount).every(Boolean)
        ? [{ amount, at, again: false, next: state.map((star, index) => index >= at && index < at + amount ? 0 : star) }]
        : []));
  }
  return state.flatMap((left, at) => level.moves.flatMap((amount) => {
    const rest = left - amount;
    if (rest < 0 || (level.game === "path" && level.special!.includes(rest))) return [];
    return [{
      amount, at,
      again: level.game === "magic" && rest > 0 && level.special!.includes(rest + 1),
      next: state.map((value, index) => index === at ? rest : value),
    }];
  }));
}

/** Clouds and pieces of the row may be in any order: the game stays the same. */
function stateKey(level: StarsPuzzle, state: StarsState) {
  const parts = level.game === "row" ? state.join("").split("0").filter(Boolean).map((piece) => piece.length) : state.filter(Boolean);
  return parts.toSorted((a, b) => a - b).join();
}

const known = new WeakMap<StarsPuzzle, Map<string, boolean>>();

/** Can the player whose turn it is win, whatever the other one does? */
export function canWinStars(level: StarsPuzzle, state: StarsState): boolean {
  const memo = known.get(level) ?? new Map<string, boolean>();
  known.set(level, memo);
  const key = stateKey(level, state);
  const before = memo.get(key);
  if (before !== undefined) return before;
  const result = starsMoves(level, state).some((move) => isGoodMove(level, move));
  memo.set(key, result);
  return result;
}

/** A move after which the player who made it can still force the win. */
export function isGoodMove(level: StarsPuzzle, { next, again }: StarsMove): boolean {
  if (starsLeft(next) === 0) return !level.lastLoses;
  return again ? canWinStars(level, next) : !canWinStars(level, next);
}

export const goodStarsMoves = (level: StarsPuzzle, state: StarsState) => starsMoves(level, state).filter((move) => isGoodMove(level, move));

/** The moves Kiko picks from. He plays to win only when the end is close enough for him to see. */
export function kikoStarsMoves(level: StarsPuzzle, state: StarsState): StarsMove[] {
  const moves = starsMoves(level, state);
  if (starsLeft(state) > (level.kikoSees ?? Infinity)) return moves;
  const good = moves.filter((move) => isGoodMove(level, move));
  if (good.length) return good;
  // He is losing, so he leaves the puzzle with the fewest right answers.
  const chance = (move: StarsMove) => {
    if (move.again || starsLeft(move.next) === 0) return 1;
    return goodStarsMoves(level, move.next).length / starsMoves(level, move.next).length;
  };
  const best = Math.min(...moves.map(chance));
  return moves.filter((move) => chance(move) === best);
}

/** How likely a child wins by picking at random. The harder the game, the smaller the number. */
export function luckyStarsChance(level: StarsPuzzle): number {
  const memo = new Map<string, number>();
  const average = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  function chance(state: StarsState, isChild: boolean): number {
    const key = `${isChild}/${stateKey(level, state)}`;
    const before = memo.get(key);
    if (before !== undefined) return before;
    const moves = isChild ? starsMoves(level, state) : kikoStarsMoves(level, state);
    const result = average(moves.map(({ next, again }) =>
      starsLeft(next) === 0 ? Number(isChild !== Boolean(level.lastLoses)) : chance(next, again ? isChild : !isChild)));
    memo.set(key, result);
    return result;
  }
  const start = startStars(level);
  return level.choosesFirst ? (chance(start, true) + chance(start, false)) / 2 : chance(start, true);
}

/** Every position that can come up lets the player do something. */
export function isStarsPlayable(level: StarsPuzzle): boolean {
  const seen = new Set<string>();
  const check = (state: StarsState): boolean => {
    const key = stateKey(level, state);
    if (starsLeft(state) === 0 || seen.has(key)) return true;
    seen.add(key);
    const moves = starsMoves(level, state);
    return moves.length > 0 && moves.every(({ next }) => check(next));
  };
  return check(startStars(level));
}
