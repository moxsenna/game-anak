import { describe, expect, it } from "vitest";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import { isFreeLevel } from "@/lib/level-access";

describe("new logic worlds", () => {
  it.each(Object.values(CHALLENGE_WORLDS))("has 200 consecutive levels, with only the first five free, for $title", ({ levels }) => {
    expect(levels.map(({ id }) => id)).toEqual(Array.from({ length: 200 }, (_, index) => index + 1));
    expect(levels.filter(isFreeLevel).map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
  });
});
