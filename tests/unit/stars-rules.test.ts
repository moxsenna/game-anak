import { describe, expect, it } from "vitest";
import { STARS_LEVELS } from "@/data/challenges/stars";
import { AGE_GROUPS } from "@/lib/age-group";
import { challengeHints } from "@/lib/coach-hints";
import { canWinStars, goodStarsMoves, kikoStarsMoves, luckyStarsChance, starsLeft, starsMoves, startStars, type StarsPuzzle } from "@/lib/stars-rules";
import { tuning } from "@/lib/tuning/stars";
import { starsProblem } from "../../scripts/world-checks";

const heap = (total: number, rest: Partial<StarsPuzzle> = {}): StarsPuzzle => ({ total, moves: [1, 2], ...rest });

/** Plays every answer of a perfect Kiko and always follows the winning line. */
function alwaysWins(level: StarsPuzzle, state = startStars(level), childMoves = canWinStars(level, state), seen = new Set<string>()): boolean {
  const key = `${childMoves}/${state.join()}`;
  if (seen.has(key)) return true;
  seen.add(key);
  const moves = childMoves ? goodStarsMoves(level, state).slice(0, 1) : starsMoves(level, state);
  return moves.length > 0 && moves.every(({ next, again }) =>
    starsLeft(next) === 0 ? childMoves !== Boolean(level.lastLoses) : alwaysWins(level, next, again ? childMoves : !childMoves, seen));
}

describe("Rebut Bintang", () => {
  it.each(AGE_GROUPS)("every level can be won for ages %s, with true hints", (age) => {
    for (const level of STARS_LEVELS) {
      const version = tuning.forAge(level, age);
      expect(starsProblem(version), `level ${level.id}`).toBeNull();
      expect(alwaysWins({ ...version, kikoSees: undefined }), `level ${level.id}`).toBe(true);
      expect([version.game, version.lastLoses, version.choosesFirst]).toEqual([level.game, level.lastLoses, level.choosesFirst]);
      const hints = challengeHints(version);
      for (const hint of hints) {
        expect(hint, `level ${level.id}`).toMatch(/^\p{Lu}.*[.!?]$/u);
        expect(hint).not.toMatch(/undefined|null|NaN/);
      }
      expect(hints[0]).not.toBe(hints[2]);
    }
  });

  it("leaves three for Kiko, or one when the last star loses", () => {
    expect(canWinStars(heap(3), [3])).toBe(false);
    expect(goodStarsMoves(heap(5), [5]).map(({ amount }) => amount)).toEqual([2]);
    expect(goodStarsMoves(heap(5, { lastLoses: true }), [5]).map(({ amount }) => amount)).toEqual([1]);
  });

  it("plays clouds, rows, rockets and magic stars by their own rules", () => {
    const piles = heap(6, { game: "piles", piles: [3, 3], moves: [1, 2, 3] });
    expect(canWinStars(piles, [3, 3])).toBe(false);
    const row = heap(3, { game: "row" });
    expect(starsMoves(row, [1, 0, 1]).map(({ amount }) => amount)).toEqual([1, 1]);
    const path = heap(4, { game: "path", special: [2] });
    expect(starsMoves(path, [4]).map(({ amount }) => amount)).toEqual([1]);
    const magic = heap(4, { game: "magic", special: [3] });
    expect(starsMoves(magic, [4]).map(({ again }) => again)).toEqual([false, true]);
  });

  it("lets Kiko make mistakes until the end is in sight", () => {
    expect(kikoStarsMoves(heap(5, { kikoSees: 4 }), [5])).toHaveLength(2);
    expect(kikoStarsMoves(heap(5, { kikoSees: 5 }), [5]).map(({ amount }) => amount)).toEqual([2]);
    expect(luckyStarsChance(heap(10, { kikoSees: 0 }))).toBeGreaterThan(luckyStarsChance(heap(10)));
  });
});
