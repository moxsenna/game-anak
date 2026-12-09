interface ChallengeLevel {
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

export interface DetectiveLevel extends ChallengeLevel {
  kind: "detective";
  animals: readonly GameToken[];
  gifts: readonly GameToken[];
  clues: readonly { animal: string; gift: string; excludes?: boolean }[];
}

export function checkAssignments(level: DetectiveLevel, assignments: Record<string, string>) {
  const gifts = level.animals.map(({ id }) => assignments[id]);
  if (gifts.some((gift) => !level.gifts.some(({ id }) => id === gift))) return "incomplete";
  if (new Set(gifts).size < gifts.length) return "duplicate";

  return level.clues.every(({ animal, gift, excludes }) => (assignments[animal] === gift) !== Boolean(excludes))
    ? "correct"
    : "incorrect";
}

export interface Cell {
  x: number;
  y: number;
}

export interface ShapesLevel extends ChallengeLevel {
  kind: "shapes";
  target: readonly string[];
  pieces: readonly { label: string; grid: readonly string[] }[];
}

export function filledCells(grid: readonly string[]): Cell[] {
  return grid.flatMap((row, y) => Array.from(row).flatMap((symbol, x) => symbol === "#" ? [{ x, y }] : []));
}

export function rotatedPiece(grid: readonly string[], turns: number) {
  let cells = filledCells(grid);
  for (let turn = 0; turn < turns; turn++) {
    cells = cells.map(({ x, y }) => ({ x: -y, y: x }));
  }
  const minX = Math.min(...cells.map(({ x }) => x));
  const minY = Math.min(...cells.map(({ y }) => y));
  return cells.map(({ x, y }) => ({ x: x - minX, y: y - minY })).sort((a, b) => a.y - b.y || a.x - b.x);
}

export function cellsAt(cells: readonly Cell[], anchor: Cell) {
  const first = cells[0];
  return cells.map(({ x, y }) => ({ x: anchor.x + x - first.x, y: anchor.y + y - first.y }));
}

export function cellKey({ x, y }: Cell) {
  return `${x},${y}`;
}

export type MachineTrait = "daun" | "bintang" | "garis" | "titik";
export type MachineSignal = "lampu" | "bel";

export interface MachineCard {
  id: string;
  traits: readonly MachineTrait[];
}

export interface MachineRule {
  traits: readonly MachineTrait[];
  signal: MachineSignal;
  match?: "any";
}

type MachineTask =
  | { direction: "predict"; card: MachineCard; options: readonly (readonly MachineSignal[])[] }
  | { direction: "reverse"; result: readonly MachineSignal[]; options: readonly MachineCard[] };

export interface MachineLevel extends ChallengeLevel {
  kind: "machine";
  rules: readonly MachineRule[];
  task: MachineTask;
}

export function machineResult(rules: readonly MachineRule[], card: MachineCard): MachineSignal[] {
  return [...new Set(rules.filter((rule) => {
    const hasTrait = (trait: MachineTrait) => card.traits.includes(trait);
    return rule.match === "any" ? rule.traits.some(hasTrait) : rule.traits.every(hasTrait);
  }).map(({ signal }) => signal))];
}

export function sameSignals(a: readonly MachineSignal[], b: readonly MachineSignal[]) {
  return a.length === b.length && a.every((signal) => b.includes(signal));
}

export interface TrainsLevel extends ChallengeLevel {
  kind: "trains";
  cars: readonly GameToken[];
  target: readonly string[];
  moveLimit: number;
}

export function swapNeighbors<T>(order: readonly T[], first: number, second: number) {
  if (Math.abs(first - second) !== 1 || Math.min(first, second) < 0 || Math.max(first, second) >= order.length) return null;
  const next = [...order];
  [next[first], next[second]] = [next[second], next[first]];
  return next;
}

export type MapColor = "red" | "yellow" | "blue";

export interface MapRegion extends Cell {
  id: string;
  width: number;
  height: number;
  fixed?: MapColor;
}

export interface RainbowLevel extends ChallengeLevel {
  kind: "rainbow";
  colors: readonly MapColor[];
  regions: readonly MapRegion[];
}

export function shareEdge(a: MapRegion, b: MapRegion) {
  const overlapX = Math.max(a.x, b.x) < Math.min(a.x + a.width, b.x + b.width);
  const overlapY = Math.max(a.y, b.y) < Math.min(a.y + a.height, b.y + b.height);
  const touchX = a.x + a.width === b.x || b.x + b.width === a.x;
  const touchY = a.y + a.height === b.y || b.y + b.height === a.y;
  return (touchX && overlapY) || (touchY && overlapX);
}

export function nextRainbowTurn(level: RainbowLevel, painting: Partial<Record<string, MapColor>>) {
  return level.regions
    .filter(({ id }) => !painting[id])
    .map((region) => {
      const neighbors = level.regions.flatMap((other) => {
        const color = painting[other.id];
        return color && shareEdge(region, other) ? [{ region: other, color }] : [];
      });
      const usedColors = new Set(neighbors.map(({ color }) => color));
      return { region, neighbors, usedColors };
    })
    .sort((a, b) => b.usedColors.size - a.usedColors.size)
    .at(0);
}

export function colorConflicts(regions: readonly MapRegion[], colors: Partial<Record<string, MapColor>>) {
  const conflicts = new Set<string>();
  regions.forEach((region, index) => {
    for (const other of regions.slice(index + 1)) {
      if (colors[region.id] && colors[region.id] === colors[other.id] && shareEdge(region, other)) {
        conflicts.add(region.id);
        conflicts.add(other.id);
      }
    }
  });
  return conflicts;
}

export interface StarsLevel extends ChallengeLevel {
  kind: "stars";
  total: number;
  moves: readonly number[];
  lastLoses?: boolean;
}

export function winningStarMoves(level: StarsLevel, remaining: number): number[] {
  const canWin = [Boolean(level.lastLoses)];
  for (let count = 1; count < remaining; count++) {
    canWin[count] = level.moves.some((move) => move <= count && !canWin[count - move]);
  }
  return level.moves.filter((move) => move <= remaining && !canWin[remaining - move]);
}

export type ChallengePuzzle = DetectiveLevel | ShapesLevel | MachineLevel | TrainsLevel | RainbowLevel | StarsLevel;
