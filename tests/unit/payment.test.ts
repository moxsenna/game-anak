import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isParentCheckoutRequest, parseCheckoutInput } from "@/lib/checkout-input";
import { sendMetaPurchase } from "@/lib/meta-purchase";
import { PAYCORE_PLAN_CATALOG, verifyPayCoreEvent } from "@/lib/paycore";
import { matchesPayCoreOrder, parsePayCoreEvent } from "@/lib/paycore-event";

afterEach(() => vi.unstubAllGlobals());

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
