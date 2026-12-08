import { getCloudflareContext } from "@opennextjs/cloudflare";
import { logServerFailure } from "./production-log";

type RateLimiter = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Binding = "AUTH_RATE_LIMITER" | "CHECKOUT_RATE_LIMITER";

export async function enforceRateLimit(binding: Binding, key: string): Promise<Response | undefined> {
  let env: Partial<Record<Binding, RateLimiter>>;
  try {
    env = getCloudflareContext().env as Partial<Record<Binding, RateLimiter>>;
  } catch {
    // Standalone Next.js does not have Worker bindings.
    return;
  }

  try {
    const limiter = env[binding];
    if (!limiter) throw new Error("Missing rate limit binding");
    const { success } = await limiter.limit({ key });
    if (success) return;

    return Response.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  } catch {
    // The local Next.js server uses Wrangler's binding proxy.
    if (process.env.NODE_ENV === "development") return;

    logServerFailure("rate_limit_unavailable");
    return Response.json({ error: "Layanan sedang tidak tersedia." }, { status: 503 });
  }
}
