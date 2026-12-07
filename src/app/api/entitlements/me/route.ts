import { and, desc, eq, gt, isNull, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { entitlements } from "@/db/schema";
import { getAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({
      authenticated: false,
      hasActiveEntitlement: false,
      planType: null,
      validUntil: null,
    });
  }

  const db = getDb();
  const now = new Date();

  const [active] = await db
    .select({
      planType: entitlements.planType,
      validUntil: entitlements.validUntil,
    })
    .from(entitlements)
    .where(
      and(
        eq(entitlements.userId, session.user.id),
        eq(entitlements.status, "active"),
        or(isNull(entitlements.validUntil), gt(entitlements.validUntil, now))
      )
    )
    .orderBy(desc(entitlements.createdAt))
    .limit(1);

  return NextResponse.json({
    authenticated: true,
    hasActiveEntitlement: Boolean(active),
    planType: active?.planType ?? null,
    validUntil: active?.validUntil ?? null,
  });
}
