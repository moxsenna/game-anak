import type { GameModuleId } from "@/lib/game-types";
import { CHALLENGE_WORLDS } from "./challenge-worlds";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "./levels";
import { LOGIC_WORLDS } from "./logic-levels";

/** Every level of every world. For scripts and tests: importing it in a page would download all levels. */
export const ALL_WORLD_LEVELS = {
  balance: BALANCE_LEVELS,
  pattern: PATTERN_LEVELS,
  target: TARGET_LEVELS,
  maze: LOGIC_WORLDS.maze.levels,
  sorting: LOGIC_WORLDS.sorting.levels,
  story: LOGIC_WORLDS.story.levels,
  detective: CHALLENGE_WORLDS.detective.levels,
  shapes: CHALLENGE_WORLDS.shapes.levels,
  machine: CHALLENGE_WORLDS.machine.levels,
  trains: CHALLENGE_WORLDS.trains.levels,
  garden: CHALLENGE_WORLDS.garden.levels,
  stars: CHALLENGE_WORLDS.stars.levels,
} as const satisfies Record<GameModuleId, readonly { id: number; hint: string }[]>;
