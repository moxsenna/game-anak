import type { PatternLevelConfig, PatternToken } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";
import { completeRow, findRule, levelAnswers, ruleEffort, splitTraits } from "@/lib/pattern-rules";
import { magnitude, round, searchEffort, storedForAge } from "./number-effort";

/** Pieces that share a trait with a right answer are the ones that fool a child. */
const looksLike = (a: PatternToken, b: PatternToken) => {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= 2;
  const [first, second] = [splitTraits(a), splitTraits(b)];
  return Boolean(first && second && (first[0] === second[0] || first[1] === second[1]));
};

function difficulty(level: PatternLevelConfig): number {
  const { mode = "fill", sequence, choices, wrongIndex, stepClue, mirrorAdd = 0, branches = [], branchBy = "look" } = level;
  const row = completeRow(level);
  const answers = levelAnswers(level);
  const numbers = row.filter((token) => typeof token === "number");
  const gaps = sequence.flatMap((token, index) => token === null || index === wrongIndex ? [index] : []);
  const reading = 0.08 * row.length + (numbers.length ? 0.35 * magnitude(Math.max(...numbers)) : 0);
  const picking = 0.35 * searchEffort(choices.length) * gaps.length
    + 0.12 * choices.filter((choice) => !answers.includes(choice) && answers.some((answer) => looksLike(choice, answer))).length;
  // Continuing at the end is easiest. A gap in front means working backwards.
  const placing = gaps.reduce((total, gap, order) => total + (gap === row.length - 1 ? 0 : gap < 2 ? 0.45 : 0.2)
    + (order ? 0.5 + (gap - gaps[order - 1] === 1 ? 0.3 : 0) : 0), 0);

  if (mode === "mirror") {
    const kinds = new Set(row.slice(0, Math.ceil(row.length / 2))).size;
    const looking = gaps.reduce((total, gap) => total + 0.1 * Math.abs(2 * gap - row.length + 1), 0);
    const adding = mirrorAdd ? 0.8 + gaps.length * 0.5 * magnitude(mirrorAdd) : 0;
    return round(1 + reading + picking + placing + 0.3 * kinds + looking + adding);
  }
  const rule = ruleEffort(findRule(row)!) * (stepClue ? 0.5 : 1);
  if (mode === "fix-wrong") {
    // Every piece is a suspect, and one that belongs to the pattern hides better than a stranger.
    const wrong = sequence[wrongIndex!]!;
    const hiding = row.includes(wrong) || looksLike(wrong, level.answer) ? 0.6 : 0;
    return round(0.8 + reading + rule + picking + 0.5 * searchEffort(row.length) + hiding);
  }
  if (mode === "branch") {
    const others = branches.filter(({ sequence: path }) => JSON.stringify(path) !== JSON.stringify(sequence));
    const comparing = others.reduce((total, path) =>
      total + 0.4 + (branchBy === "look" ? 0 : 0.35 * ruleEffort(findRule(completeRow(path))!) + (branchBy === "solve" ? 0.8 : 0)), 0);
    return round(1 + reading + rule + picking + placing + comparing);
  }
  return round(0.3 + reading + rule + picking + placing);
}

export const tuning: LevelTuning<PatternLevelConfig> = { forAge: storedForAge, difficulty };
