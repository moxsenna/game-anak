import { levelsForAge } from "@/data/levels-for-age";
import { describe, expect, it } from "vitest";
import { canReachMazeGoal } from "../../scripts/level-solvability";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLDS } from "@/data/logic-levels";
import { checkAssignments } from "@/lib/detective-rules";
import {
  balanceHints,
  challengeHints,
  mazeHints,
  patternHints,
  solveDetective,
  solveTarget,
  sortingHints,
  storyHints,
  targetHints,
  type CoachHints,
} from "@/lib/coach-hints";
import { evaluateTargetSelection } from "@/lib/target-selection";
import { AGE_GROUPS } from "@/lib/age-group";
import { tuning as balanceTuning } from "@/lib/tuning/balance";
import { tuning as patternTuning } from "@/lib/tuning/pattern";
import { tuning as targetTuning } from "@/lib/tuning/target";

const BALANCE_ALL = BALANCE_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => balanceTuning.forAge(level, age)));
const TARGET_ALL = TARGET_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => targetTuning.forAge(level, age)));
const PATTERN_ALL = PATTERN_LEVELS.flatMap((level) => AGE_GROUPS.map((age) => patternTuning.forAge(level, age)));

const allHints: [string, readonly { id: number }[], (level: never) => CoachHints][] = [
  ["balance", BALANCE_ALL, balanceHints],
  ["target", TARGET_ALL, targetHints],
  ["pattern", PATTERN_ALL, patternHints],
  ["maze", AGE_GROUPS.flatMap((age) => levelsForAge("maze", age)), mazeHints],
  ["sorting", AGE_GROUPS.flatMap((age) => levelsForAge("sorting", age)), sortingHints],
  ["story", LOGIC_WORLDS.story.levels, storyHints],
  ...Object.entries(CHALLENGE_WORLDS).map(([id, { levels }]) =>
    [id, levels, challengeHints] as [string, readonly { id: number }[], (level: never) => CoachHints]),
];

it.each(allHints)("gives three complete, different hints for every %s level", (_, levels, hints) => {
  for (const level of levels) {
    const lines = hints(level as never);
    expect(lines).toHaveLength(3);
    for (const line of lines) {
      expect(line, `level ${level.id}`).toMatch(/^[\p{Lu}“].*[.!?]$/u);
      expect(line, `level ${level.id}`).not.toMatch(/undefined|null|NaN|Infinity|kartu 0/);
    }
    expect(lines[0], `level ${level.id}`).not.toBe(lines[2]);
  }
});

describe("answers Kiko gives away", () => {
  it("balances each scale", () => {
    for (const level of BALANCE_ALL) {
      const answer = balanceHints(level)[2];
      const [left, right] = [level.left, level.rightFixed].map((side) => side.reduce((sum, value) => sum + value, 0));
      const numbers = answer.match(/\d+/g)!.map(Number);
      const moved = /^Pindahkan balok (\d+) dari sisi (kiri|kanan)/.exec(answer);
      const swapped = /^Ganti balok (\d+) di sisi (kiri|kanan) dengan (\d+)/.exec(answer);
      if (moved) {
        const [side, change] = moved[2] === "kiri" ? [level.left, -1] : [level.rightFixed, 1];
        expect(side).toContain(numbers[0]);
        expect(left + change * numbers[0]).toBe(right - change * numbers[0]);
      } else if (swapped) {
        const [side, change] = swapped[2] === "kiri" ? [level.left, 1] : [level.rightFixed, -1];
        expect(side).toContain(numbers[0]);
        expect(level.choices).toContain(numbers[1]);
        expect(left + change * (numbers[1] - numbers[0])).toBe(right);
      } else if (level.mode === "mystery") {
        expect(numbers).toEqual([level.mysteryValue]);
        const [here, there] = level.mysteryCount ?? [1, 0];
        expect(left + here * numbers[0]).toBe(right + there * numbers[0]);
      } else if (level.slotCount === 2) {
        const [a, b] = numbers;
        expect(level.choices).toEqual(expect.arrayContaining([a, b]));
        if (level.slotSide === "both") expect(left + a).toBe(right + b);
        else expect(level.slotSide === "left" ? left + a + b : left).toBe(level.slotSide === "left" ? right : right + a + b);
      } else {
        const full = left + (level.mode === "two-scales" ? level.mysteryValue! * (level.mysteryCount?.[0] ?? 1) : 0);
        expect(level.choices).toContain(numbers[0]);
        expect(level.slotSide === "left" ? full + numbers[0] : full).toBe(level.slotSide === "left" ? right : right + numbers[0]);
      }
    }
  });

  it("reaches each target with cards that are still free", () => {
    for (const level of TARGET_ALL) {
      const answers = solveTarget(level);
      expect(answers.length, `level ${level.id}`).toBeGreaterThanOrEqual(level.distinctCombos ?? 1);
      for (const answer of answers) expect(evaluateTargetSelection(level, answer.indices, answer).isSolved).toBe(true);
      const equations = targetHints(level)[2].match(/[\d+− ]+= \d+/g)!;
      expect(equations.length).toBe(level.secondTarget !== undefined ? 2 : level.distinctCombos ?? 1);
      for (const equation of equations) {
        const [sum, goal] = equation.replaceAll("−", "-").replaceAll(" ", "").split("=");
        expect(sum.match(/[+-]?\d+/g)!.reduce((total, term) => total + Number(term), 0), equation).toBe(Number(goal));
      }
    }
  });

  it("walks every maze to the chest", () => {
    for (const level of LOGIC_WORLDS.maze.levels) {
      expect(canReachMazeGoal(level), `level ${level.id}`).toBe(true);
      expect(mazeHints(level)[2]).toMatch(/^Jalan lengkap dari titik mulai: ((atas|bawah|kiri|kanan)( \d+ kali)?(, |\.$))+$/);
    }
  });

  it("solves every challenge world", () => {
    for (const level of CHALLENGE_WORLDS.detective.levels) {
      expect(checkAssignments(level, solveDetective(level))).toBe("correct");
    }
  });
});
