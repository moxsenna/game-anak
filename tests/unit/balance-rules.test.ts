import { describe, expect, it } from "vitest";
import { BALANCE_BEGINNER_LEVELS, BALANCE_LEVELS } from "@/data/levels";
import { getSlotSides, NO_MOVE, weigh, type BalanceMove, type Side } from "@/lib/balance-rules";
import type { BalanceLevelConfig } from "@/lib/game-types";

/** Every complete move a child can make on the scale. */
function allMoves(level: BalanceLevelConfig): BalanceMove[] {
  const { mode = "fill", choices, replaceableSide } = level;
  const blocks = [
    ...level.left.map((_, index) => ({ side: "left" as Side, index })),
    ...level.rightFixed.map((_, index) => ({ side: "right" as Side, index })),
  ];
  const slots = mode === "mystery" ? 1 : getSlotSides(level).length;
  if (slots === 1) return choices.map((value) => ({ ...NO_MOVE, slots: [value] }));
  if (slots === 2) return choices.flatMap((a) => choices.map((b) => ({ ...NO_MOVE, slots: [a, b] })));
  return [
    ...(mode === "replace" ? [] : blocks.map((moved) => ({ ...NO_MOVE, moved }))),
    ...(mode === "move" ? [] : blocks
      .filter(({ side }) => !replaceableSide || side === replaceableSide)
      .flatMap((block) => choices.map((value) => ({ ...NO_MOVE, swapped: { ...block, value } })))),
  ];
}

describe("aturan Timbangan Ajaib", () => {
  it("setiap level bisa diseimbangkan, tapi tidak oleh semua jawaban", () => {
    for (const level of [...BALANCE_LEVELS, ...BALANCE_BEGINNER_LEVELS.filter(({ beginner }) => beginner)]) {
      const results = allMoves(level).map((move) => weigh(level, move));
      expect(results.every(({ isComplete }) => isComplete), `level ${level.id}`).toBe(true);
      expect(results.some(({ isSolved }) => isSolved), `level ${level.id}`).toBe(true);
      expect(results.some(({ isSolved }) => !isSolved), `level ${level.id}`).toBe(true);
    }
  });

  it("belum selesai sebelum anak melakukan sesuatu", () => {
    for (const level of BALANCE_LEVELS) expect(weigh(level, NO_MOVE).isSolved, `level ${level.id}`).toBe(false);
  });

  it("tebakan benda misterius ikut ditimbang", () => {
    const level = BALANCE_LEVELS.find(({ mode }) => mode === "mystery")!;
    expect(weigh(level, NO_MOVE).left).toBe(weigh(level, NO_MOVE).right);
    const heavy = weigh(level, { ...NO_MOVE, slots: [level.mysteryValue! + 2] });
    expect(heavy.left - heavy.right).toBe(2);
  });
});
