import { cellKey, filledCells, type ShapesLevel, type TrainsLevel } from "../src/lib/challenge-rules";
import { drawnSolution, gardenTiles, runWater, type GardenPuzzle } from "../src/lib/garden-rules";
import { machineResult, proofCards, runChanges, sameSignals, sameToy, solvePrograms, type MachinePuzzle } from "../src/lib/machine-rules";
import { findShapeSolutions, orderFromTop, poseCells } from "../src/lib/shapes-rules";
import { canWinStars, isStarsPlayable, startStars, type StarsPuzzle } from "../src/lib/stars-rules";
import { freeCars, isNextInTrain, moveCar, moveTrain, ordersFromClues, solveTrains, solveYard, startYard } from "../src/lib/trains-rules";
import { fewestTaps } from "./garden-solver";

/** What is wrong with a puzzle of Mesin Kalau-Maka, or null. */
export function machineProblem({ rules, task }: MachinePuzzle): string | null {
  const exactlyOne = (count: number) => count === 1 ? null : `${count} right answers`;
  switch (task.direction) {
    case "predict": return exactlyOne(task.options.filter((option) => sameSignals(option, machineResult(rules, task.card))).length);
    case "reverse": return exactlyOne(task.options.filter((card) => sameSignals(task.result, machineResult(rules, card))).length);
    case "change": return exactlyOne(task.options.filter((toy) => sameToy(toy, runChanges(task.toy, task.steps).at(-1)!)).length);
    case "secret": {
      const proof = proofCards(task);
      if (!proof) return "the cards cannot tell the guesses apart";
      return proof.length > (task.tries ?? task.tests.length) ? "too few tries" : null;
    }
    case "program": return solvePrograms(task).length ? null : "no program reaches the goal";
  }
}

/** What is wrong with a garden, or null. */
export function gardenProblem(level: GardenPuzzle): string | null {
  const { map, taps, tapTarget, tapLimit } = level;
  if (map.some((row, y) => row.length !== map[0].length || row.length !== taps[y]?.length)) return "rows and taps differ in size";
  const tiles = gardenTiles(level);
  const start = runWater(tiles, {});
  if (start.isSolved || start.happy.size) return "a flower has water from the start";
  if (!runWater(tiles, drawnSolution(tiles)).isSolved) return "the drawn garden is not solved";
  if (new Set(tiles.map(cellKey)).size !== tiles.length) return "two tiles on one place";
  const fewest = fewestTaps(level);
  return fewest === null || fewest > Math.min(tapTarget ?? Infinity, tapLimit ?? Infinity) ? `needs ${fewest} taps` : null;
}

/** What is wrong with a game of Rebut Bintang, or null. The child can win against a Kiko that makes no mistakes. */
export function starsProblem(level: StarsPuzzle): string | null {
  const perfect = { ...level, kikoSees: undefined };
  if (!isStarsPlayable(perfect)) return "someone can get stuck";
  return level.choosesFirst || canWinStars(perfect, startStars(perfect)) ? null : "the child cannot win";
}

/** What is wrong with a mould of Bengkel Bentuk, or null. Plays the solution, instead of trusting the solver. */
export function shapesProblem(level: ShapesLevel): string | null {
  for (const { label, grid } of level.pieces) {
    const cells = filledCells(grid);
    const reached = cells.slice(0, 1);
    for (const at of reached) reached.push(...cells.filter((cell) => !reached.includes(cell) && Math.abs(cell.x - at.x) + Math.abs(cell.y - at.y) === 1));
    if (!cells.length || reached.length !== cells.length) return `${label} is not one piece`;
  }
  const [solution] = findShapeSolutions(level, 1);
  if (!solution?.length) return "no solution";
  const { glued = [], turnLimit = Infinity } = level;
  if (solution.reduce((sum, { turns }) => sum + turns, 0) > turnLimit) return "too many turns";
  if (!level.canFlip && solution.some(({ flipped }) => flipped)) return "flips a piece";
  if (new Set([...glued, ...solution].map(({ piece }) => piece)).size !== glued.length + solution.length) return "uses a piece twice";
  if (level.fromTop && !orderFromTop(level, solution, glued)) return "pieces lock each other";
  const square = (cell: { x: number; y: number; mark?: string }) => cellKey(cell) + (cell.mark ?? "");
  const covered = [...glued, ...solution].flatMap((pose) => poseCells(level, pose)).map(square).sort();
  return covered.join() === filledCells(level.target).map(square).sort().join() ? null : "the mould is not filled";
}

/** What is wrong with a train of Tukar Gerbong, or null. */
export function trainsProblem(level: TrainsLevel): string | null {
  const order = level.cars.map(({ id }) => id);
  if (order.toSorted().join() !== level.target.toSorted().join() || new Set(order).size !== order.length) return "other carriages than on the sign";
  if (order.join() === level.target.join()) return "ready from the start";
  if (level.clues && ordersFromClues(level).map(String).join("|") !== level.target.join()) return "the clues do not give one order";
  if (level.move === "siding") {
    let yard = startYard(level);
    for (const step of solveYard(level, yard) ?? []) {
      const next = moveCar(level, yard, step);
      if (!next || !freeCars(yard).includes(step.car) || (step.to === "train" && !isNextInTrain(level, yard, step.car))) return "a move that is not allowed";
      yard = next;
    }
    return yard.train.join() === level.target.join() ? null : "the train cannot leave";
  }
  const steps = solveTrains(level);
  const end = steps.reduce<string[] | null>((now, [first, second]) => now && moveTrain(level, now, first, second), order);
  return end?.join() !== level.target.join() ? "the train cannot leave" : steps.length > level.moveLimit ? `needs ${steps.length} moves` : null;
}
