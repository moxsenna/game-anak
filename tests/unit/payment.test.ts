import { createHash, createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isParentCheckoutRequest, parseCheckoutInput } from "@/lib/checkout-input";
import { sendMetaPurchase } from "@/lib/meta-purchase";
import { getPayCoreOrder, PAYCORE_PLAN_CATALOG, verifyPayCoreEvent } from "@/lib/paycore";
import { matchesPayCoreOrder, parsePayCoreEvent } from "@/lib/paycore-event";
import { GET as getPaymentStatus } from "@/app/api/payments/orders/[orderId]/route";
import { getDb, type Database } from "@/db";
import type { paymentOrders } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { paidPayCoreOrder, reconcilePendingPayCoreOrder } from "@/lib/paycore-reconciliation";

vi.mock("@/db", () => ({ getDb: vi.fn() }));
vi.mock("@/lib/auth", () => ({ getAuth: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const eventBody = {
  event_type: "payment.succeeded",
  event_id: "evt_1",
  occurred_at: "2026-12-07T03:55:00Z",
  data: { order_id: "pay_1", external_order_id: "logika-1", app_id: "logika-anak", amount: 49000, currency: "IDR" },
};

describe("checkout and PayCore", () => {
  it("uses the server-side plan price and validates the request shape", () => {
    const input = parseCheckoutInput({ planType: "lifetime_49k", amount: 1, marketingConsent: false });
    expect(input).toEqual({ planType: "lifetime_49k", phone: undefined, marketingConsent: false });
    expect(PAYCORE_PLAN_CATALOG[input!.planType]).toMatchObject({ amount: 49000, currency: "IDR" });
    expect(PAYCORE_PLAN_CATALOG.monthly_40k.amount).toBe(40000);
    expect(parseCheckoutInput(null)).toBeNull();
    expect(parseCheckoutInput({ planType: "lifetime_49k", phone: 123 })).toBeNull();
    expect(parseCheckoutInput({ planType: "lifetime_49k", marketingConsent: "true" })).toBeNull();
    expect(parseCheckoutInput({ planType: "free" })).toBeNull();
  });

  it("accepts consent only from checkout on the same origin", () => {
    const origin = "https://logiko.example";
    for (const [referer, expected] of [
      [origin + "/checkout", true],
      [origin + "/play/target", false],
      ["https://other.example/checkout", false],
    ] as const) {
      const request = new Request(origin + "/api/checkout", { headers: { referer } });
      expect(isParentCheckoutRequest(request, origin)).toBe(expected);
    }
  });

  it("accepts a fresh authentic webhook and rejects tampering or stale delivery", async () => {
    const rawBody = JSON.stringify(eventBody);
    const webhookSecret = "synthetic-test-secret";
    async function verify(timestampHeader: string, body: string) {
      const signature = createHmac("sha256", webhookSecret).update(timestampHeader + "." + rawBody).digest("hex");
      return verifyPayCoreEvent({ webhookSecret, timestampHeader, signatureHeader: "sha256=" + signature, rawBody: body });
    }
    const fresh = new Date().toISOString();
    expect(await verify(fresh, rawBody)).toBe(true);
    expect(await verify(fresh, rawBody + " ")).toBe(false);
    expect(await verify(new Date(Date.now() - 360_000).toISOString(), rawBody)).toBe(false);
  });

  it("requires a matching order, currency, and amount", () => {
    const event = parsePayCoreEvent(eventBody);
    if (event?.kind !== "succeeded") throw new Error("Expected payment.succeeded");
    const order = { paycoreOrderId: "pay_1", amount: 49000, currency: "IDR" };
    expect(matchesPayCoreOrder(order, event)).toBe(true);
    expect(matchesPayCoreOrder({ ...order, amount: 40000 }, event)).toBe(false);
    expect(matchesPayCoreOrder({ ...order, currency: "USD" }, event)).toBe(false);
    expect(matchesPayCoreOrder({ ...order, paycoreOrderId: "pay_2" }, event)).toBe(false);
    expect(parsePayCoreEvent({ ...eventBody, data: { ...eventBody.data, amount: "49000" } })).toBeNull();
    expect(parsePayCoreEvent({ ...eventBody, occurred_at: "invalid" })).toBeNull();
  });
});

it("sends an idempotent Purchase for the parent with a hashed email", async () => {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ events_received: 1 }));
  vi.stubGlobal("fetch", fetchMock);
  const paidAt = new Date(eventBody.occurred_at);
  const result = await sendMetaPurchase({
    pixelId: "1234", token: "synthetic", version: "v25.0", checkoutUrl: "https://logiko.example/checkout",
  }, {
    externalOrderId: "logika-1", amount: 49000, currency: "IDR", paidAt,
    email: " Parent@Example.org ", userAgent: "Test browser",
  });
  expect(result).toBe(true);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("https://graph.facebook.com/v25.0/1234/events");
  const payload = JSON.parse(String(init?.body));
  expect(payload.data[0]).toMatchObject({
    event_name: "Purchase", event_id: "logika-1", event_time: paidAt.getTime() / 1000,
    custom_data: { value: 49000, currency: "IDR" },
    user_data: { em: [expect.stringMatching(/^[\da-f]{64}$/)], client_user_agent: "Test browser" },
  });
  expect(init?.body).not.toContain("parent@example.org");
});

