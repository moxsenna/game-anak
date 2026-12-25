export const CORE_GAME_MODULE_IDS = ["balance", "pattern", "target", "maze", "sorting", "story"] as const;
export const CHALLENGE_WORLD_IDS = ["detective", "shapes", "machine", "trains", "garden", "stars"] as const;
/** Worlds that were taken out of the game. Old results for them may still be in the database and in browsers. */
export const RETIRED_MODULE_IDS = ["rainbow"] as const;
export function isChallengeWorld(id: string): id is ChallengeWorldId {
  return (CHALLENGE_WORLD_IDS as readonly string[]).includes(id);
}
export const GAME_MODULE_IDS = [...CORE_GAME_MODULE_IDS, ...CHALLENGE_WORLD_IDS] as const;
export type CoreGameModuleId = (typeof CORE_GAME_MODULE_IDS)[number];
export type ChallengeWorldId = (typeof CHALLENGE_WORLD_IDS)[number];
export type GameModuleId = (typeof GAME_MODULE_IDS)[number];

export type PricingPlanId = "monthly_40k" | "lifetime_49k";

export interface GameModuleMeta {
  id: GameModuleId;
  title: string;
  subtitle: string;
  icon: string;
  badge: string;
  href?: string;
  tone: "indigo" | "amber" | "emerald";
}

export type LevelStars = 1 | 2 | 3;
/** One full profile: 12 worlds with 200 levels each. */
export const MAX_PROGRESS_SYNC_ENTRIES = 2400;

export interface LevelStepItem {
  levelNumber: number;
  isFree: boolean;
  isCompleted?: boolean;
  stars?: number;
}

/** The same level for the other ages: a complete puzzle that shares only the number, title and progress. */
export type AgeVariants<Level> = Record<"5-6" | "9+", Omit<Level, "id" | "free" | "title" | "ages">>;

export interface BalanceLevelConfig {
  id: number;
  ages?: AgeVariants<BalanceLevelConfig>;
  /** Shows countable dots under small numbers. Used for ages 5–6. */
  beginner?: boolean;
  free: boolean;
  title?: string;
  showSums?: boolean;
  /** Number of missing slots to fill (Bab 1-2: 1, Bab 3: 2). */
  slotCount?: 1 | 2;
  /** Which pan holds the missing slot(s); defaults to "right". */
  slotSide?: "left" | "right" | "both";
  /** Balance mechanic mode for Bab 1-8 progression; defaults to "fill". */
  mode?: "fill" | "move" | "replace" | "mystery" | "two-scales" | "either";
  /** Side containing a replaceable block in Bab 5 / Bab 8. */
  replaceableSide?: "left" | "right";
  /** Hidden weight value of the mystery object in Bab 6-7. */
  mysteryValue?: number;
  /** How many of the same mystery object are on each pan; one on the left by default. */
  mysteryCount?: readonly [left: number, right: number];
  /** Display label/icon for the mystery object in Bab 6-7. */
  mysteryLabel?: string;
  /** Reference scale clue used in Bab 7 two-scales puzzles. */
  clueScale?: { left: (number | string)[]; right: (number | string)[] };
  left: number[];
  rightFixed: number[];
  choices: number[];
  hint: string;
}

export type PatternToken = string | number;

export interface PatternLevelConfig {
  id: number;
  ages?: AgeVariants<PatternLevelConfig>;
  free: boolean;
  title?: string;
  /** Pattern mechanic mode for Bab 1-8 progression; defaults to "fill". */
  mode?: "fill" | "mirror" | "dual-trait" | "fix-wrong" | "branch";
  /** Sequence items; `null` marks the missing bridge tile to fill. */
  sequence: (PatternToken | null)[];
  answer: PatternToken;
  /** Ordered answers (left-to-right) when `sequence` contains multiple `null` gaps. */
  answers?: PatternToken[];
  choices: PatternToken[];
  /** Index of the incorrect tile to replace in Bab 7 (`fix-wrong`). */
  wrongIndex?: number;
  /** Clue explaining which branch to pick in Bab 8 (`branch`). */
  branchClue?: string;
  /** Candidate branches for Bab 8 (`branch`). */
  /** How the clue is checked: by looking, by finding the rule of each path, or by solving each path first. */
  branchBy?: "look" | "rule" | "solve";
  branches?: { label: string; sequence: (PatternToken | null)[]; answer: PatternToken }[];
  stepClue?: string;
  /** Mirror bridges: every number on the right is this much more than its partner on the left. */
  mirrorAdd?: number;
  goalIcon?: string;
  hint: string;
}

export interface TargetLevelConfig {
  id: number;
  ages?: AgeVariants<TargetLevelConfig>;
  /** Shows countable dots under small numbers. Used for ages 5–6. */
  beginner?: boolean;
  free: boolean;
  title?: string;
  target: number;
  /** Pool of number cards the child can combine (addition) to hit `target`. */
  pool: number[];
  /** Optional exact card count constraint if a level requires N cards. */
  requiredCount?: number;
  /** Pre-placed cards already active on the board (Bab 3). */
  fixedCards?: number[];
  /** Allow +/- operators on cards (Bab 4). */
  allowSubtract?: boolean;
  /** Include a blank card whose value the player chooses (Bab 5). */
  blankCard?: boolean;
  /** Candidate values for the blank card (Bab 5). */
  blankChoices?: number[];
  /** Second target to hit from the same remaining pool (Bab 6). */
  secondTarget?: number;
  /** Number of distinct valid combinations required (Bab 7). */
  distinctCombos?: number;
  /** Target minimum card count for a bonus star (Bab 8). */
  bonusMinCards?: number;
  hint: string;
}
