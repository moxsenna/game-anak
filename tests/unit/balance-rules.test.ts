import { describe, expect, it } from "vitest";
import { BALANCE_LEVELS } from "@/data/levels";
import { AGE_GROUPS } from "@/lib/age-group";
import { getSlotSides, NO_MOVE, weigh, type BalanceMove, type Side } from "@/lib/balance-rules";
import type { BalanceLevelConfig } from "@/lib/game-types";
import { tuning } from "@/lib/tuning/balance";

const ALL_AGES = BALANCE_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => tuning.forAge(level, age)));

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
    for (const level of ALL_AGES) {
      const results = allMoves(level).map((move) => weigh(level, move));
      expect(results.every(({ isComplete }) => isComplete), `level ${level.id}`).toBe(true);
      expect(results.some(({ isSolved }) => isSolved), `level ${level.id}`).toBe(true);
      expect(results.some(({ isSolved }) => !isSolved), `level ${level.id}`).toBe(true);
    }
  });

  it("belum selesai sebelum anak melakukan sesuatu", () => {
    for (const level of ALL_AGES) expect(weigh(level, NO_MOVE).isSolved, `level ${level.id}`).toBe(false);
  });

  it("tebakan benda misterius ikut ditimbang", () => {
    const level = BALANCE_LEVELS.find(({ mode }) => mode === "mystery")!;
    expect(weigh(level, NO_MOVE).left).toBe(weigh(level, NO_MOVE).right);
    const heavy = weigh(level, { ...NO_MOVE, slots: [level.mysteryValue! + 2] });
    expect(heavy.left - heavy.right).toBe(2);
  });

  it("benda misterius yang sama bisa ada beberapa, juga di kedua sisi", () => {
    const level = ALL_AGES.find(({ mysteryCount }) => mysteryCount?.[1])!;
    const [here, there] = level.mysteryCount!;
    const { pans, left, right } = weigh(level, NO_MOVE);
    expect(pans.left.filter(({ kind }) => kind === "mystery")).toHaveLength(here);
    expect(pans.right.filter(({ kind }) => kind === "mystery")).toHaveLength(there);
    expect(left).toBe(right);
    const heavy = weigh(level, { ...NO_MOVE, slots: [level.mysteryValue! + 1] });
    expect(heavy.left - heavy.right).toBe(here - there);
  });

  it("muat di timbangan dan di layar HP", () => {
    for (const level of ALL_AGES) {
      const { pans } = weigh(level, NO_MOVE);
      expect(Math.max(pans.left.length, pans.right.length), `level ${level.id}`).toBeLessThanOrEqual(6);
      expect(level.choices.length).toBeLessThanOrEqual(4);
      expect(new Set(level.choices).size).toBe(level.choices.length);
      if (level.beginner) expect(Math.max(...level.left, ...level.rightFixed), `level ${level.id}`).toBeLessThanOrEqual(10);
    }
  });
});
