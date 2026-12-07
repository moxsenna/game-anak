import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getDb } from "@/db";
import * as schema from "@/db/schema";

/**
 * Creates a per-request Better Auth instance backed by Neon HTTP + Drizzle.
 * Lazily initialized inside getAuth() so importing this module during `next build`
 * does not require DATABASE_URL to be set.
 */
export function getAuth() {
  return betterAuth({
    database: drizzleAdapter(getDb(), {
      provider: "pg",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
    },
    advanced: {
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
    },
  });
}
