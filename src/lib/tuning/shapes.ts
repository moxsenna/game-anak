import type { ShapesLevel } from "@/lib/challenge-rules";
import type { LevelTuning } from "@/lib/level-tuning";
import { shapesDifficulty } from "@/lib/shapes-rules";

/** The versions for the other ages are stored with the level; see scripts/generate-shapes-levels.ts. */
export const tuning: LevelTuning<ShapesLevel> = {
  forAge: (level, age) => age === "7-8" ? level : { ...level, ...level.ages?.[age] },
  difficulty: shapesDifficulty,
};
