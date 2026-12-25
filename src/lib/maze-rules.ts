import type { MazeLevel } from "@/data/logic-levels";

type Rows = MazeLevel["rows"];

export interface MazeSpot {
  x: number;
  y: number;
}

export interface MazeStep {
  dx: number;
  dy: number;
}

export interface MazeState extends MazeSpot {
  /** Fruits in the basket, as "x,y". */
  fruits: readonly string[];
  hasKey: boolean;
  doorOpen: boolean;
  /** Bridges that fell down behind Kiko, as "x,y". */
  collapsed: readonly string[];
  /** The last numbered lantern that was lit in order. */
  post: number;
  steps: number;
}

export const MAZE_STEPS = [
  { dx: 0, dy: -1, name: "atas" },
  { dx: 0, dy: 1, name: "bawah" },
  { dx: -1, dy: 0, name: "kiri" },
  { dx: 1, dy: 0, name: "kanan" },
] as const;

export const ONE_WAY: Partial<Record<string, MazeStep>> = {
  "^": { dx: 0, dy: -1 },
  v: { dx: 0, dy: 1 },
  "<": { dx: -1, dy: 0 },
  ">": { dx: 1, dy: 0 },
};

/** Snakes crawl to and fro: `H` sideways, `U` up and down. */
const SNAKES: Partial<Record<string, MazeStep>> = { H: { dx: 1, dy: 0 }, U: { dx: 0, dy: 1 } };
/** A snake never strays further than this from the place it starts at. */
const SNAKE_REACH = 2;

export const spotKey = ({ x, y }: MazeSpot) => `${x},${y}`;
const same = (a: MazeSpot, b: MazeSpot) => a.x === b.x && a.y === b.y;

export function findSpot(rows: Rows, tile: string): MazeSpot | undefined {
  const y = rows.findIndex((row) => row.includes(tile));
  return y < 0 ? undefined : { x: rows[y].indexOf(tile), y };
}

export const findSpots = (rows: Rows, tile: string): MazeSpot[] =>
  rows.flatMap((row, y) => [...row].flatMap((item, x) => item === tile ? [{ x, y }] : []));

/** How many numbered lanterns have to be lit before the chest opens. */
export const postCount = (rows: Rows) => findSpot(rows, "2") ? 2 : findSpot(rows, "1") ? 1 : 0;

/** What Kiko still has to do before the chest opens, or null when it is open. */
export function goalNeeds(rows: Rows, { fruits, hasKey, post }: Pick<MazeState, "fruits" | "hasKey" | "post">): string | null {
  const left = findSpots(rows, "F").length - fruits.length;
  if (left > 0) return `Petinya masih tertutup. Ambil ${left} buah lagi!`;
  if (!hasKey && findSpot(rows, "K")) return "Petinya terkunci. Cari kuncinya dulu!";
  if (post < postCount(rows)) return `Petinya masih tertutup. Nyalakan lentera ${post + 1} dulu!`;
  return null;
}

export const isGoalLocked = (rows: Rows, state: Pick<MazeState, "fruits" | "hasKey" | "post">) => goalNeeds(rows, state) !== null;

export function startMaze(rows: Rows): MazeState {
  return { ...findSpot(rows, "S")!, fruits: [], hasKey: false, doorOpen: false, collapsed: [], post: 0, steps: 0 };
}

const PATROLS = new WeakMap<Rows, readonly (readonly MazeSpot[])[]>();

/** One full round of every snake, starting where it stands on the map. */
export function snakePatrols(rows: Rows): readonly (readonly MazeSpot[])[] {
  const known = PATROLS.get(rows);
  if (known) return known;
  const patrols = rows.flatMap((row, y) => [...row].flatMap((tile, x) => {
    const step = SNAKES[tile];
    if (!step) return [];
    const reach = (sign: 1 | -1) => {
      const spots: MazeSpot[] = [];
      for (let far = 1; far <= SNAKE_REACH; far++) {
        const spot = { x: x + step.dx * far * sign, y: y + step.dy * far * sign };
        if (!"F.".includes(rows[spot.y]?.[spot.x] ?? "X")) break;
        spots.push(spot);
      }
      return spots;
    };
    const [ahead, behind, home] = [reach(1), reach(-1), { x, y }];
    return [[home, ...ahead, ...ahead.slice(0, -1).reverse(), ...(ahead.length ? [home] : []), ...behind, ...behind.slice(0, -1).reverse()]];
  }));
  PATROLS.set(rows, patrols);
  return patrols;
}

/** Where the snakes are after a number of steps. They only move when Kiko moves. */
export const snakesAt = (rows: Rows, steps: number): MazeSpot[] => snakePatrols(rows).map((patrol) => patrol[steps % patrol.length]);

/** Why Kiko cannot walk one tile further, or null when the way is open. */
export function mazeBlockage(rows: Rows, state: MazeState, { dx, dy }: MazeStep): string | null {
  const from = ONE_WAY[rows[state.y][state.x]];
  if (from && (from.dx !== dx || from.dy !== dy)) return "Ini jalan satu arah. Ikuti panahnya!";

  const next = { x: state.x + dx, y: state.y + dy };
  const tile = rows[next.y]?.[next.x];
  if (tile === undefined) return "Itu ujung pulau. Coba arah lain.";
  if (tile === "X") return "Di situ tidak ada jalan. Coba arah lain.";
  if (state.collapsed.includes(spotKey(next))) return "Jembatannya sudah runtuh. Coba arah lain.";
  if (tile === "D" && !state.doorOpen) return "Pagarnya tertutup. Injak tombol merah dulu!";
  const into = ONE_WAY[tile];
  if (into && into.dx === -dx && into.dy === -dy) return "Tidak bisa masuk melawan arah panah!";
  if (tile === "G") return goalNeeds(rows, state);
  return null;
}

