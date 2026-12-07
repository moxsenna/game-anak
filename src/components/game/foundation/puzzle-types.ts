export interface ShapeSpec {
  shape: "lingkaran" | "persegi" | "segitiga" | "bintang";
  color: "merah" | "biru" | "hijau" | "emas";
  size?: "kecil" | "sedang" | "besar";
}

export type PuzzlePiece = number | string | ShapeSpec;

export interface BalancePuzzle {
  kind: "balance";
  left: readonly (PuzzlePiece | null)[];
  right: readonly (PuzzlePiece | null)[];
  choices: readonly PuzzlePiece[];
  action?: "Isi celah" | "Pindahkan" | "Ganti balok" | "Tebak berat" | "Pindah atau ganti";
  clue?: { left: readonly PuzzlePiece[]; right: readonly PuzzlePiece[] };
}

export interface TargetPuzzle {
  kind: "target";
  targets: readonly number[];
  choices: readonly number[];
  fixed?: readonly number[];
  operators?: boolean;
  slots?: number;
  requireSecondSolution?: boolean;
}

export interface BridgePuzzle {
  kind: "pattern";
  lanes: readonly (readonly (PuzzlePiece | null)[])[];
  choices: readonly PuzzlePiece[];
  replaceAt?: number;
  laneLabels?: readonly string[];
  clue?: string;
}

export interface MazePuzzle {
  kind: "maze";
  rows: readonly string[];
  hint?: string;
}

export interface SortingPuzzle {
  kind: "sorting";
  cards: readonly ShapeSpec[];
  bins: readonly string[];
  rule: string;
  accepted?: readonly ShapeSpec[];
  rejected?: readonly ShapeSpec[];
  rounds?: readonly string[];
}

export interface StoryPuzzle {
  kind: "story";
  lanes: readonly { title?: string; slots: readonly (string | null)[] }[];
  cards: readonly string[];
  clue?: string;
  action?: "Susun" | "Abaikan";
}

export type Puzzle = BalancePuzzle | TargetPuzzle | BridgePuzzle | MazePuzzle | SortingPuzzle | StoryPuzzle;

export interface PuzzleExample<T extends Puzzle> {
  title: string;
  prompt: string;
  puzzle: Omit<T, "kind">;
}
