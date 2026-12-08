import { after } from "next/server";
import { logServerFailure } from "@/lib/production-log";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

function getTrustedOrigins(): string[] {
  const origins = new Set<string>();
  if (process.env.BETTER_AUTH_URL) {
    origins.add(process.env.BETTER_AUTH_URL.replace(/\/+$/, ""));
  }
  const extra = process.env.BETTER_AUTH_TRUSTED_ORIGINS;
  if (extra) {
    for (const item of extra.split(",")) {
      const trimmed = item.trim().replace(/\/+$/, "");
      if (trimmed) origins.add(trimmed);
    }
  }
  return Array.from(origins);
}

/**
 * Creates a per-request Better Auth instance backed by Neon HTTP + Drizzle.
 * Lazily initialized inside getAuth() so importing this module during `next build`
 * does not require DATABASE_URL to be set.
 */
export function getAuth() {
  const resetToken = process.env.RESEND_API_KEY;
  const resetSender = process.env.LOGIKO_RESET_FROM;
  const trustedOrigins = getTrustedOrigins();
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: trustedOrigins.length > 0 ? trustedOrigins : undefined,
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      revokeSessionsOnPasswordReset: true,
      resetPasswordTokenExpiresIn: 1800,
      ...(resetToken && resetSender ? {
        sendResetPassword: async ({ user, url }) => {
          after(async () => {
            try {
              const response = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: { Authorization: "Bearer " + resetToken, "Content-Type": "application/json" },
                body: JSON.stringify({
                  from: resetSender,
                  to: [user.email],
                  subject: "Atur ulang kata sandi Logiko",
                  text: "Buka tautan ini untuk mengatur ulang kata sandi Logiko. Tautan berlaku 30 menit.\n\n" + url,
                }),
                signal: AbortSignal.timeout(10_000),
              });
              if (!response.ok) logServerFailure("password_reset_email_failed", { status: response.status });
            } catch {
              logServerFailure("password_reset_email_failed");
            }
          });
        },
      } satisfies Partial<NonNullable<Parameters<typeof betterAuth>[0]["emailAndPassword"]>> : {}),

    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
