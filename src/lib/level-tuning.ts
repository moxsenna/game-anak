import type { AgeGroup } from "./age-group";

/**
 * How one world adapts to the child's age. Every world has one in `src/lib/tuning/<world>.ts`.
 *
 * The level files hold the version for ages 7–8. `forAge` turns a level into the version for another age,
 * so each age gets its own 200 levels with the same ids, title and progress.
 */
export interface LevelTuning<Level> {
  /** Pure and repeatable: the same level and age always give the same puzzle. Returns the level itself for "7-8". */
  forAge(level: Level, age: AgeGroup): Level;
  /**
   * How hard the puzzle is, measured from the puzzle itself: steps to the solution, choices per step,
   * size of the numbers, rules to combine. Never computed from the level number.
   */
  difficulty(level: Level): number;
}

/** Used until the child has picked an age. */
export const DEFAULT_AGE_GROUP: AgeGroup = "7-8";
