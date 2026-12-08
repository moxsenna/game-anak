import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./auth";

export function getAdminUserIds() {
  return new Set((process.env.ADMIN_USER_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean));
}

export const getAdminSession = cache(async () => {
  const adminIds = getAdminUserIds();
  if (!process.env.DATABASE_URL || adminIds.size === 0) {
    return { configured: false, user: null, isAdmin: false };
  }

  const session = await getAuth().api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });
  const user = session?.user ?? null;
  return { configured: true, user, isAdmin: user !== null && adminIds.has(user.id) };
});

export async function requireAdmin() {
  const { user, isAdmin } = await getAdminSession();
  if (!user || !isAdmin) redirect("/admin/login");
  return user;
}
