import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { setActiveChildProfile, type ChildProfile } from "@/hooks/use-child-profiles";
import { getLocalProgressForProfile, useLocalProgress } from "@/hooks/use-local-progress";
import { isGameLevel } from "@/lib/game-catalog";
import { summarizeProfileProgress } from "@/lib/profile-progress";

vi.mock("react", () => ({
  cache: <T>(load: T) => load,
  useCallback: <T>(callback: T) => callback,
  useEffect: vi.fn(),
  useSyncExternalStore: <T>(_subscribe: unknown, getSnapshot: () => T) => getSnapshot(),
}));

const first: ChildProfile = { id: "first", parentUserId: "parent", nickname: "Ari", avatarId: "kiko", age: 7, createdAt: "" };
const second: ChildProfile = { ...first, id: "second", nickname: "Bima" };
const baseKey = "logika_anak_progress_v1";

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
  vi.stubGlobal("navigator", { onLine: false });
  setActiveChildProfile(null);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("local progress per profile", () => {
  it("isolates two profiles and keeps each profile's best star result", () => {
    setActiveChildProfile(first);
    useLocalProgress().recordLevelComplete("target", 1, 3);

    setActiveChildProfile(second);
    expect(useLocalProgress().progress.completed.target).toEqual([]);
    useLocalProgress().recordLevelComplete("target", 1, 1);
    useLocalProgress().recordLevelComplete("target", 2, 2);
    expect(useLocalProgress().progress.completed.target).toEqual([1, 2]);
    expect(useLocalProgress().progress.starsByModule.target).toEqual({ 1: 1, 2: 2 });

    setActiveChildProfile(first);
    useLocalProgress().recordLevelComplete("target", 1, 1);
    expect(useLocalProgress().progress.completed.target).toEqual([1]);
    expect(useLocalProgress().progress.starsByModule.target).toEqual({ 1: 3 });
    expect(getLocalProgressForProfile(second.id).starsByModule.target).toEqual({ 1: 1, 2: 2 });
    expect(useLocalProgress().progress.completed.target).toEqual([1]);
    expect([...storage.keys()].filter((key) => key.startsWith(baseKey))).toEqual([
      `${baseKey}:first`,
      `${baseKey}:second`,
    ]);
  });

  it("keeps older unscoped progress readable without exposing it to another profile", () => {
    storage.set(baseKey, JSON.stringify({ completed: { balance: [4] }, starsByModule: { balance: { 4: 2 } } }));
    expect(useLocalProgress().totalStars).toBe(2);
    setActiveChildProfile(first);
    expect(useLocalProgress().totalStars).toBe(0);
    expect(getLocalProgressForProfile(second.id).completed.balance).toEqual([]);
    setActiveChildProfile(null);
    expect(useLocalProgress().progress.completed.balance).toEqual([4]);
  });

  it("ignores results of a world that was taken out of the game", () => {
    storage.set(baseKey, JSON.stringify({
      lastCompletedWorld: "rainbow",
      completed: { rainbow: [1, 2, 3], maze: [1] },
      starsByModule: { rainbow: { 1: 3, 2: 3, 3: 3 }, maze: { 1: 2 } },
    }));
    expect(useLocalProgress().totalStars).toBe(2);
    expect(useLocalProgress().progress.completed).not.toHaveProperty("rainbow");
    expect(useLocalProgress().progress.completed.garden).toEqual([]);
    useLocalProgress().recordLevelComplete("garden", 1, 3);
    expect(useLocalProgress().totalStars).toBe(5);
    expect(useLocalProgress().progress).toMatchObject({ lastCompletedWorld: "garden", completed: { garden: [1], maze: [1] } });
    expect(isGameLevel("rainbow", 1)).toBe(false);
    expect(isGameLevel("garden", 1)).toBe(true);
  });

  it("uses the best result across devices when summarizing a child's progress", () => {
    setActiveChildProfile(first);
    useLocalProgress().recordLevelComplete("target", 1, 2);
    useLocalProgress().recordLevelComplete("balance", 1, 1);
    setActiveChildProfile(second);
    useLocalProgress().recordLevelComplete("balance", 2, 3);

    const summary = summarizeProfileProgress(
      [
        { id: "target", title: "Target Angka", levelIds: [1, 2] },
        { id: "balance", title: "Timbangan Ajaib", levelIds: [1, 2] },
      ],
      [
        { module: "target", levelNumber: 1, stars: 3 },
        { module: "target", levelNumber: 2, stars: 3 },
        { module: "target", levelNumber: 99, stars: 3 },
      ],
      getLocalProgressForProfile(first.id),
    );

    expect(summary.totalStars).toBe(7);
    expect(summary.totalCompleted).toBe(3);
    expect(summary.strongest?.id).toBe("target");
    expect(summary.practice?.id).toBe("balance");
  });
});
