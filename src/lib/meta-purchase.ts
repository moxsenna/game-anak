import { sha256Hex } from "@/lib/paycore";
import { logServerFailure } from "@/lib/production-log";

type MetaConfig = { pixelId: string; token: string; version: string; checkoutUrl: string; testEventCode?: string };

export function getMetaPurchaseConfig(): MetaConfig | undefined {
  const pixelId = process.env.META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  const version = process.env.META_GRAPH_API_VERSION;
  const appUrl = process.env.BETTER_AUTH_URL;
  if (!pixelId || !/^\d+$/.test(pixelId) || !token || !version || !/^v\d+\.0$/.test(version) || !appUrl) return;

  try {
    const checkout = new URL("/checkout", appUrl);
    if (checkout.protocol !== "https:") return;
    return { pixelId, token, version, checkoutUrl: checkout.href, testEventCode: process.env.META_TEST_EVENT_CODE };
  } catch {
    return;
  }
}

export async function sendMetaPurchase(config: MetaConfig, purchase: {
  externalOrderId: string;
  amount: number;
  currency: string;
  paidAt: Date;
  email: string;
  userAgent: string;
}): Promise<boolean> {
  try {
    const emailHash = await sha256Hex(purchase.email.trim().toLowerCase());
    const response = await fetch("https://graph.facebook.com/" + config.version + "/" + config.pixelId + "/events", {
      method: "POST",
      headers: { Authorization: "Bearer " + config.token, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        ...(config.testEventCode && { test_event_code: config.testEventCode }),
        data: [{
          event_name: "Purchase",
          event_id: purchase.externalOrderId,
          event_time: Math.floor(purchase.paidAt.getTime() / 1000),
          event_source_url: config.checkoutUrl,
          action_source: "website",
          user_data: { em: [emailHash], client_user_agent: purchase.userAgent },
          custom_data: { value: purchase.amount, currency: purchase.currency },
        }],
      }),
    });

    const result: { events_received?: number } | null = response.ok ? await response.json() : null;
    if (result?.events_received === 1) return true;
    logServerFailure("meta_purchase_rejected", { status: response.status });
  } catch {
    logServerFailure("meta_purchase_request_failed");
  }

  return false;
}
