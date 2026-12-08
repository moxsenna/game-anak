import { and, eq, isNull, sql } from "drizzle-orm";
import { after } from "next/server";
import { getDb } from "@/db";
import { entitlements, paymentOrders, processedPaymentEvents, user } from "@/db/schema";
import { getMetaPurchaseConfig, sendMetaPurchase } from "@/lib/meta-purchase";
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

  const validUntil = order.planType === "monthly_40k"
    ? new Date(event.paidAt.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
    : null;
  const providerRef = "paycore:" + event.orderId;

  // A single statement keeps the event marker, payment state, and entitlement atomic on Neon HTTP.
  const fulfillment = await db.execute(sql`
    with registered as (
      insert into ${processedPaymentEvents} (event_id, event_type, order_id)
      values (${event.eventId}, 'payment.succeeded', ${event.orderId})
      on conflict do nothing
      returning event_id
    ), paid_order as (
      update ${paymentOrders}
      set status = 'paid', paycore_order_id = ${event.orderId}, updated_at = now()
      where id = ${order.id}
        and (paycore_order_id is null or paycore_order_id = ${event.orderId})
        and (
          exists (select 1 from registered)
          or exists (
            select 1 from ${processedPaymentEvents}
            where order_id = ${event.orderId}
          )
        )
      returning user_id, plan_type, meta_user_agent, meta_purchase_sent_at
    ), granted as (
      insert into ${entitlements} (id, user_id, plan_type, status, payment_provider_ref, valid_until)
      select ${crypto.randomUUID()}, user_id, plan_type, 'active', ${providerRef}, ${validUntil}::timestamp
      from paid_order
      on conflict (payment_provider_ref) do nothing
    )
    select meta_user_agent, meta_purchase_sent_at from paid_order
  `);
  const [paidOrder] = fulfillment.rows;
  if (!paidOrder) {
    logServerFailure("paycore_payment_event_conflict");
    return Response.json({ error: "Payment event conflict" }, { status: 409 });
  }

  const metaConfig = getMetaPurchaseConfig();
  const userAgent = paidOrder.meta_user_agent;
  if (metaConfig && typeof userAgent === "string" && !paidOrder.meta_purchase_sent_at) {
    after(async () => {
      const [parent] = await db.select({ email: user.email }).from(user)
        .where(eq(user.id, order.userId)).limit(1);
      if (!parent || !await sendMetaPurchase(metaConfig, {
        externalOrderId: order.externalOrderId,
        paidAt: event.paidAt,
        amount: order.amount,
        currency: order.currency,
        email: parent.email,
        userAgent,
      })) return;

      await db.update(paymentOrders)
        .set({ metaPurchaseSentAt: new Date(), metaUserAgent: null })
        .where(and(eq(paymentOrders.id, order.id), isNull(paymentOrders.metaPurchaseSentAt)));
    });
  }
  return Response.json({ ok: true });
}
