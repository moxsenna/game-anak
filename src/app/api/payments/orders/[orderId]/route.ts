import { and, eq, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { paymentOrders } from "@/db/schema";
import { getAuth } from "@/lib/auth";

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE_HEADERS });
  }

  const { orderId } = await context.params;
  const db = getDb();

  const [order] = await db
    .select({
      externalOrderId: paymentOrders.externalOrderId,
      paycoreOrderId: paymentOrders.paycoreOrderId,
      planType: paymentOrders.planType,
      amount: paymentOrders.amount,
      status: paymentOrders.status,
      checkoutUrl: paymentOrders.checkoutUrl,
      expiresAt: paymentOrders.expiresAt,
    })
    .from(paymentOrders)
    .where(
      and(
        eq(paymentOrders.userId, session.user.id),
        or(
          eq(paymentOrders.externalOrderId, orderId),
          eq(paymentOrders.paycoreOrderId, orderId)
        )
      )
    )
    .limit(1);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404, headers: NO_STORE_HEADERS });
  }

  return NextResponse.json(order, { headers: NO_STORE_HEADERS });
}
