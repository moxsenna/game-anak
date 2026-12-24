import { describe, expect, it } from "vitest";
import { canReachMazeGoal } from "../../scripts/level-solvability";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS, PATTERN_LEVELS, TARGET_BEGINNER_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLDS } from "@/data/logic-levels";
import { cellKey, cellsAt, checkAssignments, colorConflicts, filledCells, rotatedPiece, swapNeighbors } from "@/lib/challenge-rules";
import {
  balanceHints,
  challengeHints,
  mazeHints,
  patternHints,
  solveDetective,
  solveMaze,
  solveRainbow,
  solveShapes,
  solveTarget,
  solveTrains,
  sortingHints,
  storyHints,
  targetHints,
  type CoachHints,
} from "@/lib/coach-hints";
import { evaluateTargetSelection } from "@/lib/target-selection";

const allHints: [string, readonly { id: number }[], (level: never) => CoachHints][] = [
  ["balance", BALANCE_LEVELS, balanceHints],
  ["balance 5–6", BALANCE_BEGINNER_LEVELS, balanceHints],
  ["target", TARGET_LEVELS, targetHints],
  ["target 5–6", TARGET_BEGINNER_LEVELS, targetHints],
  ["pattern", PATTERN_LEVELS, patternHints],
  ["maze", LOGIC_WORLDS.maze.levels, mazeHints],
  ["sorting", LOGIC_WORLDS.sorting.levels, sortingHints],
  ["story", LOGIC_WORLDS.story.levels, storyHints],
  ...Object.entries(CHALLENGE_WORLDS).map(([id, { levels }]) =>
    [id, levels, challengeHints] as [string, readonly { id: number }[], (level: never) => CoachHints]),
];

it.each(allHints)("gives three complete, different hints for every %s level", (_, levels, hints) => {
  for (const level of levels) {
    const lines = hints(level as never);
    expect(lines).toHaveLength(3);
    for (const line of lines) {
      expect(line, `level ${level.id}`).toMatch(/^[\p{Lu}“].*[.!?]$/u);
      expect(line, `level ${level.id}`).not.toMatch(/undefined|null|NaN|Infinity|kartu 0/);
    }
    expect(lines[0], `level ${level.id}`).not.toBe(lines[2]);
  }
});

describe("answers Kiko gives away", () => {
  it("balances each scale", () => {
    for (const level of [...BALANCE_LEVELS, ...BALANCE_BEGINNER_LEVELS]) {
      const answer = balanceHints(level)[2];
      const [left, right] = [level.left, level.rightFixed].map((side) => side.reduce((sum, value) => sum + value, 0));
      const numbers = answer.match(/\d+/g)!.map(Number);
      const moved = /^Pindahkan balok (\d+) dari sisi (kiri|kanan)/.exec(answer);
      const swapped = /^Ganti balok (\d+) di sisi (kiri|kanan) dengan (\d+)/.exec(answer);
      if (moved) {
        const [side, change] = moved[2] === "kiri" ? [level.left, -1] : [level.rightFixed, 1];
        expect(side).toContain(numbers[0]);
        expect(left + change * numbers[0]).toBe(right - change * numbers[0]);
      } else if (swapped) {
        const [side, change] = swapped[2] === "kiri" ? [level.left, 1] : [level.rightFixed, -1];
        expect(side).toContain(numbers[0]);
        expect(level.choices).toContain(numbers[1]);
        expect(left + change * (numbers[1] - numbers[0])).toBe(right);
      } else if (level.mode === "mystery") {
        expect(numbers).toEqual([level.mysteryValue]);
        expect(left + numbers[0]).toBe(right);
      } else if (level.slotCount === 2) {
        const [a, b] = numbers;
        expect(level.choices).toEqual(expect.arrayContaining([a, b]));
        if (level.slotSide === "both") expect(left + a).toBe(right + b);
        else expect(level.slotSide === "left" ? left + a + b : left).toBe(level.slotSide === "left" ? right : right + a + b);
      } else {
        const full = left + (level.mode === "two-scales" ? level.mysteryValue! : 0);
        expect(level.choices).toContain(numbers[0]);
        expect(level.slotSide === "left" ? full + numbers[0] : full).toBe(level.slotSide === "left" ? right : right + numbers[0]);
      }
    }
  });

  it("reaches each target with cards that are still free", () => {
    for (const level of [...TARGET_LEVELS, ...TARGET_BEGINNER_LEVELS]) {
      const answers = solveTarget(level);
      expect(answers.length, `level ${level.id}`).toBeGreaterThanOrEqual(level.distinctCombos ?? 1);
      for (const answer of answers) expect(evaluateTargetSelection(level, answer.indices, answer).isSolved).toBe(true);
      const equations = targetHints(level)[2].match(/[\d+− ]+= \d+/g)!;
      expect(equations.length).toBe(level.secondTarget !== undefined ? 2 : level.distinctCombos ?? 1);
      for (const equation of equations) {
        const [sum, goal] = equation.replaceAll("−", "-").replaceAll(" ", "").split("=");
        expect(sum.match(/[+-]?\d+/g)!.reduce((total, term) => total + Number(term), 0), equation).toBe(Number(goal));
      }
    }
  });

  it("walks every maze to the flag", () => {
    const step = { atas: [0, -1], bawah: [0, 1], kiri: [-1, 0], kanan: [1, 0] } as Record<string, number[]>;
    for (const { id, rows } of LOGIC_WORLDS.maze.levels) {
      expect(canReachMazeGoal({ rows } as never)).toBe(true);
      const path = solveMaze({ rows });
      let y = rows.findIndex((row) => row.includes("S"));
      let x = rows[y].indexOf("S");
      for (const name of path) {
        const [dx, dy] = step[name];
        do {
          x += dx;
          y += dy;
          expect(rows[y]?.[x] ?? "X", `level ${id}`).not.toBe("X");
        } while (rows[y][x] === "I" && rows[y + dy]?.[x + dx] && rows[y + dy][x + dx] !== "X");
      }
      expect(rows[y][x], `level ${id}`).toBe("G");
    }
  });

  it("solves every challenge world", () => {
    for (const level of CHALLENGE_WORLDS.detective.levels) {
      if (level.kind === "detective") expect(checkAssignments(level, solveDetective(level))).toBe("correct");
    }
    for (const level of CHALLENGE_WORLDS.shapes.levels) {
      if (level.kind !== "shapes") continue;
      const covered = solveShapes(level).flatMap(({ piece, turns, anchor }) =>
        cellsAt(rotatedPiece(level.pieces[piece].grid, turns), anchor).map(cellKey));
      expect(covered.toSorted()).toEqual(filledCells(level.target).map(cellKey).toSorted());
    }
    for (const level of CHALLENGE_WORLDS.trains.levels) {
      if (level.kind !== "trains") continue;
      const swaps = solveTrains(level);
      const end = swaps.reduce<string[]>((order, [a, b]) =>
        swapNeighbors(order, order.indexOf(a), order.indexOf(b))!, level.cars.map(({ id }) => id));
      expect(end).toEqual(level.target);
      expect(swaps.length).toBeLessThanOrEqual(level.moveLimit);
    }
    for (const level of CHALLENGE_WORLDS.rainbow.levels) {
      if (level.kind !== "rainbow") continue;
      const colors = Object.fromEntries([...level.regions.map(({ id, fixed }) => [id, fixed]), ...solveRainbow(level)]);
      expect(Object.values(colors).every(Boolean)).toBe(true);
      expect(colorConflicts(level.regions, colors).size).toBe(0);
    }
  });
});
