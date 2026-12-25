import type { AgeGroup } from "./age-group";
import { DEFAULT_AGE_GROUP } from "./level-tuning";
import type { LevelStars } from "./game-types";

export interface AgeSupport {
  /** Shown in the age picker, so a parent knows what the choice does. */
  name: string;
  about: string;
  /** Kiko starts helping at this many mistakes and says a little more after each one that follows. */
  helpAfter: number;
  /** Most mistakes that still give 3 and 2 stars. After that a solved level gives 1. */
  starLimits: readonly [three: number, two: number];
  /** Instructions are spoken by themselves. Otherwise only after a tap on the speaker. */
  readAloud: boolean;
  /** The Level 1 guide stops after the first action, and the child finds out the rest. */
  shortGuide: boolean;
}

/**
 * Everything besides the puzzles that changes with the child's age.
 * The puzzles themselves change in `src/lib/tuning/<world>.ts`.
 */
export const AGE_SUPPORT: Record<AgeGroup, AgeSupport> = {
  "5-6": {
    name: "Santai",
    about: "Soal lebih mudah. Kiko membacakan petunjuk dan cepat membantu.",
    helpAfter: 1, starLimits: [1, 3], readAloud: true, shortGuide: false,
  },
  "7-8": {
    name: "Sedang",
    about: "Soal sedang. Kiko membantu setelah dua kali salah.",
    helpAfter: 2, starLimits: [0, 1], readAloud: true, shortGuide: false,
  },
  "9+": {
    name: "Menantang",
    about: "Soal lebih sulit. Coba pikirkan sendiri dulu sebelum Kiko membantu.",
    helpAfter: 3, starLimits: [0, 1], readAloud: false, shortGuide: true,
  },
};

export function starsFor(mistakes: number, age: AgeGroup = DEFAULT_AGE_GROUP): LevelStars {
  const [three, two] = AGE_SUPPORT[age].starLimits;
  return mistakes <= three ? 3 : mistakes <= two ? 2 : 1;
}
