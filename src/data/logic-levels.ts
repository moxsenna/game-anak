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
 * - `S`: start, `G`: goal, `X`: wall, `.`: floor
 * - `K`: key (Bab 2+)
 * - `B`: switch button, `D`: switch door (Bab 3+)
 * - `^`, `v`, `<`, `>`: one-way directional tiles (Bab 4+)
 * - `=`: single-use bridge that collapses after stepping off (Bab 5+)
 * - `I`: ice/slippery tile that slides Kiko until hitting non-ice or stopping before `X` (Bab 6+)
 * - `1`, `2`: ordered checkpoints to visit in sequence before `G` (Bab 7+)
 */
export interface MazeLevel extends LogicLevel {
  rows: readonly string[];
  parSteps?: number;
}

export type Shape = "lingkaran" | "segitiga" | "persegi";
export type ShapeColor = "merah" | "biru" | "hijau";
export type ShapeSize = "kecil" | "sedang" | "besar";

export interface ShapeCard {
  shape: Shape;
  color: ShapeColor;
  size?: ShapeSize;
}

export interface SortingBin {
  label: string;
  rule: Partial<ShapeCard>;
}

export interface SortingLevel extends LogicLevel {
  mode?: "binary" | "three-bins" | "and" | "or" | "not" | "two-stage" | "fix-wrong" | "infer";
  rule: Partial<ShapeCard>;
  excludeRule?: Partial<ShapeCard>;
  cards: readonly ShapeCard[];
  bins?: readonly SortingBin[];
  stageTwoBins?: readonly SortingBin[];
  preSorted?: readonly { card: ShapeCard; binIndex: number }[];
  examples?: readonly { card: ShapeCard; accepted: boolean }[];
}

export interface StoryLevel extends LogicLevel {
  mode?: "order" | "missing" | "cause-effect" | "odd-one-out" | "constraints" | "multi-valid" | "merge" | "goal-chain";
  steps: readonly string[];
  displayOrder: readonly number[];
  missingIndex?: number;
  distractors?: readonly string[];
  clue?: string;
  oddIndex?: number;
  validOrders?: readonly (readonly number[])[];
  branches?: readonly { actor: string; steps: readonly string[] }[];
  goalOutcome?: string;
}

export const LOGIC_WORLDS = {
  maze: {
    title: "Jejak Kiko",
    subtitle: "Cari jalan menuju bendera.",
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
