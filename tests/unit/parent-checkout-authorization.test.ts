import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { POST as authorize } from "@/app/api/checkout/authorization/route";
import { POST as checkout } from "@/app/api/checkout/route";
import { POST as lifetimeOffer } from "@/app/api/offer/lifetime/route";
import { LIFETIME_OFFER_MS } from "@/lib/lifetime-offer";
import { issueCheckoutProof, verifyCheckoutProof } from "@/lib/parent-checkout-authorization";

const mocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  verifyPassword: vi.fn(),
  select: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  verifyPin: vi.fn(),
  savePin: vi.fn(),
  createOrder: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({
  getAuth: () => ({ api: { getSession: mocks.getSession, verifyPassword: mocks.verifyPassword } }),
}));
vi.mock("@/db", () => ({ getDb: () => ({ select: mocks.select, insert: mocks.insert, update: mocks.update }) }));
vi.mock("@/lib/rate-limit", () => ({ enforceRateLimit: async () => undefined }));
vi.mock("@/lib/parent-checkout-authorization", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/parent-checkout-authorization")>(),
  verifyParentPurchasePin: mocks.verifyPin,
  saveParentPurchasePin: mocks.savePin,
}));
vi.mock("@/lib/paycore", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/paycore")>(),
  createPayCoreOrder: mocks.createOrder,
}));

function request(body: object, cookie?: string) {
  return new Request("https://logiko.example/api/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
    body: JSON.stringify(body),
  });
}

function mockExistingEntitlement(rows: Array<{ id: string }>) {
  mocks.select.mockReturnValue({
    from: () => ({
      where: () => ({
        limit: async () => rows,
      }),
    }),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("BETTER_AUTH_SECRET", "synthetic-test-only-checkout-secret");
  mocks.getSession.mockResolvedValue({
    session: { id: "session-1" },
    user: { id: "parent-1", email: "parent@example.org", name: "Parent" },
  });
  mockExistingEntitlement([]);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("requires a purchase proof or PIN even when the parent session is already open", async () => {
  const otherSessionProof = await issueCheckoutProof("other-session");
  for (const body of [
    { planType: "lifetime_49k" },
    { planType: "lifetime_49k", parentProof: otherSessionProof },
  ]) {
    const response = await checkout(request(body));
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ code: "PARENT_CONFIRMATION_REQUIRED" });
  }
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.createOrder).not.toHaveBeenCalled();
});

it("rejects incorrect and locked PINs before creating an order", async () => {
  mocks.verifyPin.mockResolvedValueOnce("incorrect").mockResolvedValueOnce("locked");
  const body = { planType: "monthly_40k", parentPin: "509621" };
  expect((await checkout(request(body))).status).toBe(403);
  expect((await checkout(request(body))).status).toBe(429);
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.createOrder).not.toHaveBeenCalled();
});

it("keeps the original browser offer deadline and blocks expired Lifetime orders", async () => {
  const first = await lifetimeOffer(request({}));
  const { expiresAt, serverNow } = await first.json();
  const cookie = first.headers.get("set-cookie")!.split(";")[0];
  expect(expiresAt - serverNow).toBe(LIFETIME_OFFER_MS);
  expect(first.headers.get("set-cookie")).toContain("HttpOnly");

  const reopened = await lifetimeOffer(request({ expiresAt: expiresAt + LIFETIME_OFFER_MS }, cookie));
  expect(await reopened.json()).toMatchObject({ expiresAt });
  expect(reopened.headers.has("set-cookie")).toBe(false);

  vi.useFakeTimers();
  vi.setSystemTime(expiresAt);
  const recovered = await lifetimeOffer(request({ expiresAt }));
  expect(await recovered.json()).toMatchObject({ expiresAt });
  const response = await checkout(request({ planType: "lifetime_49k", parentPin: "509621" }, cookie));
  expect(response.status).toBe(409);
  expect(await response.json()).toMatchObject({ code: "LIFETIME_OFFER_UNAVAILABLE" });
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.createOrder).not.toHaveBeenCalled();
});

it("rejects duplicate checkout when the account already has active lifetime access", async () => {
  mocks.verifyPin.mockResolvedValue("verified");
  mockExistingEntitlement([{ id: "ent-1" }]);

  const response = await checkout(request({ planType: "lifetime_49k", parentPin: "509621" }));
  expect(response.status).toBe(409);
  expect(mocks.insert).not.toHaveBeenCalled();
  expect(mocks.createOrder).not.toHaveBeenCalled();
});

it("creates a QRIS order only after valid PIN approval", async () => {
  mocks.verifyPin.mockResolvedValue("verified");
  mocks.insert.mockReturnValue({ values: async () => undefined });
  mocks.update.mockReturnValue({ set: () => ({ where: async () => undefined }) });
  mocks.createOrder.mockResolvedValue({ order_id: "pay-1", checkout_url: "https://example.org/pay" });

  const response = await checkout(request({ planType: "monthly_40k", parentPin: "509621" }));
  expect(response.status).toBe(200);
  expect(mocks.verifyPin).toHaveBeenCalledWith(expect.anything(), "parent-1", "509621");
  expect(mocks.createOrder).toHaveBeenCalledTimes(1);
  expect(await response.json()).toMatchObject({ orderId: "pay-1" });
});

it("requires the account password to create or replace a parent PIN", async () => {
  mocks.verifyPassword.mockResolvedValueOnce(new Response(null, { status: 400 })).mockResolvedValueOnce(new Response(null));
  const body = { password: "test-password", newPin: "509621" };
  expect((await authorize(request(body))).status).toBe(403);
  expect(mocks.savePin).not.toHaveBeenCalled();

  const response = await authorize(request(body));
  expect(response.status).toBe(200);
  expect(mocks.savePin).toHaveBeenCalledWith("parent-1", "509621");
  const { proof } = await response.json();
  expect(await verifyCheckoutProof(proof, "session-1")).toBe(true);
});

it("rejects edited proof, proof from another session, and expired proof", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));
  const proof = await issueCheckoutProof("session-1");
  expect(await verifyCheckoutProof(proof, "session-1")).toBe(true);
  expect(await verifyCheckoutProof(proof, "session-2")).toBe(false);
  const tamperedProof = proof.slice(0, -1) + (proof.endsWith("0") ? "1" : "0");
  expect(await verifyCheckoutProof(tamperedProof, "session-1")).toBe(false);
  vi.advanceTimersByTime(5 * 60_000);
  expect(await verifyCheckoutProof(proof, "session-1")).toBe(false);
});
