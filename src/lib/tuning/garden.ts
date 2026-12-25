import { gardenTiles, waterRoutes, type GardenLevel, type GardenPuzzle, type PipeKind } from "@/lib/garden-rules";
import type { LevelTuning } from "@/lib/level-tuning";
import { withPuzzle } from "./with-puzzle";

/** How much there is to think about before a pipe lies right. */
const PIPE_WORK: Record<PipeKind, number> = { straight: 1, bend: 1.4, tee: 2, cross: 1, valve: 2.2, bridge: 1 };

/** The pipes that have to be placed, the taps that takes, and everything that makes the way harder to see. */
export function gardenDifficulty(level: GardenPuzzle): number {
  const tiles = gardenTiles(level);
  const routes = waterRoutes(level);
  const pipes = tiles.flatMap((tile) => tile.type === "pipe" ? [tile] : []);
  const flowers = tiles.flatMap((tile) => tile.type === "flower" ? [tile] : []);
  const taps = pipes.reduce((sum, { taps: needed }) => sum + needed, 0);
  const work = pipes.reduce((sum, { pipe, fixed, taps: needed }) => sum + (fixed ? pipe === "bridge" ? 1 : .4 : PIPE_WORK[pipe] * (needed ? 1 : .4)), 0);
  const colors = new Set(routes.map(({ color }) => color)).size - 1 + (flowers.some(({ color }) => color === "purple") ? 1 : 0);
  // With a limit every wrong tap counts.
  const limit = level.tapLimit === undefined ? 0 : taps * .35 + 6 / (1 + Math.max(0, level.tapLimit - taps));
  return Number((work + taps * .3 + flowers.length * .8 + colors * 3 + limit).toFixed(2));
}

export const tuning: LevelTuning<GardenLevel> = {
  forAge: (level, age) => withPuzzle(level, age),
  difficulty: gardenDifficulty,
};
