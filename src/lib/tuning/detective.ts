import { decodeCase, deduce, type DetectiveLevel } from "@/lib/detective-rules";
import type { LevelTuning } from "@/lib/level-tuning";

export const tuning: LevelTuning<DetectiveLevel> = {
  /** The cases of every age are made and checked by scripts/generate-detective-levels.ts. */
  forAge(level, age) {
    if (age === "7-8" || !level.ages) return level;
    const { id, kind, title, free } = level;
    const { code, hint } = level.ages[age];
    return { id, kind, title, free, hint, ...decodeCase(code) };
  },

  /** The thinking steps of a child who solves the case without guessing. */
  difficulty: (level) => deduce(level)?.cost ?? Number.NaN,
};
