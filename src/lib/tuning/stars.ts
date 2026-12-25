import type { LevelTuning } from "@/lib/level-tuning";
import { luckyStarsChance, type StarsLevel, type StarsPuzzle } from "@/lib/stars-rules";
import { withPuzzle } from "./with-puzzle";

/**
 * How many times in a row luck has to be on the child's side to win without thinking (each point is one coin flip),
 * plus the stars to count and the rules to keep in mind.
 */
export function starsDifficulty(level: StarsPuzzle): number {
  const flips = -Math.log2(luckyStarsChance(level));
  const rules = (level.lastLoses ? 1 : 0) + (level.game ? 2 : 0) + (level.choosesFirst ? 1 : 0) + (level.special?.length ?? 0) * .3;
  return Number((flips * 4 + level.total * .25 + level.moves.length * .5 + rules).toFixed(2));
}

export const tuning: LevelTuning<StarsLevel> = {
  forAge: (level, age) => withPuzzle(level, age),
  difficulty: starsDifficulty,
};
