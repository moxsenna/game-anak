import type { AgeGroup } from "./age-group";
import { cellKey, type Cell, type ChallengeLevel } from "./challenge-rules";

export type SpringColor = "blue" | "pink";
/** Purple is what blue and pink make together. Only gardens with purple flowers allow it. */
export type WaterColor = SpringColor | "purple";
/** 0 up, 1 right, 2 down, 3 left. One tap adds 1. */
export type Side = 0 | 1 | 2 | 3;
export type PipeKind = "straight" | "bend" | "tee" | "cross" | "bridge" | "valve";

export interface GardenPuzzle {
  /**
   * The garden with every pipe in its right place, one symbol per tile:
   * B P springs with blue and pink water, b p flowers that want that water, m flowers that want both, o rock, . grass,
   * ─ │ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ pipes, ╪ a bridge that keeps its two streams apart,
   * ↑ → ↓ ← one-way pipes that let water through in that direction only.
   */
  map: readonly string[];
  /** For every pipe the number of taps that brings it from the start into its right place, or # when it is rusted stuck. */
  taps: readonly string[];
  /** Finishing in this many taps or fewer is praised. */
  tapTarget?: number;
  /** No more taps than this. The child can always start over. */
  tapLimit?: number;
}

export interface GardenLevel extends ChallengeLevel, GardenPuzzle {
  kind: "garden";
  ages?: Partial<Record<AgeGroup, GardenPuzzle>>;
}

const PIPES: Record<string, { kind: PipeKind; turn: number }> = {
  "│": { kind: "straight", turn: 0 }, "─": { kind: "straight", turn: 1 },
  "└": { kind: "bend", turn: 0 }, "┌": { kind: "bend", turn: 1 }, "┐": { kind: "bend", turn: 2 }, "┘": { kind: "bend", turn: 3 },
  "├": { kind: "tee", turn: 0 }, "┬": { kind: "tee", turn: 1 }, "┤": { kind: "tee", turn: 2 }, "┴": { kind: "tee", turn: 3 },
  "┼": { kind: "cross", turn: 0 }, "╪": { kind: "bridge", turn: 0 },
  "↑": { kind: "valve", turn: 0 }, "→": { kind: "valve", turn: 1 }, "↓": { kind: "valve", turn: 2 }, "←": { kind: "valve", turn: 3 },
};

/** Openings of an unturned pipe. Openings in the same list are connected inside the pipe. */
export const PIPE_CHANNELS: Record<PipeKind, readonly (readonly Side[])[]> = {
  straight: [[0, 2]], bend: [[0, 1]], tee: [[0, 1, 2]], cross: [[0, 1, 2, 3]], bridge: [[0, 2], [1, 3]], valve: [[0, 2]],
};

const SPRINGS: Partial<Record<string, SpringColor>> = { B: "blue", P: "pink" };
const FLOWERS: Partial<Record<string, WaterColor>> = { b: "blue", p: "pink", m: "purple" };
const STEPS: readonly Cell[] = [{ x: 0, y: -1 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: -1, y: 0 }];

export const SIDES: readonly Side[] = [0, 1, 2, 3];
export const turned = (side: number, turns: number) => (((side + turns) % 4) + 4) % 4 as Side;
export const opposite = (side: Side) => turned(side, 2);
export const beside = ({ x, y }: Cell, side: Side): Cell => ({ x: x + STEPS[side].x, y: y + STEPS[side].y });

export type GardenTile = Cell & { key: string } & (
  | { type: "pipe"; pipe: PipeKind; fixed: boolean; /** Quarter turns at the start. */ start: number; /** Taps from the start to the right place. */ taps: number }
  | { type: "spring"; color: SpringColor }
  | { type: "flower"; color: WaterColor }
  | { type: "rock" | "grass" }
);
export type PipeTile = Extract<GardenTile, { type: "pipe" }>;

/** Number of taps so far for every pipe that was tapped. */
export type GardenTaps = Readonly<Partial<Record<string, number>>>;

export function gardenTiles({ map, taps }: Pick<GardenPuzzle, "map" | "taps">): GardenTile[] {
  return map.flatMap((row, y) => [...row].map((symbol, x): GardenTile => {
    const place = { x, y, key: cellKey({ x, y }) };
    const pipe = PIPES[symbol];
    if (pipe) {
      const mark = taps[y][x];
      const needed = mark === "#" ? 0 : Number(mark);
      return { ...place, type: "pipe", pipe: pipe.kind, fixed: mark === "#", start: turned(pipe.turn, -needed), taps: needed };
    }
    const [spring, flower] = [SPRINGS[symbol], FLOWERS[symbol]];
    if (spring) return { ...place, type: "spring", color: spring };
    if (flower) return { ...place, type: "flower", color: flower };
    return { ...place, type: symbol === "o" ? "rock" : "grass" };
  }));
}

export const pipeTurns = (tile: PipeTile, taps: GardenTaps) => tile.start + (taps[tile.key] ?? 0);
export const pipeChannels = (tile: PipeTile, turns: number) => PIPE_CHANNELS[tile.pipe].map((sides) => sides.map((side) => turned(side, turns)));
/** The channel that lets water in on this side, or -1. A one-way pipe only lets it in at its tail. */
function inletChannel(tile: PipeTile, turns: number, side: Side) {
  if (tile.pipe === "valve" && side !== turned(2, turns)) return -1;
  return pipeChannels(tile, turns).findIndex((sides) => sides.includes(side));
}
/** The taps that solve the level as it was drawn. */
export const drawnSolution = (tiles: readonly GardenTile[]): GardenTaps =>
  Object.fromEntries(tiles.flatMap((tile) => tile.type === "pipe" && tile.taps ? [[tile.key, tile.taps]] : []));

