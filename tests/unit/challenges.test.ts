import { describe, expect, it } from "vitest";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import {
  cellKey, cellsAt, checkAssignments, colorConflicts, filledCells, machineResult, nextRainbowTurn,
  rotatedPiece, sameSignals, shareEdge, swapNeighbors, winningStarMoves, type MapColor,
} from "@/lib/challenge-rules";
import { isFreeLevel } from "@/lib/level-access";
import { canTileShape } from "../../scripts/level-solvability";

function permutations<T>(items: readonly T[]): T[][] {
  if (items.length === 0) return [[]];
  return items.flatMap((item, index) => permutations(items.filter((_, pos) => pos !== index)).map((rest) => [item, ...rest]));
}

describe("new logic worlds", () => {
  it.each(Object.values(CHALLENGE_WORLDS))("has 25 consecutive levels, with only the first five free, for $title", ({ levels }) => {
    expect(levels.map(({ id }) => id)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
    expect(levels.filter(isFreeLevel).map(({ id }) => id)).toEqual([1, 2, 3, 4, 5]);
  });

  it.each(CHALLENGE_WORLDS.detective.levels)("has exactly one gift assignment for $title", (level) => {
    const choices = permutations(level.gifts.map(({ id }) => id));
    const solutions = choices.filter((gifts) => checkAssignments(level, Object.fromEntries(level.animals.map(({ id }, index) => [id, gifts[index]]))) === "correct");
    expect(solutions).toHaveLength(1);
  });

  it.each([
    [[1, 0, 0]],
    [[0, 0, 0], [1, 2, 0]],
    [[0, 0, 0], [0, 1, 0]],
    [[2, 1, 0], [1, 0, 0], [1, 0, 2]],
    [[0, 0, 0], [0, 2, 0], [1, 1, 2]],
  ].map((plan, index) => ({ level: CHALLENGE_WORLDS.shapes.levels[index], plan })))
    ("can fill the entire shape in level $level.id", ({ level, plan }) => {
      const placed = level.pieces.flatMap((piece, index) => {
        const [turns, x, y] = plan[index];
        return cellsAt(rotatedPiece(piece.grid, turns), { x, y });
      });
      expect(placed.map(cellKey).sort()).toEqual(filledCells(level.target).map(cellKey).sort());
    });

  it.each(CHALLENGE_WORLDS.shapes.levels)("has connected pieces that can cover the target in $title", (level) => {
    for (const piece of level.pieces) {
      const cells = filledCells(piece.grid);
      const reached = new Set([cellKey(cells[0])]);
      for (let scan = 0; scan < cells.length; scan++) {
        for (const cell of cells) {
          if (cells.some((other) => reached.has(cellKey(other))
            && Math.abs(other.x - cell.x) + Math.abs(other.y - cell.y) === 1)) {
            reached.add(cellKey(cell));
          }
        }
      }
      expect(reached.size).toBe(cells.length);
    }
    expect(canTileShape(level)).toBe(true);
  });

  it.each(CHALLENGE_WORLDS.machine.levels)("has one correct machine answer for $title", ({ task, rules }) => {
    const count = task.direction === "predict"
      ? task.options.filter((option) => sameSignals(option, machineResult(rules, task.card))).length
      : task.options.filter((option) => sameSignals(task.result, machineResult(rules, option))).length;
    expect(count).toBe(1);
  });

  it.each(CHALLENGE_WORLDS.trains.levels)("can order the cars within the move limit for $title", (level) => {
    let order = level.cars.map(({ id }) => id);
    let moves = 0;
    level.target.forEach((id, position) => {
      for (let current = order.indexOf(id); current > position; current--) {
        order = swapNeighbors(order, current, current - 1)!;
        moves++;
      }
    });
    expect(order).toEqual(level.target);
    expect(moves).toBeGreaterThan(0);
    expect(moves).toBeLessThanOrEqual(level.moveLimit);
  });

  it.each(CHALLENGE_WORLDS.rainbow.levels)("has a map coloring that respects fixed regions for $title", ({ regions, colors }) => {
    function canColor(index: number, assignment: Partial<Record<string, MapColor>>): boolean {
      if (colorConflicts(regions, assignment).size > 0) return false;
      if (index === regions.length) return true;
      const region = regions[index];
      const allowed = region.fixed ? [region.fixed] : colors;
      return allowed.some((color) => canColor(index + 1, { ...assignment, [region.id]: color }));
    }
    expect(canColor(0, {})).toBe(true);
  });

  it("allows colors to match across corners but not across sides", () => {
    const [a, b, , d] = CHALLENGE_WORLDS.rainbow.levels[1].regions;
    expect(shareEdge(a, b)).toBe(true);
    expect(shareEdge(a, d)).toBe(false);
  });

  it.each(CHALLENGE_WORLDS.rainbow.levels)("offers a way to finish after every correct choice in $title", (level) => {
    function checkTurns(painting: Partial<Record<string, MapColor>>) {
      const turn = nextRainbowTurn(level, painting);
      if (!turn) {
        expect(colorConflicts(level.regions, painting).size).toBe(0);
        return;
      }
      const choices = level.colors.filter((color) => !turn.usedColors.has(color));
      expect(choices.length).toBeGreaterThan(0);
      for (const color of choices) checkTurns({ ...painting, [turn.region.id]: color });
    }

    const clues = Object.fromEntries(level.regions.map(({ id, fixed }) => [id, fixed]));
    expect(nextRainbowTurn(level, clues)?.neighbors.length).toBeGreaterThan(0);
    checkTurns(clues);
  });

  it.each(CHALLENGE_WORLDS.stars.levels.slice(0, 5).map((level, index) => ({ level, expected: [2, 1, 2, 3, 2][index] })))
    ("has a winning opening move for $level.title", ({ level, expected }) => {
      expect(winningStarMoves(level, level.total)).toEqual([expected]);
      expect(winningStarMoves(level, 1)).toEqual(level.lastLoses ? [] : [1]);
    });

  it.each(CHALLENGE_WORLDS.stars.levels)("can be won against perfect play in $title", (level) => {
    expect(winningStarMoves(level, level.total).length).toBeGreaterThan(0);
  });
});
