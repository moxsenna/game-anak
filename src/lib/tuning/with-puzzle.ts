import type { AgeGroup } from "@/lib/age-group";

interface LevelWithAges<Puzzle> {
  kind: string;
  id: number;
  title: string;
  hint: string;
  free?: boolean;
  ages?: Partial<Record<AgeGroup, Puzzle>>;
}

/** Puts the puzzle for another age into a level. Nothing of the puzzle for 7–8 stays behind. */
export function withPuzzle<Puzzle extends object, Level extends LevelWithAges<Puzzle> & Puzzle>(level: Level, age: AgeGroup): Level {
  const puzzle = level.ages?.[age];
  if (!puzzle) return level;
  const { kind, id, title, hint, free } = level;
  return { kind, id, title, hint, ...(free === undefined ? {} : { free }), ...puzzle } as unknown as Level;
}
