import { sql } from "drizzle-orm";
import type { Database } from "@/db";
import { entitlements, paymentOrders } from "@/db/schema";

export const MANUAL_PAYMENT_PREFIX = "manual:";

export const PAYMENT_STATUS_LABELS = {
  pending: "Menunggu",
  paid: "Lunas",
  failed: "Gagal",
  expired: "Kedaluwarsa",
} satisfies Record<(typeof paymentOrders.$inferSelect)["status"], string>;

export function isManualPayment(externalOrderId: string) {
  return externalOrderId.startsWith(MANUAL_PAYMENT_PREFIX);
}

export async function setManualPaymentStatus(
  db: Database,
  userId: string,
  orderId: string,
  status: keyof typeof PAYMENT_STATUS_LABELS,
) {
  const providerRef = MANUAL_PAYMENT_PREFIX + orderId;
  // Lock the order through UPDATE so concurrent changes apply in the same order to its entitlement.
  const result = await db.execute(sql`
    with changed as (
      update ${paymentOrders}
      set status = ${status}::payment_order_status, updated_at = now()
      where id = ${orderId} and user_id = ${userId}
        and external_order_id = ${providerRef} and paycore_order_id is null
      returning user_id, plan_type, status
    ), granted as (
      insert into ${entitlements} (id, user_id, plan_type, status, payment_provider_ref, valid_until)
      select ${crypto.randomUUID()}, user_id, plan_type, 'active', ${providerRef},
        case when plan_type = 'monthly_40k' then (now() at time zone 'UTC') + interval '30 days' end
      from changed where status = 'paid'
      on conflict (payment_provider_ref) do update
        set status = 'active', valid_until = excluded.valid_until, created_at = excluded.created_at
        where ${entitlements}.status <> 'active'
    ), revoked as (
      update ${entitlements} set status = 'expired'
      from changed
      where changed.status <> 'paid'
        and ${entitlements}.user_id = changed.user_id
        and ${entitlements}.payment_provider_ref = ${providerRef}
    )
    select status from changed
  `);
  return result.rows.length > 0;
}
