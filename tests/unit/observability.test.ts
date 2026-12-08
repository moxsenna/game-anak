import { afterEach, expect, it, vi } from "vitest";
import { GET as healthCheck } from "@/app/api/health/route";
import { enforceRateLimit } from "@/lib/rate-limit";

const { execute, context } = vi.hoisted(() => ({ execute: vi.fn(), context: vi.fn() }));

vi.mock("@/db", () => ({ getDb: () => ({ execute }) }));
vi.mock("@opennextjs/cloudflare", () => ({ getCloudflareContext: context }));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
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

it("continues in Next.js development when the rate limit binding fails", async () => {
  vi.stubEnv("NODE_ENV", "development");
  context.mockReturnValue({ env: { AUTH_RATE_LIMITER: { limit: vi.fn().mockRejectedValue(new Error()) } } });

  expect(await enforceRateLimit("AUTH_RATE_LIMITER", "client")).toBeUndefined();
});

it("returns 503 when the rate limit binding is unavailable in production", async () => {
  vi.stubEnv("NODE_ENV", "production");
  const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
  context.mockReturnValue({ env: {} });

  expect((await enforceRateLimit("AUTH_RATE_LIMITER", "client"))?.status).toBe(503);
  expect(log).toHaveBeenCalledWith(expect.stringContaining("rate_limit_unavailable"));
});
