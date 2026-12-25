import { describe, expect, it } from "vitest";
import { MACHINE_LEVELS } from "@/data/challenges/machine";
import { AGE_GROUPS } from "@/lib/age-group";
import { challengeHints } from "@/lib/coach-hints";
import { changeToy, guessesLeft, machineResult, ruleFits, runChanges, solvePrograms, type MachineToy } from "@/lib/machine-rules";
import { tuning } from "@/lib/tuning/machine";
import { machineProblem } from "../../scripts/world-checks";

const toy: MachineToy = { shape: "bintang", big: false, count: 3 };
const card = (...traits: ("daun" | "bintang" | "garis" | "titik")[]) => ({ id: traits.join("-"), traits });

describe("Mesin Kalau-Maka", () => {
  it.each(AGE_GROUPS)("every level has an answer and true hints for ages %s", (age) => {
    for (const level of MACHINE_LEVELS) {
      const version = tuning.forAge(level, age);
      expect(machineProblem(version), `level ${level.id}`).toBeNull();
      expect(version.task.direction).toBe(level.task.direction);
      const hints = challengeHints(version);
      expect(hints).toHaveLength(3);
      for (const hint of hints) {
        expect(hint, `level ${level.id}`).toMatch(/^\p{Lu}.*[.!?]$/u);
        expect(hint).not.toMatch(/undefined|null|NaN/);
      }
      expect(hints[0]).not.toBe(hints[2]);
    }
  });

  it("opens Level 1 with a leaf that lights the lamp, whatever the age", () => {
    for (const age of AGE_GROUPS) {
      const { rules, task } = tuning.forAge(MACHINE_LEVELS[0], age);
      expect(task.direction === "predict" && machineResult(rules, task.card)).toEqual(["lampu"]);
    }
  });

  it("knows and, or and not", () => {
    expect(ruleFits({ traits: ["daun", "garis"], signal: "lampu" }, card("daun"))).toBe(false);
    expect(ruleFits({ traits: ["daun", "garis"], signal: "lampu", match: "any" }, card("daun"))).toBe(true);
    expect(ruleFits({ traits: ["daun"], without: "titik", signal: "lampu" }, card("daun", "titik"))).toBe(false);
    expect(ruleFits({ traits: [], without: "titik", signal: "lampu" }, card("bintang"))).toBe(true);
  });

  it("passes a toy from machine to machine, and lets it through when the condition fails", () => {
    expect(runChanges(toy, [{ kind: "double" }, { kind: "add", by: 1, only: { min: 6 } }, { kind: "size" }]).at(-1)).toEqual({ shape: "bintang", big: true, count: 7 });
    expect(changeToy(toy, { kind: "double", only: { shape: "daun" } })).toBe(toy);
  });

  it("finds programs, and drops guesses that a tried card disproves", () => {
    const task = { direction: "program" as const, toy, goal: { ...toy, count: 8 }, blocks: [{ kind: "double" as const }, { kind: "add" as const, by: 1 }], slots: 2 };
    expect(solvePrograms(task)).toEqual([[1, 0]]);
    const secret = { direction: "secret" as const, tests: [card("daun"), card("garis")], guesses: [{ traits: ["daun"] as const, signal: "lampu" as const }, { traits: ["garis"] as const, signal: "lampu" as const }], secret: 1 };
    expect(guessesLeft(secret, [])).toEqual([0, 1]);
    expect(guessesLeft(secret, [0])).toEqual([1]);
  });
});
