import type { MazeLevel, ShapeCard, SortingLevel, StoryLevel } from "../src/data/logic-levels";
import { cellKey, cellsAt, filledCells, rotatedPiece, type ShapesLevel } from "../src/lib/challenge-rules";
import type { BalanceLevelConfig, PatternLevelConfig, TargetLevelConfig } from "../src/lib/game-types";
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
    case "mystery": return level.mysteryValue !== undefined && level.choices.includes(level.mysteryValue);
    case "two-scales": {
      const difference = delta + (level.mysteryValue ?? 0);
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

const MAZE_DIRECTIONS = [
  { dx: 0, dy: -1, arrow: "^", opposite: "v" },
  { dx: 0, dy: 1, arrow: "v", opposite: "^" },
  { dx: -1, dy: 0, arrow: "<", opposite: ">" },
  { dx: 1, dy: 0, arrow: ">", opposite: "<" },
] as const;

export function canReachMazeGoal({ rows }: MazeLevel): boolean {
  const flat = rows.join("");
  const startY = rows.findIndex((row) => row.includes("S"));
  if (startY < 0) return false;
  const requiredCheckpoint = flat.includes("2") ? 2 : flat.includes("1") ? 1 : 0;
  const requiresKey = flat.includes("K");
  const queue = [{ x: rows[startY].indexOf("S"), y: startY, key: false, door: false, checkpoint: 0, bridges: new Set<string>() }];
  const seen = new Set<string>();
  for (const state of queue) {
    const tile = rows[state.y][state.x];
    if (tile === "G") return true;
    const signature = JSON.stringify([state.x, state.y, state.key, state.door, state.checkpoint, [...state.bridges].sort()]);
    if (seen.has(signature)) continue;
    seen.add(signature);
    const bridges = new Set(state.bridges);
    if (tile === "=") bridges.add(cellKey(state));
    for (const { dx, dy, arrow, opposite } of MAZE_DIRECTIONS) {
      if ("^v<>".includes(tile) && tile !== arrow) continue;
      let { x, y } = state;
      let landing;
      do {
        const nx = x + dx;
        const ny = y + dy;
        const nextTile = rows[ny]?.[nx];
        if (!nextTile || nextTile === "X" || nextTile === opposite ||
          bridges.has(cellKey({ x: nx, y: ny })) || (nextTile === "D" && !state.door) ||
          (nextTile === "G" && ((requiresKey && !state.key) || state.checkpoint < requiredCheckpoint))
        ) break;
        x = nx;
        y = ny;
        landing = nextTile;
      } while (landing === "I");
      if (x === state.x && y === state.y) continue;
      let checkpoint = state.checkpoint;
      if (landing === "1") checkpoint = Math.max(1, checkpoint);
      if (landing === "2" && (checkpoint > 0 || !flat.includes("1"))) checkpoint = 2;
      queue.push({ x, y, key: state.key || landing === "K", door: state.door || landing === "B", checkpoint, bridges });
    }
  }
  return false;
}

export function canSortCards(level: SortingLevel): boolean {
  const matches = (card: ShapeCard, rule: Partial<ShapeCard>) =>
    (!rule.shape || rule.shape === card.shape) &&
    (!rule.color || rule.color === card.color) &&
    (!rule.size || rule.size === card.size);
  const stages = [level.bins, level.stageTwoBins];
  if (level.mode === "fix-wrong") {
    const bins = level.bins;
    const items = level.preSorted;
    return Boolean(bins && items?.length && items.every(({ card, binIndex }) =>
      bins[binIndex] && bins.some(({ rule }) => matches(card, rule))
    ) && items.some(({ card, binIndex }) => !matches(card, bins[binIndex].rule)));
  }
  if (level.mode === "two-stage" && stages.some((bins) => !bins?.length)) return false;
  return stages.every((bins) => !bins?.length || level.cards.every((card) =>
    bins.some(({ rule }) => matches(card, rule))
  ));
}

export function canCompleteStory(level: StoryLevel): boolean {
  const validIndex = (index: number | undefined) => index !== undefined &&
    Number.isInteger(index) && index >= 0 && index < level.steps.length;
  const validOrder = (order: readonly number[]) => order.length === level.steps.length &&
    new Set(order).size === level.steps.length && order.every(validIndex);
  if (!level.steps.every((step) => step.trim().length > 0)) return false;
  switch (level.mode) {
    case "missing": return validIndex(level.missingIndex);
    case "cause-effect": return level.steps.length >= 2;
    case "odd-one-out": return validIndex(level.oddIndex) && validOrder(level.displayOrder);
    case "multi-valid": return validOrder(level.displayOrder) && Boolean(level.validOrders?.some(validOrder));
    case "merge":
      return validOrder(level.displayOrder) && Boolean(level.branches?.length &&
        level.branches.every((branch) => branch.steps.every((step) => level.steps.includes(step))));
    default: return validOrder(level.displayOrder);
  }
}

export function canTileShape(level: ShapesLevel): boolean {
  const target = filledCells(level.target);
  const targetKeys = new Set(target.map(cellKey));
  const placements = level.pieces.map((piece) => {
    const fits: string[][] = [];
    for (let turns = 0; turns < 4; turns += 1) {
      const cells = rotatedPiece(piece.grid, turns);
      if (cells.length === 0) continue;
      for (const anchor of target) {
        const keys = cellsAt(cells, anchor).map(cellKey);
        if (keys.every((key) => targetKeys.has(key))) fits.push(keys);
      }
    }
    return fits;
  });
  function place(index: number, occupied: ReadonlySet<string>): boolean {
    if (index === placements.length) return occupied.size === targetKeys.size;
    return placements[index].some((keys) => keys.every((key) => !occupied.has(key)) &&
      place(index + 1, new Set([...occupied, ...keys])));
  }
  return place(0, new Set());
}
