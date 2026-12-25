import type { MazeLevel, SortingLevel, StoryLevel } from "../src/data/logic-levels";
import { crateFor, ruleAt, secondBins } from "../src/lib/sorting-rules";
import { findSpot, MAZE_STEPS, solveMaze, startMaze, stepMaze } from "../src/lib/maze-rules";
import type { BalanceLevelConfig, PatternLevelConfig, TargetLevelConfig } from "../src/lib/game-types";
import { storyPuzzle } from "../src/lib/story-rules";
import { comboSignature, evaluateTargetSelection } from "../src/lib/target-selection";

export function canBalance(level: BalanceLevelConfig): boolean {
  const delta = level.left.reduce((sum, value) => sum + value, 0) -
    level.rightFixed.reduce((sum, value) => sum + value, 0);
  const side = level.slotSide ?? "right";
  const canMove = () => level.left.some((value) => delta === 2 * value) ||
    level.rightFixed.some((value) => -delta === 2 * value);
  const canReplace = () =>
    (level.replaceableSide !== "right" && level.left.some((value) => level.choices.includes(value - delta))) ||
    (level.replaceableSide !== "left" && level.rightFixed.some((value) => level.choices.includes(value + delta)));
  switch (level.mode) {
    case "move": return canMove();
    case "replace": return canReplace();
    case "either": return canMove() || canReplace();
    case "mystery": {
      const [here, there] = level.mysteryCount ?? [1, 0];
      return level.mysteryValue !== undefined && level.choices.includes(level.mysteryValue) && delta + (here - there) * level.mysteryValue === 0;
    }
    case "two-scales": {
      const difference = delta + (level.mysteryValue ?? 0) * (level.mysteryCount?.[0] ?? 1);
      return level.choices.includes(side === "left" ? -difference : difference);
    }
    default:
      if (level.slotCount === 2) {
        return level.choices.some((a) => level.choices.some((b) =>
          side === "both" ? delta === b - a : delta === (side === "left" ? -(a + b) : a + b)
        ));
      }
      return level.choices.includes(side === "left" ? -delta : delta);
  }
}

export function canCompletePattern(level: PatternLevelConfig): boolean {
  if (level.mode === "fix-wrong") {
    return level.wrongIndex !== undefined && level.sequence[level.wrongIndex] != null &&
      level.choices.includes(level.answer);
  }
  const gaps = level.sequence.filter((token) => token === null).length;
  if (level.mode === "branch") {
    return gaps === 1 && level.choices.includes(level.answer) && Boolean(level.branches?.some(
      (branch) => branch.answer === level.answer && JSON.stringify(branch.sequence) === JSON.stringify(level.sequence)
    ));
  }
  const answers = level.answers ?? [level.answer];
  return gaps === answers.length && answers.every((answer) => level.choices.includes(answer));
}

export function canHitTargets(level: TargetLevelConfig): boolean {
  function search(target: number, excluded: ReadonlySet<number>, visit: (indices: number[], signs: Record<number, 1 | -1>) => boolean) {
    function select(index: number, indices: number[], signs: Record<number, 1 | -1>): boolean {
      if (index === level.pool.length) {
        const blanks = level.blankCard ? level.blankChoices ?? [] : [null];
        return blanks.some((blankValue) =>
          evaluateTargetSelection(level, indices, { signs, blankValue, activeTarget: target }).isSolved
        ) && visit(indices, signs);
      }
      if (select(index + 1, indices, signs)) return true;
      if (excluded.has(index) || (level.requiredCount !== undefined && indices.length >= level.requiredCount)) return false;
      const selected = [...indices, index];
      return select(index + 1, selected, signs) ||
        Boolean(level.allowSubtract && select(index + 1, selected, { ...signs, [index]: -1 }));
    }
    return select(0, [], {});
  }
  if (level.secondTarget !== undefined) {
    const secondTarget = level.secondTarget;
    return search(level.target, new Set(), (indices) => search(secondTarget, new Set(indices), () => true));
  }
  const signatures = new Set<string>();
  return search(level.target, new Set(), (indices, signs) => {
    signatures.add(comboSignature(level.pool, indices, signs));
    return signatures.size >= (level.distinctCombos ?? 1);
  });
}

/** Walks the way that the solver found by the rules of the game. */
export function canReachMazeGoal({ rows, energy = Infinity }: Pick<MazeLevel, "rows" | "energy">): boolean {
  if (!findSpot(rows, "S") || !findSpot(rows, "G")) return false;
  let state = startMaze(rows);
  for (const name of solveMaze({ rows })) {
    const move = stepMaze(rows, state, MAZE_STEPS.find((step) => step.name === name)!);
    if (move.blocked !== undefined || move.bitten) return false;
    if (move.atGoal) return move.state.steps <= energy;
    state = move.state;
  }
  return false;
}

export function canSortCards(level: SortingLevel): boolean {
  const { bins, preSorted, cards } = level;
  if (level.mode === "fix-wrong") {
    return Boolean(bins?.length && preSorted?.length && preSorted.every(({ card, binIndex }) => bins[binIndex] && crateFor(bins, card) >= 0)
      && preSorted.some(({ card, binIndex }) => crateFor(bins, card) !== binIndex));
  }
  return cards.length > 0 && cards.every((card, index) => {
    const rule = ruleAt(level, index);
    if (!rule.bins) return rule.mode !== "two-stage" && rule.mode !== "three-bins";
    const first = crateFor(rule.bins, card);
    const second = secondBins(rule, first);
    return first >= 0 && (second ? crateFor(second, card) >= 0 : rule.mode !== "two-stage");
  });
}

export function canCompleteStory(level: StoryLevel): boolean {
  if (!level.steps.length || !level.steps.every((step) => step.trim().length > 0)) return false;
  const { orders, choices, needed } = storyPuzzle(level);
  return needed > 0 && orders.length > 0 &&
    orders.every((order) => order.length === needed && order.every((id) => choices.some((choice) => choice.id === id)));
}