const reconcilableOrder: typeof paymentOrders.$inferSelect = {
  id: "local-1",
  externalOrderId: "logika-1",
  paycoreOrderId: "pay_1",
  userId: "parent-1",
  planType: "monthly_40k",
  amount: 40000,
  currency: "IDR",
  paymentMethod: "NQ",
  status: "pending",
  checkoutUrl: null,
  metaUserAgent: null,
  metaPurchaseSentAt: null,
  expiresAt: null,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

const confirmedOrder = {
  order_id: "pay_1",
  external_order_id: "logika-1",
  payment_status: "paid",
  amount: 40000,
  currency: "IDR",
  paid_at: "2026-12-07T03:55:00.000Z",
};

function reconciliationDb(claimed = true, latestStatus = "pending") {
  const returning = vi.fn().mockResolvedValue(claimed ? [{ id: "local-1" }] : []);
  const set = vi.fn(() => ({ where: () => ({ returning }) }));
  const update = vi.fn(() => ({ set }));
  const select = vi.fn(() => ({
    from: () => ({ where: () => ({ limit: async () => [{ status: latestStatus }] }) }),
  }));
  const execute = vi.fn().mockResolvedValue({ rows: [{ meta_user_agent: null }] });
  return { db: { update, select, execute } as unknown as Database, update, execute, returning, set };
}

function mockPayCoreStatus(response: Response) {
  vi.stubEnv("PAYCORE_BASE_URL", "https://paycore.example");
  vi.stubEnv("PAYCORE_KEY_ID", "test-key");
  vi.stubEnv("PAYCORE_APP_SECRET", "test-secret");
  const fetchStatus = vi.fn<typeof fetch>().mockResolvedValue(response);
  vi.stubGlobal("fetch", fetchStatus);
  return fetchStatus;
}

describe("PayCore status reconciliation", () => {
  it("signs the encoded GET pathname against an empty request body and bypasses the cache", async () => {
    const fetchStatus = mockPayCoreStatus(Response.json(confirmedOrder));
    await expect(getPayCoreOrder("pay/1")).resolves.toEqual(confirmedOrder);

    const [url, init] = fetchStatus.mock.calls[0];
    expect(url).toBe("https://paycore.example/v1/orders/pay%2F1");
    const headers = new Headers(init?.headers);
    const emptyHash = createHash("sha256").update("").digest("hex");
    const signature = createHmac("sha256", "test-secret")
      .update(headers.get("X-PayCore-Timestamp") + ".GET./v1/orders/pay%2F1." + emptyHash)
      .digest("hex");
    expect(headers.get("X-PayCore-Signature")).toBe("sha256=" + signature);
    expect(init).toMatchObject({ method: "GET", cache: "no-store" });
    expect(init?.body).toBeUndefined();
  });

  it("requires exact payment details and the provider's settlement date", () => {
    expect(paidPayCoreOrder(reconcilableOrder, confirmedOrder)).toEqual({
      orderId: "pay_1",
      paidAt: new Date(confirmedOrder.paid_at),
    });
    for (const changed of [
      { order_id: "pay_2" },
      { external_order_id: "logika-2" },
      { payment_status: "pending" },
      { amount: 1 },
      { currency: "USD" },
      { paid_at: null },
      { paid_at: "invalid" },
    ]) {
      expect(paidPayCoreOrder(reconcilableOrder, { ...confirmedOrder, ...changed })).toBeNull();
    }
  });

  it("fulfills an eligible confirmed QRIS payment through the shared database operation", async () => {
    const fetchStatus = mockPayCoreStatus(Response.json(confirmedOrder));
    const { db, update, execute } = reconciliationDb();

    await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("paid");
    expect(update).toHaveBeenCalledOnce();
    expect(fetchStatus).toHaveBeenCalledOnce();
    expect(execute).toHaveBeenCalledOnce();
  });

  it("keeps local status for recent, manual, terminal, or unlinked orders", async () => {
    const { db, update } = reconciliationDb();
    for (const order of [
      { ...reconcilableOrder, updatedAt: new Date() },
      { ...reconcilableOrder, externalOrderId: "manual:order-1" },
      { ...reconcilableOrder, status: "paid" as const },
      { ...reconcilableOrder, paycoreOrderId: null },
    ]) {
      await expect(reconcilePendingPayCoreOrder(db, order)).resolves.toBe(order.status);
    }
    expect(update).not.toHaveBeenCalled();
  });

  it("observes a concurrent webhook without calling PayCore after a lost claim", async () => {
    const fetchStatus = mockPayCoreStatus(Response.json(confirmedOrder));
    const { db, execute } = reconciliationDb(false, "paid");
    await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("paid");
    expect(fetchStatus).not.toHaveBeenCalled();
    expect(execute).not.toHaveBeenCalled();
  });

  it("records a matching PayCore expiry without granting access", async () => {
    mockPayCoreStatus(Response.json({ ...confirmedOrder, payment_status: "expired", paid_at: null }));
    const { db, set, execute } = reconciliationDb();

    await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("expired");
    expect(set).toHaveBeenLastCalledWith({ status: "expired", updatedAt: expect.any(Date) });
    expect(execute).not.toHaveBeenCalled();
  });

  it("keeps a mismatched expiry from changing the local order", async () => {
    mockPayCoreStatus(Response.json({ ...confirmedOrder, payment_status: "expired", order_id: "other" }));
    const { db, update, execute } = reconciliationDb();

    await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("pending");
    expect(update).toHaveBeenCalledOnce();
    expect(execute).not.toHaveBeenCalled();
  });

  it("returns paid when a successful webhook wins against expiry", async () => {
    mockPayCoreStatus(Response.json({ ...confirmedOrder, payment_status: "expired" }));
    const { db, returning } = reconciliationDb(true, "paid");
    returning.mockResolvedValueOnce([{ id: "local-1" }]).mockResolvedValueOnce([]);

    await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("paid");
  });

  it("keeps the order pending without granting access when PayCore is unavailable", async () => {
    mockPayCoreStatus(Response.json({}, { status: 503 }));
    const { db, execute } = reconciliationDb();
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(reconcilePendingPayCoreOrder(db, reconcilableOrder)).resolves.toBe("pending");
      expect(execute).not.toHaveBeenCalled();
      expect(log).toHaveBeenCalledWith(expect.stringContaining("paycore_reconciliation_failed"));
    } finally {
      log.mockRestore();
    }
  });
});

