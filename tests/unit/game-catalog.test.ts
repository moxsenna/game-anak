import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { getGameCatalog } from "@/lib/game-catalog";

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

it("reports an unavailable catalog if configured settings cannot be read", async () => {
  from.mockRejectedValueOnce(new Error("Database unavailable"));
  await expect(getGameCatalog()).rejects.toThrow("Katalog permainan belum bisa dimuat.");
  from.mockResolvedValueOnce([{ module: "target", published: false }]);
  expect((await getGameCatalog()).find(({ id }) => id === "target")?.published).toBe(false);
});
