import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getWalkthrough } from "@/data/kiko-walkthroughs";
import { levelsForAge } from "@/data/levels-for-age";
import { getAgeGroup, setAgeGroup } from "@/hooks/use-age-group";
import { setActiveChildProfile, type ChildProfile } from "@/hooks/use-child-profiles";
import { AGE_GROUPS, ageGroupFromAge, findNextLevelIndex } from "@/lib/age-group";
import { AGE_SUPPORT, starsFor } from "@/lib/age-support";
import { GAME_MODULE_IDS } from "@/lib/game-types";

const profile = (id: string, age: number): ChildProfile =>
  ({ id, parentUserId: "parent", nickname: "Ari", avatarId: "kiko", age, createdAt: "" });

let storage: Map<string, string>;

beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("window", Object.assign(new EventTarget(), {
    localStorage: {
      setItem: (key: string, value: string) => storage.set(key, value),
      getItem: (key: string) => storage.get(key) ?? null,
      removeItem: (key: string) => storage.delete(key),
    },
  }));
  setActiveChildProfile(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("which age is used", () => {
  it.each([[4, "5-6"], [6, "5-6"], [7, "7-8"], [8, "7-8"], [9, "9+"], [12, "9+"]])("puts age %i in group %s", (age, group) => {
    expect(ageGroupFromAge(age)).toBe(group);
    setActiveChildProfile(profile("child", age));
    expect(getAgeGroup()).toBe(group);
  });

  it("asks a player who has not chosen yet and remembers the answer", () => {
    expect(getAgeGroup()).toBeNull();
    setAgeGroup("9+");
    expect(getAgeGroup()).toBe("9+");
  });

  it("puts the child's choice above the profile age, separately for each profile", () => {
    const [first, second] = [profile("first", 5), profile("second", 7)];
    setActiveChildProfile(first);
    setAgeGroup("9+");
    expect(getAgeGroup()).toBe("9+");
    setActiveChildProfile(second);
    expect(getAgeGroup()).toBe("7-8");
    setActiveChildProfile(first);
    expect(getAgeGroup()).toBe("9+");
    setActiveChildProfile(null);
    expect(getAgeGroup()).toBeNull();
  });

  it("does not trust the placeholder age of the default profile", () => {
    setActiveChildProfile(profile("default-parent", 7));
    expect(getAgeGroup()).toBeNull();
  });

  it("keeps the choice when a parent signs in to the default profile and signs out again", () => {
    setAgeGroup("5-6");
    setActiveChildProfile(profile("default-parent", 7));
    expect(getAgeGroup()).toBe("5-6");
    setAgeGroup("9+");
    setActiveChildProfile(null);
    expect(getAgeGroup()).toBe("9+");
  });

  it("ignores a damaged value", () => {
    storage.set("logika_age_group_v1", "42");
    expect(getAgeGroup()).toBeNull();
  });
});

describe("next level", () => {
  const ids = Array.from({ length: 60 }, (_, index) => index + 1);

  it("begins at Level 1, continues after the last finished level, and returns to skipped ones", () => {
    expect(ids[findNextLevelIndex(ids, [])]).toBe(1);
    expect(ids[findNextLevelIndex(ids, ids.slice(0, 9))]).toBe(10);
    expect(ids[findNextLevelIndex(ids, ids.slice(25))]).toBe(1);
    expect(findNextLevelIndex(ids, ids)).toBe(-1);
  });
});

describe("support per age", () => {
  it("helps the youngest first and the oldest last", () => {
    expect(AGE_GROUPS.map((age) => AGE_SUPPORT[age].helpAfter)).toEqual([1, 2, 3]);
    expect(AGE_GROUPS.map((age) => AGE_SUPPORT[age].readAloud)).toEqual([true, true, false]);
  });

  it("forgives ages 5–6 one mistake before a star is lost", () => {
    expect([0, 1, 2, 3, 4].map((mistakes) => starsFor(mistakes, "5-6"))).toEqual([3, 3, 2, 2, 1]);
    for (const age of ["7-8", "9+"] as const) expect([0, 1, 2].map((mistakes) => starsFor(mistakes, age))).toEqual([3, 2, 1]);
  });

  it("has a guide in every world for every age that ends with something to do", () => {
    for (const world of GAME_MODULE_IDS) {
      for (const age of AGE_GROUPS) expect(getWalkthrough(world, age).some(({ kind }) => kind === "action"), `${world} ${age}`).toBe(true);
    }
  });
});

it.each(GAME_MODULE_IDS)("%s gives each age its own puzzles under the same numbers", (world) => {
  const [young, middle, old] = AGE_GROUPS.map((age) => levelsForAge(world, age));
  for (const [index, level] of middle.entries()) {
    for (const other of [young[index], old[index]]) expect([other.id, other.title, other.free]).toEqual([level.id, level.title, level.free]);
  }
  const changed = (levels: readonly unknown[]) => levels.filter((level, index) => JSON.stringify(level) !== JSON.stringify(middle[index])).length;
  expect(changed(young)).toBeGreaterThan(100);
  expect(changed(old)).toBeGreaterThan(100);
});
