import type { DetectiveLevel } from "./detective-rules";
import type { GardenLevel } from "./garden-rules";
import type { MachineLevel } from "./machine-rules";
import type { StarsLevel } from "./stars-rules";

export interface ChallengeLevel {
  id: number;
  title: string;
  hint: string;
  free?: boolean;
}

export interface GameToken {
  id: string;
  label: string;
  icon: string;
}

export interface Cell {
  x: number;
  y: number;
  /** The little picture on this square: "1", "2" or "3". */
  mark?: string;
}

export interface ShapesPiece {
  label: string;
  /** "." is empty, "#" is wood, and "1" to "3" is wood with a little picture. */
  grid: readonly string[];
}

/** Where a piece goes, seen from the way it lies on the table at the start. It is flipped first, then turned. */
export interface ShapePose {
  piece: number;
  turns: number;
  flipped?: boolean;
  /** The square for the first cell of the piece, reading from the top left. */
  anchor: Cell;
}

export interface ShapesLevel extends ChallengeLevel {
  kind: "shapes";
  /** Same signs as a piece. A picture only accepts the same picture. */
  target: readonly string[];
  /** Sometimes more pieces than the mould needs. */
  pieces: readonly ShapesPiece[];
  /** Pieces that are in the mould from the start and stay there. */
  glued?: readonly ShapePose[];
  /** Pieces can be turned over (Bab 3+). */
  canFlip?: boolean;
  /** How many times a piece may be turned in total (Bab 6+). */
  turnLimit?: number;
  /** Pieces slide in from the top, so nothing may lie above them (Bab 7+). */
  fromTop?: boolean;
  /** Column where the second mould begins (Bab 5+). */
  secondMold?: number;
  ages?: Partial<Record<"5-6" | "9+", Partial<Omit<ShapesLevel, "id" | "kind" | "ages">>>>;
}

export function filledCells(grid: readonly string[]): Cell[] {
  return grid.flatMap((row, y) => Array.from(row).flatMap((symbol, x) =>
    symbol === "." ? [] : [symbol === "#" ? { x, y } : { x, y, mark: symbol }]));
}

export function rotatedPiece(grid: readonly string[], turns: number, flipped = false): Cell[] {
  let cells = filledCells(grid);
  if (flipped) cells = cells.map((cell) => ({ ...cell, x: -cell.x }));
  for (let turn = 0; turn < turns; turn++) {
    cells = cells.map((cell) => ({ ...cell, x: -cell.y, y: cell.x }));
  }
  const minX = Math.min(...cells.map(({ x }) => x));
  const minY = Math.min(...cells.map(({ y }) => y));
  return cells.map((cell) => ({ ...cell, x: cell.x - minX, y: cell.y - minY })).sort((a, b) => a.y - b.y || a.x - b.x);
}

export function cellsAt(cells: readonly Cell[], anchor: Cell): Cell[] {
  const first = cells[0];
  return cells.map((cell) => ({ ...cell, x: anchor.x + cell.x - first.x, y: anchor.y + cell.y - first.y }));
}

export function cellKey({ x, y }: Cell) {
  return `${x},${y}`;
}

export interface TrainCar extends GameToken {
  /** Shown on the carriage when the order depends on it. */
  weight?: number;
}

export type TrainClue =
  | { kind: "first" | "last"; car: string }
  /** `car` is somewhere in front of `other`, or with "next" right in front of it. */
  | { kind: "before" | "next"; car: string; other: string }
  | { kind: "heavy-first" | "light-first" };

export interface TrainsLevel extends ChallengeLevel {
  kind: "trains";
  cars: readonly TrainCar[];
  target: readonly string[];
  moveLimit: number;
  /**
   * What one move does. "next": neighbours change places. "any": the crane swaps two carriages (Bab 2).
   * "turn": the turntable reverses a group (Bab 4). "siding": carriages leave one by one, through sidings (Bab 6).
   */
  move?: "next" | "any" | "turn" | "siding";
  /** Neighbours that are chained together and move as one (Bab 5). */
  coupled?: readonly (readonly [string, string])[];
  /** How many carriages fit on each siding. */
  sidings?: readonly number[];
  /** With clues there is no picture of the order (Bab 3). */
  clues?: readonly TrainClue[];
  ages?: Partial<Record<"5-6" | "9+", Partial<Omit<TrainsLevel, "id" | "kind" | "ages">>>>;
}


export type ChallengePuzzle = DetectiveLevel | ShapesLevel | MachineLevel | TrainsLevel | GardenLevel | StarsLevel;
