import { LIFETIME_OFFER_COOKIE, LIFETIME_OFFER_MS, parseOfferDeadline } from "@/lib/lifetime-offer";
import { getLifetimeOfferDeadline, issueLifetimeOfferToken } from "@/lib/parent-checkout-authorization";

const COOKIE_MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin && origin !== url.origin) return new Response(null, { status: 403 });

  const now = Date.now();
  const remembered = await getLifetimeOfferDeadline(request);
  const body = await request.json().catch(() => null);
  const browserDeadline = parseOfferDeadline(body?.expiresAt);
  const expiresAt = Math.min(remembered ?? now + LIFETIME_OFFER_MS, browserDeadline ?? Infinity);
  const headers = new Headers({ "Cache-Control": "no-store" });

  if (expiresAt !== remembered) {
    const token = await issueLifetimeOfferToken(expiresAt);
    const secure = url.protocol === "https:" ? "; Secure" : "";
    headers.set("Set-Cookie", `${LIFETIME_OFFER_COOKIE}=${token}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; HttpOnly; SameSite=Lax${secure}`);
  }

  return Response.json({ expiresAt, serverNow: now }, { headers });
}
