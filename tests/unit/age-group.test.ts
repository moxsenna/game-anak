import { describe, expect, it } from "vitest";
import { canBalance, canHitTargets } from "../../scripts/level-solvability";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS, TARGET_BEGINNER_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { ageGroupFromAge, findNextLevelIndex } from "@/lib/age-group";

const ids = Array.from({ length: 60 }, (_, index) => index + 1);
const upTo = (last: number) => ids.slice(0, last);

describe("levels for ages 5–6", () => {
  const balance = BALANCE_BEGINNER_LEVELS.filter(({ beginner }) => beginner);
  const target = TARGET_BEGINNER_LEVELS.filter(({ beginner }) => beginner);

  it("replaces Bab 1 without changing level numbers, free levels, or later chapters", () => {
    for (const [easy, regular] of [[BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS], [TARGET_BEGINNER_LEVELS, TARGET_LEVELS]]) {
      expect(easy.map(({ id, free }) => [id, free])).toEqual(regular.map(({ id, free }) => [id, free]));
      expect(easy.slice(25)).toEqual(regular.slice(25));
    }
    expect([balance.length, target.length]).toEqual([25, 25]);
  });

  it("can always be solved, with a distinct hint per level", () => {
    for (const level of balance) expect(canBalance(level), level.title).toBe(true);
    for (const level of target) expect(canHitTargets(level), level.title).toBe(true);
    expect(new Set(balance.map(({ hint }) => hint)).size).toBe(25);
    expect(new Set(target.map(({ hint }) => hint)).size).toBe(25);
  });

  it("stays within counting to 5 on the free levels", () => {
    for (const { left } of balance.slice(0, 5)) expect(left.reduce((sum, value) => sum + value, 0)).toBeLessThanOrEqual(5);
    for (const level of target.slice(0, 5)) expect(level.target).toBeLessThanOrEqual(5);
  });
});

describe("starting level", () => {
  it.each([[4, "5-6"], [6, "5-6"], [7, "7-8"], [8, "7-8"], [9, "9+"], [12, "9+"]])("puts age %i in group %s", (age, group) => {
    expect(ageGroupFromAge(age)).toBe(group);
  });

  it("starts ages 9+ at Bab 2 only when it is unlocked", () => {
    expect(ids[findNextLevelIndex(ids, [], "9+", true)]).toBe(26);
    expect(ids[findNextLevelIndex(ids, upTo(5), "9+", true)]).toBe(26);
    expect(ids[findNextLevelIndex(ids, [], "9+", false)]).toBe(1);
    expect(ids[findNextLevelIndex(ids, [], "7-8", true)]).toBe(1);
  });

  it("never moves an older child who is partway through Bab 1", () => {
    expect(ids[findNextLevelIndex(ids, upTo(9), "9+", true)]).toBe(10);
    expect(ids[findNextLevelIndex(ids, [...upTo(9), 26, 27], "9+", true)]).toBe(28);
  });

  it("returns to skipped levels at the end and reports a finished world", () => {
    expect(ids[findNextLevelIndex(ids, ids.slice(25), "9+", true)]).toBe(1);
    expect(findNextLevelIndex(ids, ids, "9+", true)).toBe(-1);
  });
});
