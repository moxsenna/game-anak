import { describe, expect, it } from "vitest";
import { ALL_WORLD_LEVELS } from "@/data/all-levels";
import { TARGET_LEVELS } from "@/data/levels/target";
import { getPlayableLevelIndex, isFreeLevel, LEVELS_PER_WORLD } from "@/lib/level-access";
import { comboSignature, evaluateTargetSelection } from "@/lib/target-selection";

describe("level catalog", () => {
  it.each(Object.entries(ALL_WORLD_LEVELS))("%s has 200 ordered levels and five free levels", (_world, levels) => {
    expect(levels).toHaveLength(LEVELS_PER_WORLD);
    expect(levels.map((level) => level.id)).toEqual(Array.from({ length: LEVELS_PER_WORLD }, (_, index) => index + 1));
    expect(levels.filter(isFreeLevel).map((level) => level.id)).toEqual([1, 2, 3, 4, 5]);
    expect(getPlayableLevelIndex(levels, 4, null, false)).toBe(4);
    expect(getPlayableLevelIndex(levels, 5, null, false)).toBe(4);
    expect(getPlayableLevelIndex(levels, 5, null, true)).toBe(5);
  });

  it("solves the first target and does not open the chest too early", () => {
    expect(evaluateTargetSelection(TARGET_LEVELS[0], [1, 2])).toMatchObject({ sum: 10, isSolved: true });
    expect(evaluateTargetSelection(TARGET_LEVELS[0], [0, 1])).toMatchObject({ sum: 7, isSolved: false, isWrong: false });
  });

  it("handles a signed selection and blank card", () => {
    const target = { pool: [10, 5], target: 8, allowSubtract: true, blankCard: true };
    expect(evaluateTargetSelection(target, [0, 1], { signs: { 1: -1 } }).isSolved).toBe(false);
    expect(evaluateTargetSelection(target, [0, 1], { signs: { 1: -1 }, blankValue: 3 }).isSolved).toBe(true);
    expect(comboSignature(target.pool, [1, 0], { 1: -1 })).toBe("-5,10");
  });

  it("waits for the blank card before judging the sum at the required card count", () => {
    const target = { pool: [6, 8, 14], target: 26, blankCard: true, requiredCount: 2 };
    const cards = [1, 2];

    expect(evaluateTargetSelection(target, cards)).toMatchObject({ isSolved: false, isWrong: false });
    expect(evaluateTargetSelection(target, cards, { blankValue: 5 })).toMatchObject({ isSolved: false, isWrong: true });
    expect(evaluateTargetSelection(target, cards, { blankValue: 4 }).isSolved).toBe(true);
    expect(evaluateTargetSelection(target, [...cards, 0]).isWrong).toBe(true);
  });
});
