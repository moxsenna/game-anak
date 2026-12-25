import { solveTarget } from "@/lib/target-solver";
import type { TargetLevelConfig } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";
import { additionEffort, magnitude, round, searchEffort, storedForAge, sum } from "./number-effort";

const choose = (n: number, k: number): number => k <= 0 ? 1 : choose(n - 1, k - 1) * n / k;

/** Taking the biggest card that still fits, again and again. Works for easy levels only. */
function isGreedy(pool: readonly number[], goal: number, count?: number): boolean {
  let left = goal;
  let used = 0;
  for (const value of [...pool].sort((a, b) => b - a)) {
    if (value > left) continue;
    left -= value;
    used += 1;
  }
  return left === 0 && (count === undefined || used === count);
}

function difficulty(level: TargetLevelConfig): number {
  const { pool, target, requiredCount, fixedCards = [], allowSubtract, blankCard, blankChoices = [], secondTarget, distinctCombos = 1, bonusMinCards, beginner } = level;
  const fixed = sum(fixedCards);

  function oneTower(goal: number, excluded: readonly number[], skip = 0): number {
    const answers = solveTarget(level, goal, excluded);
    const answer = answers[Math.min(skip, answers.length - 1)];
    const cards = answer.indices.length;
    const terms = [fixed, answer.blankValue ?? 0, ...answer.indices.filter((index) => answer.signs[index] !== -1).map((index) => pool[index])].filter(Boolean);
    const minus = answer.indices.filter((index) => answer.signs[index] === -1);
    const ways = choose(pool.length - excluded.length, cards) * (allowSubtract ? 2 ** Math.min(cards, 2) : 1) * (blankCard ? blankChoices.length : 1);
    const alike = answers.filter(({ indices }) => indices.length === cards).length;
    const greedy = !allowSubtract && !blankCard && isGreedy(pool.filter((_, index) => !excluded.includes(index)), goal - fixed, requiredCount);
    return additionEffort(terms) + minus.length * (0.6 + magnitude(goal) / 2) + 0.55 * searchEffort(ways, alike) + (greedy ? 0 : 0.35);
  }

  let effort = oneTower(target, []) + additionEffort(fixedCards) * 0.5 + (requiredCount ? 0.2 : 0) + (blankCard ? 0.5 : 0) + (allowSubtract ? 0.4 : 0);
  if (secondTarget !== undefined) {
    const firsts = solveTarget(level);
    const open = firsts.filter(({ indices }) => solveTarget(level, secondTarget, indices).length);
    // Many ways to fill the first chest leave the wrong cards for the second one.
    effort += 0.5 + 0.8 * oneTower(secondTarget, open[0].indices) + searchEffort(firsts.length, open.length);
  }
  for (let combo = 1; combo < distinctCombos; combo++) effort += 0.3 + 0.5 * oneTower(target, [], combo);
  if (bonusMinCards !== undefined) effort += 0.4 + 0.5 * searchEffort(solveTarget(level).length);
  return round(effort * (beginner ? 0.85 : 1));
}

export const tuning: LevelTuning<TargetLevelConfig> = { forAge: storedForAge, difficulty };
