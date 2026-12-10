import type { TargetLevelConfig } from "./game-types";

export interface TargetSelectionOptions {
  signs?: Record<number, 1 | -1>;
  blankValue?: number | null;
  activeTarget?: number;
}

export function comboSignature(
  pool: number[],
  selectedIndices: number[],
  signs?: Record<number, 1 | -1>,
): string {
  return selectedIndices
    .map((index) => pool[index] * (signs?.[index] ?? 1))
    .sort((a, b) => a - b)
    .join(",");
}

export function evaluateTargetSelection(
  {
    pool,
    target,
    requiredCount,
    fixedCards,
    allowSubtract,
    blankCard,
  }: Pick<
    TargetLevelConfig,
    "pool" | "target" | "requiredCount" | "fixedCards" | "allowSubtract" | "blankCard"
  >,
  selectedIndices: number[],
  options?: TargetSelectionOptions,
) {
  const fixedSum = (fixedCards ?? []).reduce((total, value) => total + value, 0);
  const poolSum = selectedIndices.reduce(
    (total, index) => total + pool[index] * (options?.signs?.[index] ?? 1),
    0,
  );
  const blankSum = blankCard && options?.blankValue != null ? options.blankValue : 0;
  const sum = fixedSum + poolSum + blankSum;

  const count = selectedIndices.length;
  const effectiveTarget = options?.activeTarget ?? target;
  const isOver = allowSubtract ? false : sum > effectiveTarget;
  const countMatches = requiredCount === undefined || count === requiredCount;
  const blankReady = !blankCard || options?.blankValue != null;
  const hasSelection = count > 0 || (Boolean(blankCard) && options?.blankValue != null);
  const isSolved = hasSelection && blankReady && sum === effectiveTarget && countMatches;
  const isWrong =
    isOver ||
    (requiredCount !== undefined && !isSolved &&
      (count > requiredCount || (blankReady && (sum === effectiveTarget || count === requiredCount))));

  return { sum, isSolved, isOver, isWrong };
}
