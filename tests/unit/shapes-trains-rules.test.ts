import { describe, expect, it } from "vitest";
import { readMold, SHAPES_LEVELS } from "@/data/challenges/shapes";
import { readRoute, TRAINS_LEVELS } from "@/data/challenges/trains";
import { AGE_GROUPS } from "@/lib/age-group";
import type { ShapesLevel, TrainsLevel } from "@/lib/challenge-rules";
import { challengeHints } from "@/lib/coach-hints";
import { findShapeSolutions } from "@/lib/shapes-rules";
import { moveCar, moveTrain, ordersFromClues, solveYard, startYard } from "@/lib/trains-rules";
import { tuning as shapesTuning } from "@/lib/tuning/shapes";
import { tuning as trainsTuning } from "@/lib/tuning/trains";
import { shapesProblem, trainsProblem } from "../../scripts/world-checks";

const mold = (text: string): ShapesLevel => ({ kind: "shapes", id: 1, title: "", hint: "", ...readMold(text) });
const train = (text: string): TrainsLevel => ({ kind: "trains", id: 1, title: "", hint: "", ...readRoute(text) });

describe.each(AGE_GROUPS)("ages %s", (age) => {
  it("can finish every mould, with hints that name every step", () => {
    for (const level of SHAPES_LEVELS.map((item) => shapesTuning.forAge(item, age))) {
      expect(shapesProblem(level), `level ${level.id}`).toBeNull();
      expect(challengeHints(level).join(" ")).not.toMatch(/undefined|NaN/);
      expect(level.pieces.length).toBeLessThanOrEqual(8);
      expect(Math.max(...level.target.map((row) => row.length))).toBeLessThanOrEqual(7);
    }
  });

  it("can send off every train, with hints that name every step", () => {
    for (const level of TRAINS_LEVELS.map((item) => trainsTuning.forAge(item, age))) {
      expect(trainsProblem(level), `level ${level.id}`).toBeNull();
      expect(challengeHints(level).join(" ")).not.toMatch(/undefined|NaN/);
      expect(level.cars.length).toBeLessThanOrEqual(7);
    }
  });
});

it("gives every level its own title", () => {
  for (const levels of [SHAPES_LEVELS, TRAINS_LEVELS]) expect(new Set(levels.map(({ title }) => title)).size).toBe(200);
});

describe("moulds", () => {
  it("only fills a mould with a mirrored piece when pieces can be flipped", () => {
    expect(findShapeSolutions(mold("##./.## .##/##."))).toHaveLength(0);
    expect(findShapeSolutions(mold("##./.## .##/##. f"))).toHaveLength(1);
  });

  it("matches the pictures, and counts the turns", () => {
    expect(findShapeSolutions(mold("1# ##"))).toHaveLength(0);
    expect(findShapeSolutions(mold("1# #1"), 9)[0][0].turns).toBe(2);
    expect(findShapeSolutions(mold("1# #1 =1"))).toHaveLength(0);
  });

  it("lets the lower piece go in first when pieces come from the top", () => {
    expect(findShapeSolutions(mold("##/## ##,## v"))[0].map(({ anchor }) => anchor.y)).toEqual([1, 0]);
  });
});

describe("trains", () => {
  const order = ["cat", "rabbit", "bear", "fox"];

  it("swaps neighbours, any two, or turns a group", () => {
    expect(moveTrain({ move: "next" }, order, "cat", "bear")).toBeNull();
    expect(moveTrain({ move: "any" }, order, "cat", "bear")).toEqual(["bear", "rabbit", "cat", "fox"]);
    expect(moveTrain({ move: "turn" }, order, "cat", "fox")).toEqual(["fox", "bear", "rabbit", "cat"]);
  });

  it("moves chained carriages together", () => {
    expect(moveTrain({ move: "next", coupled: [["rabbit", "bear"]] }, order, "cat", "bear")).toEqual(["rabbit", "bear", "cat", "fox"]);
  });

  it("finds the only order that fits the clues", () => {
    expect(ordersFromClues(train("abc>cab 2 n !Fc,Nab"))).toEqual([["bear", "cat", "rabbit"]]);
    expect(ordersFromClues(train("abc>cab 2 n !H *5,1,9"))).toEqual([["bear", "cat", "rabbit"]]);
  });

  it("knows when carriages on a siding block each other", () => {
    const level = train("abc>abc 1 s =3");
    const parked = moveCar(level, startYard(level), { car: "cat", to: 0 })!;
    expect(solveYard(level, parked)).not.toBeNull();
    expect(solveYard(level, moveCar(level, parked, { car: "rabbit", to: 0 })!)).toBeNull();
  });
});