export interface Stream {
  color: WaterColor | "mixed";
  /** Where the water comes in. */
  inlet: Side;
  /** Pipes between the spring and here, so the water can arrive one pipe at a time. */
  order: number;
}

export interface GardenFlow {
  /** By tile key and channel number, such as "1,0/0". */
  streams: ReadonlyMap<string, Stream>;
  /** Flowers that get the water they want. */
  happy: ReadonlySet<string>;
  /** Flowers that get the wrong water. */
  upset: ReadonlySet<string>;
  /** Purple flowers that have only one of their two colours so far. */
  half: ReadonlySet<string>;
  /** Open ends that water runs out of. */
  leaks: readonly (Cell & { key: string; side: Side; order: number })[];
  /** Two colours met in a garden without purple flowers. */
  mixed: boolean;
  isSolved: boolean;
}

/** Lets the water run from every spring through all pipes that touch. */
export function runWater(tiles: readonly GardenTile[], taps: GardenTaps): GardenFlow {
  const byKey = new Map(tiles.map((tile) => [tile.key, tile]));
  const streams = new Map<string, Stream>();
  const reached = new Map<string, Set<SpringColor>>();
  const leaks = new Map<string, GardenFlow["leaks"][number]>();
  const wantsPurple = tiles.some((tile) => tile.type === "flower" && tile.color === "purple");
  let met = false;

  for (const color of ["blue", "pink"] as const) {
    const visited = new Set<string>();
    const queue: { tile: GardenTile; inlet: Side; order: number }[] = [];
    /** Water leaves `from` on `side`. */
    const pour = (from: GardenTile, side: Side, order: number) => {
      const tile = byKey.get(cellKey(beside(from, side)));
      const isOpen = tile?.type === "pipe" && pipeChannels(tile, pipeTurns(tile, taps)).some((sides) => sides.includes(opposite(side)));
      if (tile?.type === "flower") reached.set(tile.key, (reached.get(tile.key) ?? new Set()).add(color));
      else if (tile?.type === "spring") met ||= tile.color !== color;
      else if (tile && isOpen) queue.push({ tile, inlet: opposite(side), order });
      else if (from.type === "pipe") leaks.set(`${from.key}/${side}`, { x: from.x, y: from.y, key: from.key, side, order });
    };

    for (const tile of tiles) if (tile.type === "spring" && tile.color === color) for (const side of SIDES) pour(tile, side, 0);
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { tile, inlet, order } = next;
      if (tile.type !== "pipe") continue;
      const channels = pipeChannels(tile, pipeTurns(tile, taps));
      const channel = inletChannel(tile, pipeTurns(tile, taps), inlet);
      // Water that meets the front of a one-way pipe just stops there.
      if (channel < 0) continue;
      const id = `${tile.key}/${channel}`;
      if (visited.has(id)) continue;
      visited.add(id);
      const other = streams.get(id);
      met ||= other !== undefined;
      streams.set(id, { color: other ? wantsPurple ? "purple" : "mixed" : color, inlet: other?.inlet ?? inlet, order: other?.order ?? order });
      for (const side of channels[channel]) if (side !== inlet) pour(tile, side, order + 1);
    }
  }

  const flowers = tiles.flatMap((tile) => tile.type === "flower" ? [tile] : []);
  const keys = (wanted: (tile: typeof flowers[number], water: Set<SpringColor>) => boolean) =>
    new Set(flowers.filter((tile) => wanted(tile, reached.get(tile.key) ?? new Set())).map(({ key }) => key));
  const happy = keys(({ color }, water) => color === "purple" ? water.size === 2 : water.size === 1 && water.has(color));
  const half = keys(({ color }, water) => color === "purple" && water.size === 1);
  const upset = keys(({ key }, water) => water.size > 0 && !happy.has(key) && !half.has(key));
  const mixed = met && !wantsPurple;
  return { streams, happy, upset, half, leaks: [...leaks.values()], mixed, isSolved: !mixed && leaks.size === 0 && happy.size === flowers.length };
}

/** The way from a spring to every flower in the finished garden, for the hints. A purple flower has one from each spring. */
export function waterRoutes(level: GardenPuzzle): { color: SpringColor; sides: Side[] }[] {
  const tiles = gardenTiles(level);
  const byKey = new Map(tiles.map((tile) => [tile.key, tile]));
  const solution = drawnSolution(tiles);
  const routes: { color: SpringColor; sides: Side[] }[] = [];
  for (const spring of tiles) {
    if (spring.type !== "spring") continue;
    const visited = new Set<string>();
    const queue = SIDES.map((side) => ({ from: spring as GardenTile, sides: [side] }));
    for (let next = queue.shift(); next; next = queue.shift()) {
      const side = next.sides.at(-1)!;
      const tile = byKey.get(cellKey(beside(next.from, side)));
      if (tile?.type === "flower" && next.from !== spring && !visited.has(tile.key)) {
        visited.add(tile.key);
        routes.push({ color: spring.color, sides: next.sides });
      }
      if (tile?.type !== "pipe") continue;
      const channels = pipeChannels(tile, pipeTurns(tile, solution));
      const channel = inletChannel(tile, pipeTurns(tile, solution), opposite(side));
      if (channel < 0 || visited.has(`${tile.key}/${channel}`)) continue;
      visited.add(`${tile.key}/${channel}`);
      for (const out of channels[channel]) if (out !== opposite(side)) queue.push({ from: tile, sides: [...next.sides, out] });
    }
  }
  return routes;
}
