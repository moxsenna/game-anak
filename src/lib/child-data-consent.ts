import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";

export async function hasChildDataConsent(userId: string) {
  const [parent] = await getDb().select({ consentAt: user.childDataConsentAt })
    .from(user).where(eq(user.id, userId)).limit(1);
  return Boolean(parent?.consentAt);
}
