import type { BalanceLevelConfig } from "@/lib/game-types";
import type { LevelTuning } from "@/lib/level-tuning";
import { additionEffort, differenceEffort, magnitude, round, searchEffort, storedForAge, sum } from "./number-effort";

/** Every single move of a Bab 4, 5 or 8 level, and how many of them balance the scale. */
export function countMoves({ mode, left, rightFixed: right, choices, replaceableSide }: BalanceLevelConfig) {
  const gap = sum(left) - sum(right);
  const swapsLeft = mode === "move" || replaceableSide === "right" ? [] : left;
  const swapsRight = mode === "move" || replaceableSide === "left" ? [] : right;
  const moves = mode === "replace" ? 0 : left.length + right.length;
  const goodMoves = mode === "replace" ? 0
    : left.filter((value) => 2 * value === gap).length + right.filter((value) => 2 * value === -gap).length;
  const goodSwaps = swapsLeft.filter((value) => choices.includes(value - gap)).length + swapsRight.filter((value) => choices.includes(value + gap)).length;
  return { gap, all: moves + (swapsLeft.length + swapsRight.length) * choices.length, goodMoves, goodSwaps };
}

function difficulty(level: BalanceLevelConfig): number {
  const { mode = "fill", left, rightFixed: right, choices, showSums = true, slotSide = "right", slotCount = 1, mysteryValue = 0, mysteryCount = [1, 0], clueScale, beginner } = level;
  const [l, r] = [sum(left), sum(right)];
  // The totals under the pans and the dots both save work.
  const reading = (showSums ? 0.35 : 1) * (beginner ? 0.85 : 1);
  const adding = (additionEffort(left) + additionEffort(right)) * reading;
  const picking = 0.35 * searchEffort(choices.length);

  if (mode === "mystery") {
    const net = mysteryCount[0] - mysteryCount[1];
    return round(0.8 + additionEffort(left) + additionEffort(right) + differenceEffort(l, r) + picking + (net - 1) * (0.6 + magnitude(net * mysteryValue) / 2) + mysteryCount[1] * 1.1);
  }
  if (mode === "two-scales") {
    const clue = [clueScale!.left, clueScale!.right].map((side) => side.filter((token) => typeof token === "number"));
    const objects = clueScale!.left.length - clue[0].length;
    const first = additionEffort(clue[1]) + differenceEffort(sum(clue[0]), sum(clue[1])) + (objects - 1) * (0.6 + magnitude(objects * mysteryValue) / 2);
    const objectsOnScale = Array.from({ length: mysteryCount[0] }, () => mysteryValue);
    const second = additionEffort([...objectsOnScale, ...left]) + additionEffort(right) + differenceEffort(l + mysteryCount[0] * mysteryValue, r);
    return round(1 + first + second + picking);
  }
  if (mode === "fill") {
    if (slotCount === 1 && slotSide !== "both") return round(adding + differenceEffort(l, r) + picking);
    const pairs = choices.flatMap((a, index) => choices.slice(slotSide === "both" ? 0 : index).map((b) => [a, b]));
    const right2 = pairs.filter(([a, b]) => slotSide === "both" ? l + a === r + b : a + b === Math.abs(l - r));
    return round(0.5 + adding + (l === r ? 0.2 : differenceEffort(l, r)) + 0.7 * searchEffort(pairs.length, right2.length)
      + Math.min(...right2.map(([a, b]) => additionEffort([a, b]))) + (slotSide === "both" ? 0.5 : 0));
  }

  const { gap, all, goodMoves, goodSwaps } = countMoves(level);
  const halving = 0.5 + magnitude(gap) / 2 + ([...left, ...right].includes(Math.abs(gap)) ? 0.4 : 0);
  const swapping = 0.6 + magnitude(Math.max(...choices, 0));
  const planning = mode === "move" ? halving : mode === "replace" ? swapping
    : 0.8 + (goodMoves && goodSwaps ? Math.min(halving, swapping) : (halving + swapping) * 0.65);
  return round(adding + differenceEffort(l, r) + planning + 0.5 * searchEffort(all, goodMoves + goodSwaps));
}

export const tuning: LevelTuning<BalanceLevelConfig> = { forAge: storedForAge, difficulty };