describe("parent payment status route", () => {
  const request = new Request("https://logiko.example/api/payments/orders/logika-1");
  const context = { params: Promise.resolve({ orderId: "logika-1" }) };

  function mockRoute(order: typeof reconcilableOrder | null, session: unknown) {
    const getSession = vi.fn().mockResolvedValue(session);
    vi.mocked(getAuth).mockReturnValue({ api: { getSession } } as unknown as ReturnType<typeof getAuth>);
    const select = vi.fn(() => ({
      from: () => ({ where: () => ({ limit: async () => order ? [order] : [] }) }),
    }));
    vi.mocked(getDb).mockReturnValue({ select } as unknown as Database);
  }

  it("rejects unauthenticated and missing orders without checking PayCore", async () => {
    const fetchStatus = mockPayCoreStatus(Response.json(confirmedOrder));
    mockRoute(null, null);
    expect((await getPaymentStatus(request, context)).status).toBe(401);
    expect(getDb).not.toHaveBeenCalled();

    mockRoute(null, { user: { id: "another-parent" } });
    expect((await getPaymentStatus(request, context)).status).toBe(404);
    expect(fetchStatus).not.toHaveBeenCalled();
  });

  it("preserves the public response shape without exposing customer or fulfillment data", async () => {
    mockRoute({ ...reconcilableOrder, status: "paid", metaUserAgent: "private data" }, {
      user: { id: "parent-1" },
    });
    const response = await getPaymentStatus(request, context);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({
      externalOrderId: "logika-1",
      paycoreOrderId: "pay_1",
      planType: "monthly_40k",
      amount: 40000,
      status: "paid",
      checkoutUrl: null,
      expiresAt: null,
    });
  });
});
