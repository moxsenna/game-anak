import { describe, expect, it } from "vitest";
import { canCompletePattern } from "../../scripts/level-solvability";
import { PATTERN_LEVELS } from "@/data/levels";
import { AGE_GROUPS } from "@/lib/age-group";
import { completeRow, findRule, isMirror, levelAnswers } from "@/lib/pattern-rules";
import { tuning } from "@/lib/tuning/pattern";

const ALL_AGES = PATTERN_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => tuning.forAge(level, age)));

describe("aturan Jembatan Pola", () => {
  it("mengenali setiap jenis aturan", () => {
    expect(findRule(["🍎", "🍌", "🍎", "🍌"])).toEqual({ kind: "repeat", unit: ["🍎", "🍌"] });
    expect(findRule(["🍎", "🍌", "🍎", "🍎", "🍌", "🍎", "🍎", "🍎"])).toMatchObject({ kind: "growing" });
    expect(findRule([9, 7, 5, 3])).toEqual({ kind: "steps", steps: [-2] });
    expect(findRule([1, 3, 4, 6, 7])).toEqual({ kind: "steps", steps: [2, 1] });
    expect(findRule([3, 6, 12, 24])).toEqual({ kind: "double" });
    expect(findRule([1, 2, 4, 7, 11])).toMatchObject({ kind: "widening", change: 1 });
    expect(findRule([1, 9, 3, 8, 5, 7])).toEqual({ kind: "interleaved", steps: [2, -1] });
    expect(findRule([2, 5, 7, 12, 19])).toEqual({ kind: "add-previous" });
    expect(findRule(["🔴▲", "🔵▲", "🔴●", "🔵●", "🔴▲", "🔵▲"])).toEqual({ kind: "traits", colors: ["🔴", "🔵"], shapes: ["▲", "▲", "●", "●"] });
    expect(findRule(["🍎", "🍌", "🍎", "🍇", "🍌"])).toBeUndefined();
  });

  it("setiap level di setiap umur punya aturan, jawaban, dan ukuran yang muat", () => {
    for (const level of ALL_AGES) {
      const name = `level ${level.id}: ${JSON.stringify(level.sequence)}`;
      const row = completeRow(level);
      expect(canCompletePattern(level), name).toBe(true);
      expect(level.mode === "mirror" ? isMirror(row, level.mirrorAdd) : findRule(row), name).toBeTruthy();
      expect(row.length, name).toBeLessThanOrEqual(8);
      expect(level.choices.length, name).toBeLessThanOrEqual(4);
      expect(new Set(level.choices).size, name).toBe(level.choices.length);
      expect(level.choices.length, name).toBeGreaterThan(new Set(levelAnswers(level)).size);
    }
  });

  it("keping yang salah benar-benar merusak pola", () => {
    for (const level of ALL_AGES.filter(({ mode }) => mode === "fix-wrong")) {
      expect(findRule(level.sequence.map((token) => token!)), `level ${level.id}`).toBeUndefined();
    }
  });

  it("jalur yang berbeda punya nama yang berbeda", () => {
    for (const { id, branches = [] } of ALL_AGES) expect(new Set(branches.map(({ label }) => label)).size, `level ${id}`).toBe(branches.length);
  });
});
