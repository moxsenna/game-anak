import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { hasChildDataConsent } from "@/lib/child-data-consent";

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  return Response.json({ enabled: await hasChildDataConsent(session.user.id) }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const appOrigin = new URL(process.env.BETTER_AUTH_URL || request.url).origin;
  if (request.headers.get("origin") !== appOrigin) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("enabled" in body) || typeof body.enabled !== "boolean") {
    return Response.json({ error: "Invalid consent" }, { status: 400 });
  }

  await getDb().update(user).set({ childDataConsentAt: body.enabled ? new Date() : null })
    .where(eq(user.id, session.user.id));
  return Response.json({ enabled: body.enabled });
}
