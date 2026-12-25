import { describe, expect, it } from "vitest";
import { levelsForAge } from "@/data/levels-for-age";
import { AGE_GROUPS } from "@/lib/age-group";
import { challengeHints } from "@/lib/coach-hints";
import { allAnswers, brokenClues, checkAssignments, clueText, decodeCase, deduce } from "@/lib/detective-rules";

const answersOf = (code: string) => allAnswers(decodeCase(code));

describe("kasus Detektif Kiko", () => {
  it.each(AGE_GROUPS)("umur %s: satu jawaban, bisa dicari tanpa menebak, dan tidak ada petunjuk yang percuma", (age) => {
    for (const level of levelsForAge("detective", age)) {
      const answers = allAnswers(level);
      const found = deduce(level);
      expect(answers, `Level ${level.id}`).toHaveLength(1);
      expect(found?.answer, `Level ${level.id}`).toEqual(answers[0]);
      expect(brokenClues(level, answers[0]), `Level ${level.id}`).toEqual(found?.lie ? [found.lie] : []);
      // Notes with the same words would look like a mistake.
      expect(new Set(level.clues.map((clue) => clueText(level, clue))).size).toBe(level.clues.length);
      expect(level.clues.length, `Level ${level.id}`).toBeLessThanOrEqual(8);
      if (level.id === 1) continue;
      const spare = level.lies ? [] : level.clues.filter((clue) => deduce({ ...level, clues: level.clues.filter((other) => other !== clue) }));
      expect(spare, `Level ${level.id}`).toEqual([]);
    }
  });

  it.each(AGE_GROUPS)("umur %s: petunjuk level dan bantuan Kiko berbeda-beda dan lengkap", (age) => {
    const levels = levelsForAge("detective", age);
    expect(new Set(levels.map(({ hint }) => hint)).size).toBe(200);
    for (const level of levels) {
      const hints = challengeHints(level);
      expect(new Set(hints).size, `Level ${level.id}`).toBe(3);
      for (const hint of hints) expect(hint).not.toMatch(/undefined|null/);
    }
  });

  it("memahami setiap jenis petunjuk", () => {
    const given = (gifts: string, code = "crb BAW -") => {
      const { animals, gifts: all } = decodeCase(`${code} c=B`);
      return Object.fromEntries(animals.map(({ id }, index) => [id, all["BAWVXYZ".indexOf(gifts[index])]?.id]));
    };
    const holds = (clue: string, gifts: string) => brokenClues(decodeCase(`crb BAW - ${clue}`), given(gifts)).length === 0;
    expect([holds("c=B", "BAW"), holds("c!B", "BAW"), holds("c-AW", "BAW"), holds("c-BA", "BAW")]).toEqual([true, false, true, false]);
    expect([holds("c|BA", "BAW"), holds("B|cr", "ABW"), holds("B|cr", "AWB")]).toEqual([true, true, false]);
    expect([holds("B<A", "BWA"), holds("A<B", "BWA"), holds("B~A", "BWA"), holds("B~r", "BWA"), holds("B^", "BWA"), holds("B^", "WBA")]).toEqual([true, false, false, true, true, false]);
  });

  it("membandingkan ukuran, menghubungkan topi, dan menemukan petunjuk yang keliru", () => {
    expect(answersOf("crb +WXY - c>r,r>b")).toEqual([{ cat: "box-4", rabbit: "box-3", bear: "box-2" }]);
    expect(answersOf("cr BA 12 1=B,c=1")).toEqual([{ cat: "ball", rabbit: "apple", "cat+hat": "hat-red", "rabbit+hat": "hat-blue" }]);
    const lying = decodeCase("crb BAW - c=B,r=B,r=A ?");
    expect(deduce(lying)?.lie).toEqual(lying.clues[1]);
    expect(checkAssignments(lying, { cat: "ball", rabbit: "apple" })).toBe("incomplete");
    expect(checkAssignments(lying, { cat: "ball", rabbit: "ball", bear: "apple" })).toBe("duplicate");
  });

  it("berhenti kalau harus menebak", () => {
    expect(deduce(decodeCase("crb BAW - c!B"))).toBeNull();
    expect(deduce(decodeCase("cr BA - c=B,r=B"))).toBeNull();
  });
});
