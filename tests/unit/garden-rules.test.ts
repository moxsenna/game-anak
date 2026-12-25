import { describe, expect, it } from "vitest";
import { GARDEN_LEVELS } from "@/data/challenges/garden";
import { AGE_GROUPS } from "@/lib/age-group";
import { challengeHints } from "@/lib/coach-hints";
import { gardenTiles, runWater, type GardenLevel } from "@/lib/garden-rules";
import { tuning } from "@/lib/tuning/garden";
import { fewestTaps } from "../../scripts/garden-solver";
import { gardenProblem } from "../../scripts/world-checks";

const garden = (map: string[], taps: string[]): GardenLevel => ({ kind: "garden", id: 1, title: "Uji", hint: "Uji", map, taps });
const water = (map: string[], taps = map.map((row) => row.replace(/[^.]/g, "0")), turned = {}) => runWater(gardenTiles(garden(map, taps)), turned);

describe("Kebun Air", () => {
  it.each(AGE_GROUPS)("semua kebun untuk umur %s mulai kering, bisa selesai, dan cukup besar untuk jari", (age) => {
    for (const level of GARDEN_LEVELS) {
      const version = tuning.forAge(level, age);
      expect(gardenProblem(version), `level ${level.id}`).toBeNull();
      expect(Math.max(version.map.length, version.map[0].length)).toBeLessThanOrEqual(7);
      const hints = challengeHints(version);
      for (const hint of hints) {
        expect(hint, `level ${level.id}`).toMatch(/^\p{Lu}.*[.!?]$/u);
        expect(hint).not.toMatch(/undefined|null|NaN/);
      }
      expect(hints[0]).not.toBe(hints[2]);
    }
  }, 60_000);

  it("biru dan merah muda menjadi ungu hanya kalau ada bunga ungu", () => {
    expect(water(["B─┬─P", "..m.."])).toMatchObject({ mixed: false, isSolved: true, happy: new Set(["2,1"]) });
    expect(water(["B─m"])).toMatchObject({ isSolved: false, half: new Set(["2,0"]) });
  });

  it("pipa satu arah menahan air yang datang dari depan", () => {
    expect(water(["B→b"]).isSolved).toBe(true);
    const blocked = water(["B←b"]);
    expect([blocked.streams.size, blocked.leaks.length, blocked.isSolved]).toEqual([0, 0, false]);
    expect(fewestTaps(garden(["B→b"], [".2."]))).toBe(2);
  });

  it("ujung yang terbuka bocor, juga ke pipa yang tidak menghadap balik", () => {
    expect(water(["B─."]).leaks).toMatchObject([{ key: "1,0", side: 1 }]);
    expect(water(["B─│b"]).leaks).toHaveLength(1);
    expect(water(["B─┬b", "..│.", "..b."]).isSolved).toBe(true);
    const leaking = water(["B─┬b", "..│."]);
    expect(leaking.happy.size).toBe(1);
    expect(leaking.isSolved).toBe(false);
  });

  it("bunga menolak warna lain dan dua warna tidak boleh bertemu", () => {
    expect(water(["B─p"])).toMatchObject({ isSolved: false, upset: new Set(["2,0"]) });
    expect(water(["B─┬─P", "..b.."])).toMatchObject({ mixed: true, isSolved: false });
  });

  it("jembatan membawa dua aliran tanpa mencampurnya", () => {
    const flow = water([".P.", "B╪b", ".p."], [".0.", "0#0", ".0."]);
    expect(flow).toMatchObject({ mixed: false, isSolved: true });
    expect([flow.streams.get("1,1/0")?.color, flow.streams.get("1,1/1")?.color]).toEqual(["pink", "blue"]);
  });

  it("satu ketukan memutar pipa searah jarum jam dan air datang pipa demi pipa", () => {
    const [map, taps] = [["B─┐", "..b"], [".1.", "..."]];
    expect(water(map, [".12", "..."]).streams.size).toBe(0);
    const flow = water(map, taps.map((row, y) => y ? row : ".12"), { "1,0": 1, "2,0": 2 });
    expect(flow.isSolved).toBe(true);
    expect([flow.streams.get("1,0/0")?.order, flow.streams.get("2,0/0")?.order]).toEqual([0, 1]);
  });

  it("pemecah level mengenali kebun yang mustahil", () => {
    expect(fewestTaps(garden(["B─.b"], [".1.."]))).toBeNull();
    expect(fewestTaps(garden(["B│b"], [".#."]))).toBeNull();
  });
});
