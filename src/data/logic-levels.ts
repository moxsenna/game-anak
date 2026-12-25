import { MAZE_LEVELS } from "./levels/maze";
import { SORTING_LEVELS } from "./levels/sorting";
import { STORY_LEVELS } from "./levels/story";

export const LOGIC_WORLD_IDS = ["maze", "sorting", "story"] as const;
export type LogicWorldId = (typeof LOGIC_WORLD_IDS)[number];

interface LogicLevel {
  id: number;
  free?: boolean;
  title: string;
  hint: string;
}

/**
 * Maze tile legend in `rows`:
 * - `S`: start, `G`: treasure chest (the goal), `X`: no way through, `.`: path
 * - `F`: fruit. The chest opens only when all of them are collected
 * - `K`: key for the chest (Bab 2+)
 * - `B`: button, `D`: gate it opens (Bab 3+)
 * - `^`, `v`, `<`, `>`: one-way paths (Bab 4+)
 * - `=`: bridge that falls down after Kiko leaves it (Bab 5+)
 * - `I`: ice that slides Kiko on until a tile without ice or something in the way (Bab 6+)
 * - `H`, `U`: snake that crawls sideways or up and down, one tile for every step of Kiko (Bab 7+)
 * - `1`, `2`: lanterns to light in order (Bab 7+)
 *
 * The rules are in lib/maze-rules.ts, the maps come from scripts/generate-maze-levels.ts.
 */
export interface MazeLevel extends LogicLevel {
  rows: readonly string[];
  /** Kiko may take this many steps. Without it steps are not counted. */
  energy?: number;
  /** Own maps for the other ages, with the rows joined by "/". */
  ages?: Record<"5-6" | "9+", { map: string; energy?: number; hint?: string }>;
}

export type Shape = "lingkaran" | "segitiga" | "persegi" | "bintang";
export type ShapeColor = "merah" | "biru" | "hijau" | "kuning";
export type ShapeSize = "kecil" | "sedang" | "besar";
export type ShapePattern = "polos" | "bergaris" | "bertitik";

export interface ShapeCard {
  shape: Shape;
  color: ShapeColor;
  size?: ShapeSize;
  pattern?: ShapePattern;
}

export interface SortingBin {
  label: string;
  /** Empty for the crate "Lainnya", which takes what fits in no other crate. */
  rule: Partial<ShapeCard>;
}

export interface SortingRule {
  mode?: "binary" | "three-bins" | "and" | "or" | "not" | "two-stage" | "fix-wrong" | "infer";
  /** Empty when every card is welcome except `excludeRule`. */
  rule: Partial<ShapeCard>;
  excludeRule?: Partial<ShapeCard>;
  /** One matching trait of `rule` is enough, like in the mode "or". Only for "infer". */
  either?: boolean;
  bins?: readonly SortingBin[];
  stageTwoBins?: readonly SortingBin[];
  /** The second choice depends on the first: one list of crates for each of `bins`. */
  branchBins?: readonly (readonly SortingBin[])[];
}

/** The levels are written as short codes, see lib/sorting-codes.ts. */
export interface SortingLevel extends LogicLevel, SortingRule {
  cards: readonly ShapeCard[];
  /** The rule changes when card number `from` (counted from 0) comes in. */
  changes?: readonly (SortingRule & { from: number })[];
  preSorted?: readonly { card: ShapeCard; binIndex: number }[];
  examples?: readonly { card: ShapeCard; accepted: boolean }[];
  /** The code of the puzzle for the other ages, and its hint when it needs another one. */
  ages?: Record<"5-6" | "9+", readonly [code: string, hint?: string]>;
}

export interface StoryLevel extends LogicLevel {
  mode?: "order" | "missing" | "cause-effect" | "odd-one-out" | "constraints" | "multi-valid" | "merge" | "goal-chain";
  /** The story in `story-library.ts`, and the number of its drawings. It stays the same when levels change places. */
  artId: number;
  /** One text per page. "cause-effect" goes cause, effect, cause, effect. */
  steps: readonly string[];
  /** Pages that are filled from the start. */
  given?: readonly number[];
  /** Cards that do not belong to the story. In "odd-one-out" one of them goes into the basket. */
  distractors?: readonly string[];
  /** "odd-one-out" without pages: only find the card that does not belong. */
  basketOnly?: boolean;
  clue?: string;
  validOrders?: readonly (readonly number[])[];
  branches?: readonly { actor: string; steps: readonly string[] }[];
  goalOutcome?: string;
  /** What changes for the other ages. */
  ages?: Partial<Record<"5-6" | "9+", Partial<Pick<StoryLevel, "steps" | "given" | "distractors" | "basketOnly" | "clue">>>>;
}

export const LOGIC_WORLDS = {
  maze: {
    title: "Jejak Kiko",
    subtitle: "Kumpulkan buah dan buka peti harta.",
    tone: "emerald",
    levels: MAZE_LEVELS,
  },
  sorting: {
    title: "Gudang Bentuk",
    subtitle: "Pilih kotak yang cocok untuk tiap kartu.",
    tone: "amber",
    levels: SORTING_LEVELS,
  },
  story: {
    title: "Urutan Cerita",
    subtitle: "Susun kejadian dari awal sampai akhir.",
    tone: "indigo",
    levels: STORY_LEVELS,
  },
} as const satisfies {
  maze: { title: string; subtitle: string; tone: "emerald"; levels: readonly MazeLevel[] };
  sorting: { title: string; subtitle: string; tone: "amber"; levels: readonly SortingLevel[] };
  story: { title: string; subtitle: string; tone: "indigo"; levels: readonly StoryLevel[] };
};
