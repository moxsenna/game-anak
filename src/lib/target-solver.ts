import type { TargetLevelConfig } from "./game-types";
import { comboSignature, evaluateTargetSelection } from "./target-selection";

export interface TargetAnswer {
  indices: number[];
  signs: Record<number, 1 | -1>;
  blankValue: number | null;
}

/** All ways to reach `activeTarget`, shortest first and without repeated number combinations. */
export function solveTarget(level: TargetLevelConfig, activeTarget = level.target, excluded: readonly number[] = []): TargetAnswer[] {
  let answers: TargetAnswer[] = [{ indices: [], signs: {}, blankValue: null }];
  level.pool.forEach((_, index) => {
    if (excluded.includes(index)) return;
    answers = answers.flatMap((answer) => {
      const indices = [...answer.indices, index];
      return [
        answer,
        { ...answer, indices },
        ...(level.allowSubtract ? [{ ...answer, indices, signs: { ...answer.signs, [index]: -1 as const } }] : []),
      ];
    });
  });
  const blanks = level.blankCard ? level.blankChoices ?? [] : [null];
  const seen = new Set<string>();
  return answers
    .flatMap((answer) => blanks.map((blankValue) => ({ ...answer, blankValue })))
    .filter((answer) => evaluateTargetSelection(level, answer.indices, { ...answer, activeTarget }).isSolved)
    .sort((a, b) => a.indices.length - b.indices.length)
    .filter((answer) => {
      const signature = `${comboSignature(level.pool, answer.indices, answer.signs)}|${answer.blankValue}`;
      return !seen.has(signature) && Boolean(seen.add(signature));
    });
}
