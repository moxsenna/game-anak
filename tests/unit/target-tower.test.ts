import { describe, expect, it } from "vitest";
import { TARGET_LEVELS } from "@/data/levels";
import { solveTarget } from "@/lib/coach-hints";
import { AGE_GROUPS } from "@/lib/age-group";
import { tuning } from "@/lib/tuning/target";
import { addCard, buildTower, EMPTY_TOWER, removeCard } from "@/lib/target-tower";

const level = { id: 1, free: true, target: 9, pool: [4, 7, 15], hint: "" };

describe("target tower", () => {
  it("stacks fixed, blank and chosen cards from the ground up", () => {
    const { bricks, sum, top } = buildTower({ ...level, fixedCards: [2] }, { ...addCard(EMPTY_TOWER, 1, 1), blankValue: 3 });
    expect(bricks.map(({ kind, from, to }) => [kind, from, to])).toEqual([["fixed", 0, 2], ["blank", 2, 5], ["card", 5, 12]]);
    expect([sum, top]).toEqual([12, 12]);
  });

  it("takes minus cards off the top, whatever the order", () => {
    const { bricks, sum, top } = buildTower(level, addCard(addCard(EMPTY_TOWER, 0, -1), 2, 1));
    expect(bricks.at(-1)).toMatchObject({ index: 0, from: 11, to: 15, isMinus: true });
    expect([sum, top]).toEqual([11, 15]);
  });

  it("never draws below the ground", () => {
    const { bricks, sum } = buildTower(level, addCard(EMPTY_TOWER, 1, -1));
    expect(sum).toBe(-7);
    expect(bricks[0]).toMatchObject({ from: 0, to: 0 });
  });

  it("forgets the sign of a removed card", () => {
    expect(removeCard(addCard(EMPTY_TOWER, 0, -1), 0)).toEqual(EMPTY_TOWER);
  });

  it("reaches the chest with the answer of every level", () => {
    for (const item of TARGET_LEVELS.flatMap((stored) => AGE_GROUPS.map((age) => tuning.forAge(stored, age)))) {
      const [{ indices, signs, blankValue }] = solveTarget(item);
      expect(buildTower(item, { indices, signs, blankValue, last: null }).sum, `level ${item.id}`).toBe(item.target);
    }
  });
});
