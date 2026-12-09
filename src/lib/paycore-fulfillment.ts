import { and, eq, isNull, sql } from "drizzle-orm";
import { after } from "next/server";
import type { Database } from "@/db";
import { entitlements, paymentOrders, processedPaymentEvents, user } from "@/db/schema";
import { getMetaPurchaseConfig, sendMetaPurchase } from "@/lib/meta-purchase";

type PaymentOrder = typeof paymentOrders.$inferSelect;

export async function fulfillPayCoreOrder(
  db: Database,
  order: PaymentOrder,
  confirmation: { orderId: string; paidAt: Date; eventId?: string },
) {
  const { orderId, paidAt, eventId } = confirmation;
  const validUntil = order.planType === "monthly_40k"
    ? new Date(paidAt.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
    : null;
  const providerRef = "paycore:" + orderId;

  const registered = eventId === undefined ? sql.empty() : sql`
    registered as (
      insert into ${processedPaymentEvents} (event_id, event_type, order_id)
      values (${eventId}, 'payment.succeeded', ${orderId})
      on conflict do nothing
      returning event_id
    ),
  `;
  const eligible = eventId === undefined ? sql`status = 'pending'` : sql`
    exists (select 1 from registered)
    or exists (
      select 1 from ${processedPaymentEvents} where order_id = ${orderId}
    )
  `;

  // The payment state, entitlement and any webhook event are committed together.
  const fulfillment = await db.execute(sql`
    with ${registered} paid_order as (
      update ${paymentOrders}
      set status = 'paid', paycore_order_id = ${orderId}, updated_at = now()
      where id = ${order.id}
        and (paycore_order_id is null or paycore_order_id = ${orderId})
        and (${eligible})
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
  if (!paidOrder) return false;

  const metaConfig = getMetaPurchaseConfig();
  const userAgent = paidOrder.meta_user_agent;
  if (metaConfig && typeof userAgent === "string" && !paidOrder.meta_purchase_sent_at) {
    after(async () => {
      const [parent] = await db.select({ email: user.email }).from(user)
        .where(eq(user.id, order.userId)).limit(1);
      if (!parent || !await sendMetaPurchase(metaConfig, {
        externalOrderId: order.externalOrderId,
        paidAt,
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
  return true;
}
