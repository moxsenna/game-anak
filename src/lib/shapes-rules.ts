import { cellKey, cellsAt, filledCells, rotatedPiece, type Cell, type ShapePose, type ShapesLevel } from "./challenge-rules";

/** One way to lay a piece in the mould. `mask` has a bit for every square it covers. */
interface Placement extends ShapePose {
  mask: number;
}

const TURNS = [0, 1, 2, 3];
/** More solutions than this do not make a puzzle noticeably easier. */
const MANY = 64;

export const poseCells = (level: ShapesLevel, { piece, turns, flipped, anchor }: ShapePose): Cell[] =>
  cellsAt(rotatedPiece(level.pieces[piece].grid, turns, flipped), anchor);

/** How a square is called in a hint and for a screen reader. */
export function cellName({ secondMold }: Pick<ShapesLevel, "secondMold">, { x, y }: Cell): string {
  const isSecond = secondMold !== undefined && x >= secondMold;
  return `${secondMold === undefined ? "Baris" : `Cetakan ${isSecond ? "kanan" : "kiri"} baris`} ${y + 1}, kolom ${isSecond ? x - secondMold + 1 : x + 1}`;
}

/** Every place where the piece fits in the empty mould. Masks are numbers, so a mould has 30 squares at most. */
function placements(level: ShapesLevel, piece: number, free: number, matchMarks = true): Placement[] {
  const holes = filledCells(level.target);
  const bit = new Map(holes.map((hole, index) => [cellKey(hole), 1 << index]));
  const marks = new Map(holes.map((hole) => [cellKey(hole), hole.mark]));
  const found = new Map<number, Placement>();
  for (const flipped of level.canFlip ? [false, true] : [false]) {
    for (const turns of TURNS) {
      const cells = rotatedPiece(level.pieces[piece].grid, turns, flipped);
      for (const { x, y } of holes) {
        let mask = 0;
        const fits = cellsAt(cells, { x, y }).every((cell) => {
          const key = cellKey(cell);
          mask |= bit.get(key) ?? 0;
          return ((bit.get(key) ?? 0) & free) !== 0 && (!matchMarks || marks.get(key) === cell.mark);
        });
        // The first pose found needs the fewest turns.
        if (fits && !found.has(mask)) found.set(mask, { piece, turns, flipped, anchor: { x, y }, mask });
      }
    }
  }
  return [...found.values()];
}

/** The order for a mould that is filled from the top, or null when the pieces lock each other. */
export function orderFromTop(level: ShapesLevel, poses: readonly ShapePose[], below: readonly ShapePose[] = []): ShapePose[] | null {
  const covered = poses.map((pose) => poseCells(level, pose));
  const waiting = new Set(poses.keys());
  const order: ShapePose[] = [];
  const blocks = (upper: readonly Cell[], lower: readonly Cell[]) => lower.some((cell) => upper.some(({ x, y }) => x === cell.x && y < cell.y));
  const glued = below.map((pose) => poseCells(level, pose));
  if (glued.some((lid) => covered.some((cells) => blocks(lid, cells)))) return null;
  while (waiting.size) {
    const next = [...waiting].find((index) => [...waiting].every((other) => other === index || !blocks(covered[index], covered[other])));
    if (next === undefined) return null;
    waiting.delete(next);
    order.push(poses[next]);
  }
  return order;
}

/** Fills the mould in every way, up to `most`. The poses come in an order that can be played. */
export function findShapeSolutions(level: ShapesLevel, most = 1): ShapePose[][] {
  const holes = filledCells(level.target);
  const all = holes.length === 30 ? 0x3FFFFFFF : (1 << holes.length) - 1;
  const { glued = [] } = level;
  const index = new Map(holes.map((hole, position) => [cellKey(hole), position]));
  let free = all;
  for (const pose of glued) for (const cell of poseCells(level, pose)) free &= ~(1 << index.get(cellKey(cell))!);
  const byHole: Placement[][] = holes.map(() => []);
  level.pieces.forEach((_, piece) => {
    if (glued.some((pose) => pose.piece === piece)) return;
    for (const placement of placements(level, piece, free)) byHole[31 - Math.clz32(placement.mask & -placement.mask)].push(placement);
  });

  const solutions: ShapePose[][] = [];
  const chosen: Placement[] = [];
  function fill(left: number, used: number, turnsLeft: number) {
    if (solutions.length >= most) return;
    if (left === 0) {
      const poses = chosen.map(({ piece, turns, flipped, anchor }) => ({ piece, turns, flipped, anchor }));
      const order = level.fromTop ? orderFromTop(level, poses, glued) : poses;
      if (order) solutions.push(order);
      return;
    }
    for (const placement of byHole[31 - Math.clz32(left & -left)]) {
      if ((placement.mask & left) !== placement.mask || used & (1 << placement.piece) || placement.turns > turnsLeft) continue;
      chosen.push(placement);
      fill(left & ~placement.mask, used | (1 << placement.piece), turnsLeft - placement.turns);
      chosen.pop();
    }
  }
  fill(free, 0, level.turnLimit ?? Infinity);
  return solutions;
}

/** The easiest solution to play: the fewest turns. */
export function bestShapeSolution(level: ShapesLevel): ShapePose[] {
  const taps = (poses: readonly ShapePose[]) => poses.reduce((sum, { turns, flipped }) => sum + turns + (flipped ? 1 : 0), 0);
  return findShapeSolutions(level, MANY).sort((a, b) => taps(a) - taps(b))[0] ?? [];
}

/**
 * Bits of search: how many places each loose piece could go, minus the bits won by having several solutions.
 * Turning, flipping, planning the order and saving turns are work on top of that.
 */
export function shapesDifficulty(level: ShapesLevel): number {
  const { glued = [], turnLimit, fromTop, canFlip, secondMold } = level;
  const holes = filledCells(level.target);
  const position = new Map(holes.map((hole, index) => [cellKey(hole), index]));
  let free = holes.length === 30 ? 0x3FFFFFFF : (1 << holes.length) - 1;
  for (const pose of glued) for (const cell of poseCells(level, pose)) free &= ~(1 << position.get(cellKey(cell))!);
  const loose = level.pieces.flatMap((_, piece) => glued.some((pose) => pose.piece === piece) ? [] : [piece]);
  // A piece with the wrong picture still looks as if it fits, so the pictures are left out here.
  const search = loose.reduce((sum, piece) => sum + Math.log2(1 + placements(level, piece, free, false).length), 0);
  const solutions = findShapeSolutions(level, MANY);
  const best = bestShapeSolution(level);
  const turns = best.reduce((sum, pose) => sum + pose.turns, 0);
  const flips = best.filter(({ flipped }) => flipped).length;
  const covered = best.map((pose) => poseCells(level, pose));
  const orders = fromTop ? covered.reduce((sum, lower, index) =>
    sum + covered.slice(index + 1).filter((upper) => upper.some((a) => lower.some((b) => a.x === b.x && a.y < b.y))).length, 0) : 0;
  const rules = (canFlip ? 1 : 0) + (secondMold ? 2 : 0) + (holes.some(({ mark }) => mark) ? 1 : 0)
    + (fromTop ? 3 + orders / 2 : 0) + (turnLimit === undefined ? 0 : 2 + 4 / (1 + turnLimit - turns));
  return Math.round((search - Math.log2(solutions.length) + turns / 2 + flips + rules) * 10) / 10;
}
