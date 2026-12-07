import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { paymentOrders } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { isParentCheckoutRequest, parseCheckoutInput } from "@/lib/checkout-input";
import { getMetaPurchaseConfig } from "@/lib/meta-purchase";
import { createPayCoreOrder, PAYCORE_PLAN_CATALOG } from "@/lib/paycore";
import { logServerFailure } from "@/lib/production-log";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user) {
    return Response.json({ error: "Silakan masuk akun orang tua terlebih dahulu." }, { status: 401 });
  }

  const limited = await enforceRateLimit("CHECKOUT_RATE_LIMITER", session.user.id);
  if (limited) return limited;

  const body = parseCheckoutInput(await request.json().catch(() => null));
  if (!body) {
    return Response.json({ error: "Pilihan paket atau informasi pembayaran tidak valid." }, { status: 400 });
  }

  const { planType, phone } = body;
  const plan = PAYCORE_PLAN_CATALOG[planType];
  const externalOrderId = "logika-" + crypto.randomUUID();
  const appUrl = process.env.BETTER_AUTH_URL || request.url;
  const returnUrl = new URL("/payment/return", appUrl);
  returnUrl.searchParams.set("external_order_id", externalOrderId);
  const metaUserAgent = body.marketingConsent && getMetaPurchaseConfig() && isParentCheckoutRequest(request, appUrl)
    ? request.headers.get("user-agent")?.slice(0, 512)
    : undefined;

  const db = getDb();
  await db.insert(paymentOrders).values({
    externalOrderId,
    userId: session.user.id,
    planType,
    amount: plan.amount,
    currency: plan.currency,
    status: "pending",
    metaUserAgent,
  });

  try {
    const order = await createPayCoreOrder({
      externalOrderId,
      idempotencyKey: externalOrderId,
      planType,
      customer: {
        name: session.user.name || "Orang Tua",
        email: session.user.email,
        phone,
      },
      returnUrl: returnUrl.href,
      userId: session.user.id,
    });

    await db.update(paymentOrders).set({
      paycoreOrderId: order.order_id,
      paymentMethod: order.payment_method,
      checkoutUrl: order.checkout_url,
      expiresAt: order.expires_at ? new Date(order.expires_at) : null,
    }).where(eq(paymentOrders.externalOrderId, externalOrderId));

    return Response.json({
      orderId: order.order_id,
      externalOrderId,
      checkoutUrl: order.checkout_url,
      expiresAt: order.expires_at,
    });
  } catch {
    logServerFailure("paycore_checkout_failed");
    await db.update(paymentOrders).set({ status: "failed" }).where(and(
      eq(paymentOrders.externalOrderId, externalOrderId),
      eq(paymentOrders.status, "pending")
    ));
    return Response.json({ error: "Pembayaran QRIS sedang tidak tersedia. Coba lagi sebentar." }, { status: 502 });
  }
}
