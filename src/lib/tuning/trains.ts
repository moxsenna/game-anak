import type { TrainsLevel } from "@/lib/challenge-rules";
import type { LevelTuning } from "@/lib/level-tuning";
import { trainsDifficulty } from "@/lib/trains-rules";

/** The versions for the other ages are stored with the level; see scripts/generate-trains-levels.ts. */
export const tuning: LevelTuning<TrainsLevel> = {
  forAge: (level, age) => age === "7-8" ? level : { ...level, ...level.ages?.[age] },
  difficulty: trainsDifficulty,
};
