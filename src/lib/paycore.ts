import type { PricingPlanId } from "@/lib/game-types";
import { PRICING_PLANS } from "@/lib/pricing-plans";

const PAYCORE_TIMEOUT_MS = 10_000;

export interface PayCorePlanSpec {
  productKey: string;
  description: string;
  amount: number;
  currency: "IDR";
}

export const PAYCORE_PLAN_CATALOG: Record<PricingPlanId, PayCorePlanSpec> = {
  lifetime_49k: {
    productKey: "logika_lifetime_49k",
    description: "Logiko — Akses Penuh Selamanya",
    amount: PRICING_PLANS.lifetime_49k.amount,
    currency: "IDR",
  },
  monthly_40k: {
    productKey: "logika_monthly_40k",
    description: "Logiko — Paket Bulanan",
    amount: PRICING_PLANS.monthly_40k.amount,
    currency: "IDR",
  },
};

export interface PayCoreConfig {
  baseUrl: string;
  appId: string;
  keyId: string;
  appSecret: string;
  webhookSecret: string;
  merchantProfileId: string;
  qrisMethod: string;
}

export function getPayCoreConfig(): PayCoreConfig {
  const defaultBaseUrl =
    process.env.NODE_ENV === "production"
      ? ""
      : "https://pay-staging.appvibe.biz.id";
  const baseUrl = (process.env.PAYCORE_BASE_URL || defaultBaseUrl).replace(
    /\/+$/,
    ""
  );
  const appId = process.env.PAYCORE_APP_ID || "logika-anak";
  const keyId = process.env.PAYCORE_KEY_ID || "";
  const appSecret = process.env.PAYCORE_APP_SECRET || "";
  const webhookSecret = process.env.PAYCORE_WEBHOOK_SECRET || "";
  const merchantProfileId =
    process.env.PAYCORE_MERCHANT_PROFILE_ID || "appvibe_default";
  const qrisMethod = process.env.PAYCORE_QRIS_METHOD || "NQ";

  return {
    baseUrl,
    appId,
    keyId,
    appSecret,
    webhookSecret,
    merchantProfileId,
    qrisMethod,
  };
}

export async function sha256Hex(data: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(data)
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(message)
  );
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function signPayCoreRequest(params: {
  appSecret: string;
  timestamp: string;
  method: string;
  path: string;
  rawBody: string;
}): Promise<string> {
  const bodyHash = await sha256Hex(params.rawBody);
  const canonical = `${params.timestamp}.${params.method.toUpperCase()}.${params.path}.${bodyHash}`;
  return hmacSha256Hex(params.appSecret, canonical);
}

function parseSignature(header: string | null): string | null {
  if (!header) return null;
  const trimmed = header.trim();
  return trimmed.startsWith("sha256=") ? trimmed.slice(7) : trimmed;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPayCoreEvent(params: {
  webhookSecret: string;
  timestampHeader: string | null;
  rawBody: string;
  signatureHeader: string | null;
  maxSkewMs?: number;
}): Promise<boolean> {
  if (!params.webhookSecret || !params.timestampHeader || !params.signatureHeader) {
    return false;
  }
  const timestampMs = Date.parse(params.timestampHeader);
  if (Number.isNaN(timestampMs)) return false;
  if (Math.abs(Date.now() - timestampMs) > (params.maxSkewMs ?? 5 * 60_000)) {
    return false;
  }

  const canonical = `${params.timestampHeader}.${params.rawBody}`;
  const expected = await hmacSha256Hex(params.webhookSecret, canonical);
  const provided = parseSignature(params.signatureHeader);
  return provided !== null && timingSafeEqual(provided, expected);
}

export interface CreatePayCoreOrderInput {
  externalOrderId: string;
  idempotencyKey: string;
  planType: PricingPlanId;
  customer: {
    name: string;
    email: string;
    phone?: string;
  };
  returnUrl: string;
  userId: string;
}

export interface PayCoreOrderResponse {
  order_id: string;
  external_order_id: string;
  payment_status: string;
  fulfillment_status: string;
  provider: string;
  provider_variant: "pop" | "v2" | null;
  payment_method: string | null;
  checkout_url: string | null;
  expires_at: string | null;
}

export async function createPayCoreOrder(
  input: CreatePayCoreOrderInput
): Promise<PayCoreOrderResponse> {
  const cfg = getPayCoreConfig();
  if (!cfg.baseUrl || !cfg.keyId || !cfg.appSecret) {
    throw new Error(
      "PayCore credentials missing: set PAYCORE_BASE_URL, PAYCORE_KEY_ID, and PAYCORE_APP_SECRET."
    );
  }

  const plan = PAYCORE_PLAN_CATALOG[input.planType];
  const path = "/v1/orders";
  const timestamp = new Date().toISOString();

  const body = {
    external_order_id: input.externalOrderId,
    merchant_profile_id: cfg.merchantProfileId,
    product_key: plan.productKey,
    description: plan.description,
    amount: plan.amount,
    currency: plan.currency,
    payment_method: cfg.qrisMethod,
    customer: {
      name: input.customer.name,
      email: input.customer.email,
      ...(input.customer.phone ? { phone: input.customer.phone } : {}),
    },
    return_url: input.returnUrl,
    fulfillment_data: {
      user_id: input.userId,
      plan_type: input.planType,
      product_key: plan.productKey,
    },
  };

  const rawBody = JSON.stringify(body);
  const signature = await signPayCoreRequest({
    appSecret: cfg.appSecret,
    timestamp,
    method: "POST",
    path,
    rawBody,
  });

  const response = await fetch(`${cfg.baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-PayCore-App": cfg.appId,
      "X-PayCore-Key-Id": cfg.keyId,
      "X-PayCore-Timestamp": timestamp,
      "X-PayCore-Signature": `sha256=${signature}`,
      "Idempotency-Key": input.idempotencyKey,
    },
    body: rawBody,
    signal: AbortSignal.timeout(PAYCORE_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`PayCore order failed (${response.status}): ${errText}`);
  }

  return (await response.json()) as PayCoreOrderResponse;
}

export async function getPayCoreOrder(
  orderId: string
): Promise<PayCoreOrderResponse> {
  const cfg = getPayCoreConfig();
  if (!cfg.baseUrl || !cfg.keyId || !cfg.appSecret) {
    throw new Error(
      "PayCore credentials missing: set PAYCORE_BASE_URL, PAYCORE_KEY_ID, and PAYCORE_APP_SECRET."
    );
  }

  const path = `/v1/orders/${encodeURIComponent(orderId)}`;
  const timestamp = new Date().toISOString();
  const signature = await signPayCoreRequest({
    appSecret: cfg.appSecret,
    timestamp,
    method: "GET",
    path,
    rawBody: "{}",
  });

  const response = await fetch(`${cfg.baseUrl}${path}`, {
    method: "GET",
    headers: {
      "X-PayCore-App": cfg.appId,
      "X-PayCore-Key-Id": cfg.keyId,
      "X-PayCore-Timestamp": timestamp,
      "X-PayCore-Signature": `sha256=${signature}`,
    },
    signal: AbortSignal.timeout(PAYCORE_TIMEOUT_MS),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`PayCore get order failed (${response.status}): ${errText}`);
  }

  return (await response.json()) as PayCoreOrderResponse;
}
