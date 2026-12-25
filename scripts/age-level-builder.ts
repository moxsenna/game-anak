import type { AgeGroup } from "../src/lib/age-group";
import type { AgeVariants } from "../src/lib/game-types";

/**
 * Shared by the generators of Timbangan Ajaib, Target Angka and Jembatan Pola.
 * Each generator makes many puzzles that fit a spot in the world. This file picks the one whose measured
 * difficulty continues the curve, for all three ages at once.
 */

export type Random = () => number;

/** Same seed, same levels. */
export function seeded(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (Math.max(low, high) - low + 1));
export const pick = <Item>(random: Random, items: readonly Item[]): Item => items[Math.floor(random() * items.length)];
export function shuffle<Item>(random: Random, items: readonly Item[]): Item[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** Breaks a total into blocks that are not all alike. Undefined when it does not fit. */
export function split(random: Random, total: number, count: number, low: number, high: number): number[] | undefined {
  const parts: number[] = [];
  let rest = total;
  for (let left = count; left > 0; left--) {
    const min = Math.max(low, rest - high * (left - 1));
    const max = Math.min(high, rest - low * (left - 1));
    if (min > max) return undefined;
    const part = left === 1 ? rest : between(random, min, Math.min(max, Math.max(min, Math.ceil(rest / left * 1.5))));
    parts.push(part);
    rest -= part;
  }
  return shuffle(random, parts);
}

/** The right numbers together with believable mistakes, in ascending order. */
export function withMistakes(right: readonly number[], mistakes: readonly number[], count: number): number[] | undefined {
  const wrong = mistakes.filter((value) => Number.isInteger(value) && value > 0);
  const choices = [...new Set([...right, ...wrong])].slice(0, count);
  return choices.length === count ? choices.sort((a, b) => a - b) : undefined;
}

export interface Spot {
  age: AgeGroup;
  /** 0–7. */
  chapter: number;
  /** 0–24 inside the chapter. */
  position: number;
  /** Blocks of five levels: introduce, vary, combine, choices, challenge. */
  beat: number;
  /** 0 at the start of the chapter, 1 at the end. */
  progress: number;
}

export type Puzzle<Level> = Omit<Level, "id" | "free" | "title" | "ages" | "hint">;
type AnyLevel = { id: number; free: boolean; title?: string; hint: string; ages?: unknown };

const CHAPTER = 25;
/** The middle one goes first, because the others have to stay on their side of it. */
const AGES: readonly AgeGroup[] = ["7-8", "5-6", "9+"];
const byAge = <Value>(make: () => Value): Record<AgeGroup, Value> => ({ "5-6": make(), "7-8": make(), "9+": make() });
const spotAt = (age: AgeGroup, chapter: number, position: number): Spot =>
  ({ age, chapter, position, beat: Math.floor(position / 5), progress: position / (CHAPTER - 1) });

export function buildWorld<Level extends AnyLevel>({ seed, titles, make, difficulty, curve, samples, look, hints, fixed = {} }: {
  seed: number;
  titles: readonly (readonly string[])[];
  make: (random: Random, spot: Spot) => Puzzle<Level> | undefined;
  difficulty: (level: Level) => number;
  /** Measured difficulty at the start and the end of every chapter. */
  curve: Record<AgeGroup, readonly (readonly [start: number, end: number])[]>;
  /** How many puzzles to choose from. */
  samples: (spot: Spot) => number;
  /** What the puzzle looks like to a child. Neighbours get different looks when possible. */
  look: (puzzle: Puzzle<Level>) => string;
  hints: (puzzle: Puzzle<Level>, spot: Spot) => readonly string[];
  /** Puzzles written by hand, such as the one Kiko explains in Level 1. */
  fixed?: Partial<Record<number, Partial<Record<AgeGroup, Puzzle<Level>>>>>;
}): Level[] {
  const random = seeded(seed);
  const score = (puzzle: Puzzle<Level>) => difficulty({ id: 0, free: false, hint: "", ...puzzle } as unknown as Level);
  const allTitles = titles.flat();
  if (titles.length !== 8 || titles.some((list) => list.length !== CHAPTER) || new Set(allTitles).size !== 200) {
    throw new Error(`Titles: ${titles.map((list) => list.length)}, repeated: ${allTitles.filter((title, index) => allTitles.indexOf(title) !== index)}`);
  }

  if (process.env.PROBE) {
    // Shows what the puzzles measure before the curve is chosen: 10%, 50% and 90% per block of five levels.
    for (const age of AGES) for (let chapter = 0; chapter < 8; chapter++) {
      const row = [0, 6, 12, 18, 24].map((position) => {
        const scores = Array.from({ length: 200 }, () => make(random, spotAt(age, chapter, position)))
          .filter((puzzle) => puzzle !== undefined).map(score).sort((a, b) => a - b);
        return `${[0.1, 0.5, 0.9].map((part) => scores[Math.floor(scores.length * part)]?.toFixed(1)).join("/")} (${scores.length})`;
      });
      console.log(age, `Bab ${chapter + 1}`, row.join("   "));
    }
    process.exit();
  }

  const seen = byAge(() => new Set<string>());
  const usedHints = byAge(() => new Map<string, number>());
  const previous = byAge(() => ({ score: 0, looks: [] as string[] }));
  /** Scores of the first and the last level of the chapter before. */
  const edges = byAge(() => ({ first: 0, last: 0 }));

  return allTitles.map((title, index) => {
    const chapter = Math.floor(index / CHAPTER);
    const position = index % CHAPTER;
    const chosen = {} as Record<AgeGroup, { puzzle: Puzzle<Level>; score: number }>;
    for (const age of AGES) {
      const spot = spotAt(age, chapter, position);
      const [start, end] = curve[age][chapter];
      const goal = start + (end - start) * spot.progress;
      // A new chapter introduces a new idea, so it may start easier than the last one ended.
      // It still starts above the start, and ends above the end, of that chapter.
      const floor = position === 0 ? 0 : previous[age].score;
      const above = position === 0 ? edges[age].first : position === CHAPTER - 1 ? edges[age].last : 0;
      let slack = 0.6;
      const allowed = (value: number) => value >= floor && value > above && value <= goal + slack
        && (age === "5-6" ? value < chosen["7-8"].score : age === "9+" ? value > chosen["7-8"].score : true);
      const options: { puzzle: Puzzle<Level>; score: number; look: string; miss: number }[] = [];
      const byHand = fixed[index + 1]?.[age];
      if (byHand) options.push({ puzzle: byHand, score: score(byHand), look: look(byHand), miss: 0 });
      const wanted = byHand ? 0 : samples(spot);
      const reach = [Infinity, -Infinity];
      for (let tries = 0; tries < wanted * 60 && options.length < wanted; tries++) {
        // Nothing found for a while: a slightly bigger step up is better than no level.
        if (tries === wanted * 30 && !options.length) slack = 1.4;
        const puzzle = make(random, spot);
        if (!puzzle || seen[age].has(JSON.stringify(puzzle))) continue;
        const value = score(puzzle);
        reach[0] = Math.min(reach[0], value);
        reach[1] = Math.max(reach[1], value);
        if (!allowed(value)) continue;
        const style = look(puzzle);
        options.push({ puzzle, score: value, look: style, miss: Math.abs(value - goal) + previous[age].looks.filter((other) => other === style).length * 0.25 });
      }
      const best = options.sort((a, b) => a.miss - b.miss)[0];
      if (!best) throw new Error(`Level ${index + 1} (${age}): nothing fits ${goal.toFixed(2)} from ${floor.toFixed(2)}; puzzles range ${reach}, 7–8 is ${chosen["7-8"]?.score}`);
      if (process.env.SHOW) console.log(index + 1, age, goal.toFixed(2), best.score, options.length, `${reach.map((value) => value.toFixed(1))}`, JSON.stringify(best.puzzle));
      seen[age].add(JSON.stringify(best.puzzle));
      previous[age] = { score: best.score, looks: [best.look, ...previous[age].looks].slice(0, 4) };
      chosen[age] = best;
      if (position === 0) edges[age].first = best.score;
      if (position === CHAPTER - 1) edges[age].last = best.score;
    }
    const withHint = (age: AgeGroup) => {
      const { puzzle } = chosen[age];
      const used = usedHints[age];
      // Start at another place in the list each time, then take the hint that was used least.
      const all = hints(puzzle, spotAt(age, chapter, position));
      const turned = all.map((_, offset) => all[(position + offset) % all.length]);
      const hint = turned.reduce((best, item) => (used.get(item) ?? 0) < (used.get(best) ?? 0) ? item : best);
      used.set(hint, (used.get(hint) ?? 0) + 1);
      return { ...puzzle, hint };
    };
    return {
      id: index + 1,
      free: index < 5,
      title,
      ...withHint("7-8"),
      ages: { "5-6": withHint("5-6"), "9+": withHint("9+") } as AgeVariants<Level>,
    } as unknown as Level;
  });
}

/** The data file: one level per line, so a change in the generator gives a readable diff. */
export function levelFile(name: string, type: string, script: string, levels: readonly unknown[]): string {
  return `import type { ${type} } from "@/lib/game-types";

// Made by scripts/${script}. Change the generator, not this file.
// The level itself is for ages 7–8; \`ages\` holds the puzzle for the other two.
export const ${name}: ${type}[] = [
${levels.map((level) => `  ${JSON.stringify(level)},`).join("\n")}
];
`;
}