function land(rows: Rows, state: MazeState): { state: MazeState; note?: string } {
  const tile = rows[state.y][state.x];
  if (tile === "F" && !state.fruits.includes(spotKey(state))) {
    const next = { ...state, fruits: [...state.fruits, spotKey(state)] };
    const left = findSpots(rows, "F").length - next.fruits.length;
    return { state: next, note: left ? `Hap! Tinggal ${left} buah lagi.` : isGoalLocked(rows, next) ? "Hap! Semua buah sudah terkumpul." : "Semua buah terkumpul. Ayo ke peti!" };
  }
  if (tile === "K" && !state.hasKey) return { state: { ...state, hasKey: true }, note: "Kunci peti didapat!" };
  if (tile === "B" && !state.doorOpen) return { state: { ...state, doorOpen: true }, note: "Klik! Pagarnya terbuka." };
  if (tile === "1" && state.post === 0) {
    return { state: { ...state, post: 1 }, note: postCount(rows) === 2 ? "Lentera 1 menyala! Lanjut ke lentera 2." : "Lentera 1 menyala!" };
  }
  if (tile === "2" && state.post < 2) {
    if (state.post === 0 && findSpot(rows, "1")) return { state, note: "Lentera 2 belum bisa menyala. Lentera 1 dulu!" };
    return { state: { ...state, post: 2 }, note: "Lentera 2 menyala!" };
  }
  return { state };
}

export type MazeMove =
  | { blocked: string }
  /** `trail` holds every tile Kiko passes, which is more than one on ice. `bitten`: a snake was in the way. */
  | { blocked?: undefined; state: MazeState; trail: readonly MazeSpot[]; note?: string; atGoal: boolean; bitten: boolean };

/** One step. On ice Kiko keeps sliding until something stops the slide. */
export function stepMaze(rows: Rows, before: MazeState, step: MazeStep): MazeMove {
  const blocked = mazeBlockage(rows, before, step);
  if (blocked) return { blocked };

  let state = before;
  let note: string | undefined;
  const trail: MazeSpot[] = [];
  do {
    const collapsed = rows[state.y][state.x] === "=" ? [...state.collapsed, spotKey(state)] : state.collapsed;
    const landing = land(rows, { ...state, x: state.x + step.dx, y: state.y + step.dy, collapsed });
    state = landing.state;
    note = landing.note ?? note;
    trail.push({ x: state.x, y: state.y });
  } while (rows[state.y][state.x] === "I" && !mazeBlockage(rows, state, step));
  state = { ...state, steps: before.steps + 1 };

  const [old, now] = [snakesAt(rows, before.steps), snakesAt(rows, state.steps)];
  const atGoal = rows[state.y][state.x] === "G";
  // Bitten when they meet on a tile, or when they pass through each other.
  const bitten = !atGoal && now.some((snake, index) => same(snake, state) || (trail.some((spot) => same(spot, old[index])) && same(snake, before)));
  return { state, trail, note, atGoal, bitten };
}

const signature = (rows: Rows, { x, y, fruits, hasKey, doorOpen, collapsed, post, steps }: MazeState) =>
  [x, y, [...fruits].sort().join(";"), hasKey, doorOpen, [...collapsed].sort().join(";"), post, ...snakePatrols(rows).map(({ length }) => steps % length)].join("|");

/** Shortest list of steps from `from` to the chest without meeting a snake. Empty when there is none. */
export function solveMaze({ rows }: Pick<MazeLevel, "rows">, from: MazeState = startMaze(rows)): string[] {
  const queue: { state: MazeState; parent: number; name: string }[] = [{ state: from, parent: -1, name: "" }];
  const seen = new Set([signature(rows, from)]);
  for (let index = 0; index < queue.length; index++) {
    for (const step of MAZE_STEPS) {
      const move = stepMaze(rows, queue[index].state, step);
      if (move.blocked !== undefined || move.bitten) continue;
      if (move.atGoal) {
        const path = [step.name as string];
        for (let at = index; queue[at].parent >= 0; at = queue[at].parent) path.unshift(queue[at].name);
        return path;
      }
      const key = signature(rows, move.state);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ state: move.state, parent: index, name: step.name });
    }
  }
  return [];
}

/** Bridges and one-way paths can leave Kiko somewhere without a way to the chest. */
export function isMazeStuck(rows: Rows, state: MazeState): boolean {
  return rows.some((row) => /[=^v<>I]/.test(row)) && solveMaze({ rows }, state).length === 0;
}

/**
 * The steps for a tap or a drag to a tile near Kiko, or null when it is further than `limit` steps.
 * Kept short on purpose: Kiko does the walking, but the child finds the way.
 */
export function shortWalk(rows: Rows, from: MazeState, target: MazeSpot, limit: number): MazeStep[] | null {
  let front: { state: MazeState; path: MazeStep[] }[] = [{ state: from, path: [] }];
  const seen = new Set([spotKey(from)]);
  for (let far = 0; far < limit; far++) {
    const next: typeof front = [];
    for (const { state, path } of front) {
      for (const step of MAZE_STEPS) {
        const move = stepMaze(rows, state, step);
        if (move.blocked !== undefined) continue;
        if (move.trail.some((spot) => same(spot, target))) return [...path, step];
        // Nothing that cannot be undone happens on the way to somewhere else.
        const tile = rows[move.state.y][move.state.x];
        if (seen.has(spotKey(move.state)) || tile === "=" || ONE_WAY[tile]) continue;
        seen.add(spotKey(move.state));
        next.push({ state: move.state, path: [...path, step] });
      }
    }
    front = next;
  }
  return null;
}
