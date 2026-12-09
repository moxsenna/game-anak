import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentOrders } from "@/db/schema";
import { fulfillPayCoreOrder } from "@/lib/paycore-fulfillment";
import { getPayCoreConfig, verifyPayCoreEvent } from "@/lib/paycore";
import { matchesPayCoreOrder, parsePayCoreEvent } from "@/lib/paycore-event";
import { logServerFailure } from "@/lib/production-log";
import { isManualPayment } from "@/lib/manual-payment";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const config = getPayCoreConfig();
  const valid = await verifyPayCoreEvent({
    webhookSecret: config.webhookSecret,
    timestampHeader: request.headers.get("X-PayCore-Event-Timestamp"),
    signatureHeader: request.headers.get("X-PayCore-Event-Signature"),
    rawBody,
  });
  if (!valid) return Response.json({ error: "Invalid signature" }, { status: 401 });

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = parsePayCoreEvent(payload);
  if (!event) return Response.json({ error: "Invalid payment event" }, { status: 400 });
  if (event.kind === "ignored") return Response.json({ ok: true, ignored: true });

  const db = getDb();
  const [order] = await db.select().from(paymentOrders)
    .where(eq(paymentOrders.externalOrderId, event.externalOrderId)).limit(1);
  if (!order || isManualPayment(order.externalOrderId) || event.appId !== config.appId || !matchesPayCoreOrder(order, event)) {
    logServerFailure("paycore_payment_order_mismatch");
    return Response.json({ error: "Payment does not match a local order" }, { status: 422 });
  }

  if (!await fulfillPayCoreOrder(db, order, event)) {
    logServerFailure("paycore_payment_event_conflict");
    return Response.json({ error: "Payment event conflict" }, { status: 409 });
  }

  return Response.json({ ok: true });
}
