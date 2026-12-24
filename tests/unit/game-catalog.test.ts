import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getAdminGameCatalog, getGameCatalog } from "@/lib/game-catalog";

const { from } = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("@/db", () => ({ getDb: () => ({ select: () => ({ from }) }) }));
vi.mock("@/lib/production-log", () => ({ logServerFailure: vi.fn() }));

beforeEach(() => {
  vi.stubEnv("DATABASE_URL", "local-test-database");
  from.mockReset();
});

afterEach(() => vi.unstubAllEnvs());

it("reads changed publication settings on the next request", async () => {
  from.mockResolvedValueOnce([{ module: "target", published: true }]);
  from.mockResolvedValueOnce([{ module: "target", published: false }]);
  expect((await getGameCatalog()).find(({ id }) => id === "target")?.published).toBe(true);
  expect((await getGameCatalog()).find(({ id }) => id === "target")?.published).toBe(false);
  expect(from).toHaveBeenCalledTimes(2);
});

it("keeps the worlds playable with the last known settings while the database is down", async () => {
  from.mockResolvedValueOnce([{ module: "target", published: false }]);
  await getGameCatalog();
  from.mockRejectedValueOnce(new Error("Database unavailable"));
  const games = await getGameCatalog();
  expect(games).toHaveLength(12);
  expect(games.find(({ id }) => id === "target")?.published).toBe(false);
  expect(games.find(({ id }) => id === "pattern")?.published).toBe(true);
});

it("never fills admin forms with fallback settings", async () => {
  from.mockRejectedValueOnce(new Error("Database unavailable"));
  await expect(getAdminGameCatalog()).rejects.toThrow("Katalog permainan belum bisa dimuat.");
});
