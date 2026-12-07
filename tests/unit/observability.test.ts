import { afterEach, expect, it, vi } from "vitest";
import { GET as healthCheck } from "@/app/api/health/route";
import { enforceRateLimit } from "@/lib/rate-limit";

const { execute, context } = vi.hoisted(() => ({ execute: vi.fn(), context: vi.fn() }));

vi.mock("@/db", () => ({ getDb: () => ({ execute }) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: context }));

afterEach(() => {
  vi.restoreAllMocks();
  execute.mockReset();
  context.mockReset();
});

it("reports database readiness without exposing the failure cause", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  execute.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });
  const healthy = await healthCheck();
  expect(healthy.status).toBe(200);
  expect(healthy.headers.get("Cache-Control")).toBe("no-store");

  execute.mockRejectedValueOnce(new Error("internal failure"));
  const unhealthy = await healthCheck();
  expect(unhealthy.status).toBe(503);
  expect(await unhealthy.json()).toEqual({ status: "unavailable" });
  expect(log).toHaveBeenCalledWith(expect.stringContaining("health_database_unavailable"));
});

it("returns 429 from the configured Worker rate limiter", async () => {
  const limit = vi.fn().mockResolvedValueOnce({ success: true }).mockResolvedValueOnce({ success: false });
  context.mockReturnValue({ env: { CHECKOUT_RATE_LIMITER: { limit } } });

  expect(await enforceRateLimit("CHECKOUT_RATE_LIMITER", "parent-1")).toBeUndefined();
  const response = await enforceRateLimit("CHECKOUT_RATE_LIMITER", "parent-1");

  expect(limit).toHaveBeenCalledWith({ key: "parent-1" });
  expect(response?.status).toBe(429);
  expect(response?.headers.get("Retry-After")).toBe("60");
});
