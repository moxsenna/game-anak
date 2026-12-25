import type { AgeGroup } from "@/lib/age-group";
import type { GameModuleId } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";
import { tuning as balance } from "@/lib/tuning/balance";
import { tuning as detective } from "@/lib/tuning/detective";
import { tuning as garden } from "@/lib/tuning/garden";
import { tuning as machine } from "@/lib/tuning/machine";
import { tuning as maze } from "@/lib/tuning/maze";
import { tuning as pattern } from "@/lib/tuning/pattern";
import { tuning as shapes } from "@/lib/tuning/shapes";
import { tuning as sorting } from "@/lib/tuning/sorting";
import { tuning as stars } from "@/lib/tuning/stars";
import { tuning as story } from "@/lib/tuning/story";
import { tuning as target } from "@/lib/tuning/target";
import { tuning as trains } from "@/lib/tuning/trains";
import { ALL_WORLD_LEVELS } from "./all-levels";

const TUNINGS = { balance, pattern, target, maze, sorting, story, detective, shapes, machine, trains, garden, stars };

type LevelOf<World extends GameModuleId> = (typeof TUNINGS)[World] extends LevelTuning<infer Level> ? Level : never;

const cache = new Map<string, readonly unknown[]>();

/** All levels of a world as a child of this age sees them. For scripts and tests only, like `ALL_WORLD_LEVELS`. */
export function levelsForAge<World extends GameModuleId>(world: World, age: AgeGroup): readonly LevelOf<World>[] {
  const key = `${world} ${age}`;
  let levels = cache.get(key) as readonly LevelOf<World>[] | undefined;
  if (!levels) {
    const tuning = TUNINGS[world] as unknown as LevelTuning<LevelOf<World>>;
    levels = (ALL_WORLD_LEVELS[world] as unknown as LevelOf<World>[]).map((level) => tuning.forAge(level, age));
    cache.set(key, levels);
  }
  return levels;
}
