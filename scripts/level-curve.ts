import type { AgeGroup } from "../src/lib/age-group";

/** Always the same numbers for the same seed, so a generator writes the same file every time. */
export function seeded(seed: number) {
  let state = seed >>> 0;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const int = (from: number, to: number) => from + Math.floor(next() * (to - from + 1));
  const pick = <T,>(items: readonly T[]) => items[Math.floor(next() * items.length)];
  function shuffle<T>(items: readonly T[]): T[] {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const other = int(0, index);
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }
  return { next, int, pick, shuffle, chance: (part: number) => next() < part };
}
export type Random = ReturnType<typeof seeded>;

export const CHAPTER = 25;
/** The middle one goes last but one, because it has to fit between the others. */
const ORDER = ["5-6", "7-8", "9+"] as const satisfies readonly AgeGroup[];

export interface CurvePlan<Puzzle> {
  seed: number;
  /** Where a chapter begins and ends on the difficulty scale, for each age. */
  ranges: Record<AgeGroup, readonly (readonly [from: number, to: number])[]>;
  /** One try. `place` runs from 0 to 24 inside the chapter. Null when it did not work out. */
  make(random: Random, chapter: number, place: number, age: AgeGroup): Puzzle | null;
  score(puzzle: Puzzle): number;
  /** The slow checks, only for puzzles that are about to be used. */
  check?(puzzle: Puzzle): boolean;
  /** Two puzzles with the same key feel the same. */
  key?(puzzle: Puzzle): string;
  fixed?: Partial<Record<number, Record<AgeGroup, Puzzle>>>;
  tries?: number;
}

/** 200 puzzles for each age that get harder level by level, and that never overtake the next age. */
export function growCurve<Puzzle>({ seed, ranges, make, score, check = () => true, key = JSON.stringify, fixed = {}, tries = 400 }: CurvePlan<Puzzle>) {
  const result: Record<AgeGroup, Puzzle[]> = { "5-6": [], "7-8": [], "9+": [] };
  if (process.env.EXPLORE) {
    // How hard can the puzzles of each chapter get? Use this to choose `ranges`.
    for (const age of ORDER) for (let chapter = 1; chapter <= 8; chapter++) {
      const spread = [0, 12, 24].map((place) => {
        const random = seeded(seed + chapter * 31 + place);
        const points = Array.from({ length: tries }, () => make(random, chapter, place, age)).flatMap((puzzle) => puzzle ? [score(puzzle)] : []).toSorted((a, b) => a - b);
        return `${points.length}: ${[0, .1, .5, .9, 1].map((part) => points[Math.min(points.length - 1, Math.floor(part * points.length))]).join(" ")}`;
      });
      console.log(age, `Bab ${chapter}`, spread.join("  |  "));
    }
    process.exit();
  }
  let younger: number[] = Array(200).fill(0);
  for (const age of ORDER) {
    const scores: number[] = [];
    const used = new Set<string>();
    for (let index = 0; index < 200; index++) {
      const chapter = Math.floor(index / CHAPTER);
      const place = index % CHAPTER;
      const [from, to] = ranges[age][chapter];
      const goal = from + (to - from) * place / (CHAPTER - 1);
      const before = place ? scores[index - 1] : chapter ? scores[index - CHAPTER] + .01 : 0;
      const lowest = Math.max(before, younger[index] + .01, place === CHAPTER - 1 && chapter ? scores[index - CHAPTER] + .01 : 0);
      const ready = fixed[index + 1]?.[age];
      let found = ready && { puzzle: ready, points: score(ready) };
      for (let round = 0; !found && round < 16; round++) {
        const random = seeded(seed + index * 7919 + round * 104729 + ORDER.indexOf(age) * 1299709);
        const options = Array.from({ length: tries }, () => make(random, chapter + 1, place, age))
          .flatMap((puzzle) => puzzle ? [{ puzzle, points: score(puzzle) }] : [])
          .filter(({ puzzle, points }) => points >= lowest && !used.has(key(puzzle)))
          .toSorted((a, b) => Math.abs(a.points - goal) - Math.abs(b.points - goal));
        // A bit off the line is fine, a jump is not.
        found = options.slice(0, 40).find(({ puzzle, points }) => points - Math.max(goal, lowest) < .5 + round * .15 && check(puzzle));
      }
      if (!found) throw new Error(`Tidak ada teka-teki untuk Level ${index + 1}, umur ${age}: butuh ${lowest.toFixed(1)} sampai sekitar ${goal.toFixed(1)}`);
      scores.push(found.points);
      used.add(key(found.puzzle));
      result[age].push(found.puzzle);
    }
    for (let chapter = 0; chapter < 8; chapter++) {
      console.log(age, `Bab ${chapter + 1}`, scores.slice(chapter * CHAPTER, (chapter + 1) * CHAPTER).filter((_, place) => place % 6 === 0).join("  "));
    }
    younger = scores;
  }
  return result;
}

/**
 * 25 hints for a chapter: every opening once with every follow-up, so that neighbours never sound the same.
 * With 5 openings and 5 follow-ups all 25 are different.
 */
export const pairHints = (openings: readonly string[], endings: readonly string[]) =>
  Array.from({ length: CHAPTER }, (_, place) => `${openings[place % 5]} ${endings[(place + Math.floor(place / 5)) % 5]}`);

export function assertUnique(what: string, items: readonly string[]) {
  const repeated = items.filter((item, index) => items.indexOf(item) !== index);
  if (repeated.length || items.length !== 200) throw new Error(`${what}: ${items.length} buah, kembar: ${repeated.join(", ")}`);
}
