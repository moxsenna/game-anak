import { describe, expect, it } from "vitest";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLDS } from "@/data/logic-levels";
import { getPlayableLevelIndex, isFreeLevel } from "@/lib/level-access";
import { comboSignature, evaluateTargetSelection } from "@/lib/target-selection";

describe("level catalog", () => {
  it.each(Object.entries({
    balance: BALANCE_LEVELS,
    pattern: PATTERN_LEVELS,
    target: TARGET_LEVELS,
    maze: LOGIC_WORLDS.maze.levels,
    sorting: LOGIC_WORLDS.sorting.levels,
    story: LOGIC_WORLDS.story.levels,
  }))("%s has 200 ordered levels and five free levels", (_world, levels) => {
    expect(levels).toHaveLength(200);
    expect(levels.map((level) => level.id)).toEqual(Array.from({ length: 200 }, (_, index) => index + 1));
    expect(levels.filter(isFreeLevel).map((level) => level.id)).toEqual([1, 2, 3, 4, 5]);
    expect(getPlayableLevelIndex(levels, 4, null, false)).toBe(4);
    expect(getPlayableLevelIndex(levels, 5, null, false)).toBe(4);
    expect(getPlayableLevelIndex(levels, 5, null, true)).toBe(5);
  });

  it("solves the first target and rejects a wrong full selection", () => {
    expect(evaluateTargetSelection(TARGET_LEVELS[0], [1, 2])).toMatchObject({ sum: 10, isSolved: true });
    expect(evaluateTargetSelection(TARGET_LEVELS[0], [0, 1])).toMatchObject({ sum: 6, isWrong: true });
  });

  it("handles a signed selection and blank card", () => {
    const target = { pool: [10, 5], target: 8, allowSubtract: true, blankCard: true };
    expect(evaluateTargetSelection(target, [0, 1], { signs: { 1: -1 } }).isSolved).toBe(false);
    expect(evaluateTargetSelection(target, [0, 1], { signs: { 1: -1 }, blankValue: 3 }).isSolved).toBe(true);
    expect(comboSignature(target.pool, [1, 0], { 1: -1 })).toBe("-5,10");
  });

  it("waits for the blank card before judging the sum at the required card count", () => {
    const target = TARGET_LEVELS[110];
    const cards = [target.pool.indexOf(8), target.pool.indexOf(14)];

    expect(evaluateTargetSelection(target, cards)).toMatchObject({ isSolved: false, isWrong: false });
    expect(evaluateTargetSelection(target, cards, { blankValue: 5 })).toMatchObject({ isSolved: false, isWrong: true });
    expect(evaluateTargetSelection(target, cards, { blankValue: 4 }).isSolved).toBe(true);
    expect(evaluateTargetSelection(target, [...cards, target.pool.indexOf(6)]).isWrong).toBe(true);
  });
});
