import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { enforceRateLimit } from "@/lib/rate-limit";

const handlers = toNextJsHandler((request) => getAuth().handler(request));

export const GET = handlers.GET;

export async function POST(request: Request) {
  const client =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  return (await enforceRateLimit("AUTH_RATE_LIMITER", client)) ?? handlers.POST(request);
}
