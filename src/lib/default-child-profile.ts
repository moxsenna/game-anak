import type { Database } from "@/db";
import { childProfiles } from "@/db/schema";

export async function ensureDefaultChildProfile(db: Database, parentUserId: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parentUserId));
  const id = "default-" + Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");

  // Both first-use reads must return the same row, even if they insert concurrently.
  const [profile] = await db.insert(childProfiles).values({
    id,
    parentUserId,
    nickname: "Petualang Cilik",
    avatarId: "kiko",
    age: 7,
  }).onConflictDoUpdate({ target: childProfiles.id, set: { id } }).returning();

  return profile;
}
