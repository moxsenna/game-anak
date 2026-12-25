import type { BalanceLevelConfig } from "./game-types";

export type Side = "left" | "right";
export interface BlockRef { side: Side; index: number }

/** What the child has done so far. At most one of `moved` and `swapped` is set. */
export interface BalanceMove {
  /** One entry per empty place, left to right. */
  slots: readonly (number | null)[];
  moved: BlockRef | null;
  swapped: (BlockRef & { value: number }) | null;
}

export interface BalanceBlock {
  /** `slot` is an empty place or the block put there. `mystery` hides its weight. */
  kind: "fixed" | "moved" | "swapped" | "slot" | "mystery";
  value: number | null;
  /** Position in the level for blocks that came with it, or the slot number. */
  index: number;
  origin: Side;
}

export const NO_MOVE: BalanceMove = { slots: [], moved: null, swapped: null };

export const otherSide = (side: Side): Side => side === "left" ? "right" : "left";

/** Which side each empty place is on. Move and swap levels have none; a guess about the mystery weight is not on a pan. */
export function getSlotSides({ mode = "fill", slotCount = 1, slotSide = "right" }: BalanceLevelConfig): Side[] {
  if (mode !== "fill" && mode !== "two-scales") return [];
  if (slotSide === "both") return ["left", "right"];
  return Array.from({ length: slotCount }, () => slotSide);
}

/** Puts every block on its pan and weighs both sides. */
export function weigh(level: BalanceLevelConfig, move: BalanceMove) {
  const { mode = "fill", mysteryValue = 0 } = level;
  const pans: Record<Side, BalanceBlock[]> = { left: [], right: [] };

  if (mode === "mystery" || mode === "two-scales") {
    // A guess is weighed as if it were true, so the scale shows whether it is too much or too little.
    const value = (mode === "mystery" ? move.slots[0] : null) ?? mysteryValue;
    (["left", "right"] as const).forEach((side, pan) => {
      for (let index = 0; index < (level.mysteryCount ?? [1, 0])[pan]; index++) pans[side].push({ kind: "mystery", value, index, origin: side });
    });
  }
  for (const side of ["left", "right"] as const) {
    (side === "left" ? level.left : level.rightFixed).forEach((value, index) => {
      const isMoved = move.moved?.side === side && move.moved.index === index;
      const isSwapped = move.swapped?.side === side && move.swapped.index === index;
      pans[isMoved ? otherSide(side) : side].push({
        kind: isMoved ? "moved" : isSwapped ? "swapped" : "fixed",
        value: isSwapped ? move.swapped!.value : value,
        index,
        origin: side,
      });
    });
  }
  const slotSides = getSlotSides(level);
  slotSides.forEach((side, index) => pans[side].push({ kind: "slot", value: move.slots[index] ?? null, index, origin: side }));

  const total = (side: Side) => pans[side].reduce((sum, { value }) => sum + (value ?? 0), 0);
  const [left, right] = [total("left"), total("right")];
  const isComplete = mode === "mystery"
    ? move.slots[0] != null
    : slotSides.length
      ? slotSides.every((_, index) => move.slots[index] != null)
      : move.moved !== null || move.swapped !== null;
  return { pans, left, right, isComplete, isSolved: isComplete && left === right };
}
