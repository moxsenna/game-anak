import type { MazeLevel } from "@/data/logic-levels";
import type { LevelTuning } from "@/lib/level-tuning";
import { findSpots, MAZE_STEPS, solveMaze, startMaze, stepMaze, type MazeState } from "@/lib/maze-rules";

const thingsDone = ({ fruits, hasKey, doorOpen, post }: MazeState) => fruits.length + Number(hasKey) + Number(doorOpen) + post;
const signature = (state: MazeState) => JSON.stringify({ ...state, steps: 0 });

/**
 * How many steps a child needs who always takes the nearest thing first, or null when that ends somewhere without a way on.
 * The gap to the shortest way is what planning ahead is worth on this map.
 */
export function nearestFirst(rows: MazeLevel["rows"]): number | null {
  let from = startMaze(rows);
  for (;;) {
    const seen = new Set([signature(from)]);
    let front = [from];
    let found: MazeState | undefined;
    while (front.length && !found) {
      const next: MazeState[] = [];
      for (const state of front) {
        for (const step of MAZE_STEPS) {
          const move = stepMaze(rows, state, step);
          if (move.blocked !== undefined || move.bitten) continue;
          if (move.atGoal) return move.state.steps;
          if (thingsDone(move.state) > thingsDone(from)) {
            found = move.state;
            break;
          }
          const key = signature(move.state);
          if (seen.has(key)) continue;
          seen.add(key);
          next.push(move.state);
        }
        if (found) break;
      }
      front = next;
    }
    if (!found) return null;
    from = found;
  }
}

/** The parts of the difficulty, all read from the map itself. */
export function measureMaze({ rows, energy }: Pick<MazeLevel, "rows" | "energy">) {
  const path = solveMaze({ rows });
  let state = startMaze(rows);
  const forks = new Set<string>();
  for (const name of path) {
    const ways = MAZE_STEPS.filter(({ dx, dy }) => (rows[state.y + dy]?.[state.x + dx] ?? "X") !== "X").length;
    if (ways > 2) forks.add(`${state.x},${state.y}`);
    const move = stepMaze(rows, state, MAZE_STEPS.find((step) => step.name === name)!);
    if (move.blocked === undefined) state = move.state;
  }
  const nearest = nearestFirst(rows);
  const flat = rows.join("");
  return {
    steps: path.length,
    forks: forks.size,
    things: flat.replace(/[^FKB12]/g, "").length,
    /** Extra steps of the obvious order; ten when it gets stuck. */
    planning: nearest === null ? 10 : Math.min(10, nearest - path.length),
    /** 0 without a limit, 1 when not a single step may be wasted. */
    tightness: energy === undefined ? 0 : 1 - Math.min(1, (energy - path.length) / path.length),
    rules: [/D/, /[<>^v]/, /=/, /I/, /1/].filter((tile) => tile.test(flat)).length + findSpots(rows, "H").length + findSpots(rows, "U").length,
    nearest,
  };
}

const AGE_VERSIONS = new WeakMap<object, MazeLevel>();

export const tuning: LevelTuning<MazeLevel> = {
  /** The maps for the other ages were drawn and solved by scripts/generate-maze-levels.ts. Cached so that a map keeps its identity. */
  forAge(level, age) {
    const version = age === "7-8" ? undefined : level.ages?.[age];
    if (!version) return level;
    let made = AGE_VERSIONS.get(version);
    if (!made) {
      made = { id: level.id, free: level.free, title: level.title, hint: version.hint ?? level.hint, rows: version.map.split("/"), ...(version.energy === undefined ? {} : { energy: version.energy }) };
      AGE_VERSIONS.set(version, made);
    }
    return made;
  },
  difficulty(level) {
    const { steps, forks, things, planning, tightness, rules } = measureMaze(level);
    return Math.round((steps * .5 + forks * .8 + things * 1.2 + planning * .8 + tightness * 8 + rules * 3) * 10) / 10;
  },
};
