import type { TargetLevelConfig } from "./game-types";

export type CardSign = 1 | -1;

/** What the child has put on the tower. `last` is the newest brick, the one that falls off after a mistake. */
export interface TowerSelection {
  indices: number[];
  signs: Record<number, CardSign>;
  blankValue: number | null;
  last: number | "blank" | null;
}

export const EMPTY_TOWER: TowerSelection = { indices: [], signs: {}, blankValue: null, last: null };

export interface Brick {
  kind: "fixed" | "blank" | "card";
  /** Place in `fixedCards` or `pool`. */
  index: number;
  value: number;
  /** Covers these heights. A minus brick covers the part it takes away. */
  from: number;
  to: number;
  isMinus: boolean;
}

/** Stacks the plus bricks from the ground up, then takes the minus bricks away from the top. */
export function buildTower({ pool, fixedCards = [] }: TargetLevelConfig, { indices, signs, blankValue }: TowerSelection) {
  const bricks: Brick[] = [];
  let height = 0;
  const stack = (kind: Brick["kind"], index: number, value: number) => {
    bricks.push({ kind, index, value, from: height, to: height + value, isMinus: false });
    height += value;
  };
  fixedCards.forEach((value, index) => stack("fixed", index, value));
  if (blankValue !== null) stack("blank", 0, blankValue);
  for (const index of indices) if (signs[index] !== -1) stack("card", index, pool[index]);

  const top = height;
  for (const index of indices) {
    if (signs[index] !== -1) continue;
    const value = pool[index];
    bricks.push({ kind: "card", index, value, from: Math.max(0, height - value), to: Math.max(0, height), isMinus: true });
    height -= value;
  }
  return { bricks, sum: height, top };
}

export function addCard(selection: TowerSelection, index: number, sign: CardSign): TowerSelection {
  return { ...selection, indices: [...selection.indices, index], signs: { ...selection.signs, [index]: sign }, last: index };
}

export function removeCard(selection: TowerSelection, index: number): TowerSelection {
  const signs = { ...selection.signs };
  delete signs[index];
  return { ...selection, indices: selection.indices.filter((item) => item !== index), signs, last: null };
}
