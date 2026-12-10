import { and, eq, lte } from "drizzle-orm";
import type { Database } from "@/db";
import { paymentOrders } from "@/db/schema";
import { isManualPayment } from "@/lib/manual-payment";
import { getPayCoreOrder } from "@/lib/paycore";
import { fulfillPayCoreOrder } from "@/lib/paycore-fulfillment";
import { logServerFailure } from "@/lib/production-log";

const RECHECK_INTERVAL_MS = 15_000;
type PaymentOrder = typeof paymentOrders.$inferSelect;

function matchingPayCoreOrder(order: PaymentOrder, response: unknown) {
  if (!response || typeof response !== "object") return null;
  const remote = response as Record<string, unknown>;
  if (!order.paycoreOrderId ||
      remote.order_id !== order.paycoreOrderId ||
      remote.external_order_id !== order.externalOrderId ||
      remote.amount !== order.amount ||
      remote.currency !== order.currency) return null;
  return { orderId: order.paycoreOrderId, data: remote };
}

export function paidPayCoreOrder(order: PaymentOrder, response: unknown) {
  const match = matchingPayCoreOrder(order, response);
  if (match?.data.payment_status !== "paid" || typeof match.data.paid_at !== "string") return null;
  const paidAt = new Date(match.data.paid_at);
  return Number.isFinite(paidAt.getTime()) ? { orderId: match.orderId, paidAt } : null;
}

export async function reconcilePendingPayCoreOrder(db: Database, order: PaymentOrder) {
  const now = new Date();
  const cutoff = new Date(now.getTime() - RECHECK_INTERVAL_MS);
  if (order.status !== "pending" ||
      !order.paycoreOrderId ||
      isManualPayment(order.externalOrderId) ||
      order.updatedAt > cutoff) return order.status;

  try {
    // Claim the polling window across parallel requests and Worker instances.
    const [claimed] = await db.update(paymentOrders)
      .set({ updatedAt: now })
      .where(and(
        eq(paymentOrders.id, order.id),
        eq(paymentOrders.status, "pending"),
        eq(paymentOrders.paycoreOrderId, order.paycoreOrderId),
        lte(paymentOrders.updatedAt, cutoff),
      ))
      .returning({ id: paymentOrders.id });

    if (claimed) {
      const remote = await getPayCoreOrder(order.paycoreOrderId);
      const confirmation = paidPayCoreOrder(order, remote);
      if (confirmation && await fulfillPayCoreOrder(db, order, confirmation)) return "paid";
      if (matchingPayCoreOrder(order, remote)?.data.payment_status === "expired") {
        // A concurrent successful webhook must win over an expiry check.
        const [expired] = await db.update(paymentOrders)
          .set({ status: "expired", updatedAt: now })
          .where(and(
            eq(paymentOrders.id, order.id),
            eq(paymentOrders.status, "pending"),
            eq(paymentOrders.paycoreOrderId, order.paycoreOrderId),
          ))
          .returning({ id: paymentOrders.id });
        if (expired) return "expired";
      }
      if (remote && typeof remote === "object" && "payment_status" in remote && remote.payment_status === "paid" && !confirmation) {
        logServerFailure("paycore_reconciliation_order_mismatch");
      }
    }

    // A webhook or another request may have completed the order while we checked.
    const [latest] = await db.select({ status: paymentOrders.status }).from(paymentOrders)
      .where(eq(paymentOrders.id, order.id)).limit(1);
    return latest?.status ?? order.status;
  } catch {
    logServerFailure("paycore_reconciliation_failed");
    return order.status;
  }
}
