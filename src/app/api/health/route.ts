import { sql } from "drizzle-orm";
import { getDb } from "@/db";
import { logServerFailure } from "@/lib/production-log";

export async function GET() {
  const headers = { "Cache-Control": "no-store" };

  try {
    await getDb().execute(sql`select 1`);
    return Response.json({ status: "ok" }, { headers });
  } catch {
    logServerFailure("health_database_unavailable");
    return Response.json({ status: "unavailable" }, { status: 503, headers });
  }
}
