import { and, eq, isNull, lte, or, sql } from "drizzle-orm";
import { getDb, type Database } from "@/db";
import { parentPurchasePins } from "@/db/schema";
import { LIFETIME_OFFER_COOKIE, parseOfferDeadline } from "@/lib/lifetime-offer";

const MAX_PIN_ATTEMPTS = 5;
const PROOF_TTL_MS = 5 * 60_000;
const encoder = new TextEncoder();

async function checkoutKey() {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is required for checkout authorization");
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function sign(data: readonly string[]) {
  const mac = await crypto.subtle.sign("HMAC", await checkoutKey(), encoder.encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(mac), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function verify(data: readonly string[], signature: string) {
  if (!/^[0-9a-f]{64}$/.test(signature)) return false;
  const mac = Uint8Array.from(signature.match(/../g)!, (hex) => Number.parseInt(hex, 16));
  return crypto.subtle.verify("HMAC", await checkoutKey(), mac, encoder.encode(JSON.stringify(data)));
}

export async function issueCheckoutProof(sessionId: string) {
  const expiresAt = String(Date.now() + PROOF_TTL_MS);
  return expiresAt + "." + await sign(["checkout-proof", sessionId, expiresAt]);
}

export async function verifyCheckoutProof(proof: string, sessionId: string) {
  const [expiresAt, signature, extra] = proof.split(".");
  if (!/^\d{13}$/.test(expiresAt) || Number(expiresAt) <= Date.now() || !signature || extra !== undefined) return false;
  return verify(["checkout-proof", sessionId, expiresAt], signature);
}

export async function issueLifetimeOfferToken(expiresAt: number) {
  return `${expiresAt}.${await sign(["browser-lifetime-offer-v1", String(expiresAt)])}`;
}

export async function getLifetimeOfferDeadline(request: Request) {
  const prefix = `${LIFETIME_OFFER_COOKIE}=`;
  const token = request.headers.get("cookie")?.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix))?.slice(prefix.length);
  const match = /^(\d{13})\.([0-9a-f]{64})$/.exec(token ?? "");
  if (!match || !await verify(["browser-lifetime-offer-v1", match[1]], match[2])) return null;
  return parseOfferDeadline(Number(match[1]));
}

export async function hasParentPurchasePin(db: Database, userId: string) {
  const [entry] = await db.select({ userId: parentPurchasePins.userId })
    .from(parentPurchasePins).where(eq(parentPurchasePins.userId, userId)).limit(1);
  return Boolean(entry);
}

export async function saveParentPurchasePin(userId: string, pin: string) {
  const pinHash = await sign(["purchase-pin", userId, pin]);
  await getDb().insert(parentPurchasePins).values({ userId, pinHash }).onConflictDoUpdate({
    target: parentPurchasePins.userId,
    set: { pinHash, attempts: 0, lockedUntil: null },
  });
}

export async function verifyParentPurchasePin(db: Database, userId: string, pin: string) {
  const user = eq(parentPurchasePins.userId, userId);
  const now = sql`(now() AT TIME ZONE 'UTC')`;
  const attempt = sql<number>`CASE WHEN ${parentPurchasePins.lockedUntil} IS NULL THEN ${parentPurchasePins.attempts} + 1 ELSE 1 END`;

  // Reserve a guess atomically so concurrent requests share the same attempt budget.
  const [entry] = await db.update(parentPurchasePins).set({
    attempts: attempt,
    lockedUntil: sql`CASE WHEN (${attempt}) >= ${MAX_PIN_ATTEMPTS}::int THEN ${now} + interval '15 minutes' ELSE NULL END`,
  }).where(and(user, or(isNull(parentPurchasePins.lockedUntil), lte(parentPurchasePins.lockedUntil, now))))
    .returning({ pinHash: parentPurchasePins.pinHash });

  if (!entry) return await hasParentPurchasePin(db, userId) ? "locked" : "missing";
  if (!await verify(["purchase-pin", userId, pin], entry.pinHash)) return "incorrect";

  const [current] = await db.update(parentPurchasePins).set({ attempts: 0, lockedUntil: null })
    .where(and(user, eq(parentPurchasePins.pinHash, entry.pinHash))).returning({ userId: parentPurchasePins.userId });
  return current ? "verified" : "incorrect";
}
