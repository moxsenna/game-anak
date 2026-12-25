import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { childProfiles, levelProgress } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { hasChildDataConsent } from "@/lib/child-data-consent";
import { getGameCatalog, isGameLevel } from "@/lib/game-catalog";
import type { ProfileProgressReport } from "@/lib/profile-progress";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user) {
    return Response.json({ error: "Masuk ke akun orang tua." }, { status: 401, headers });
  }
  if (!await hasChildDataConsent(session.user.id)) {
    return Response.json({ error: "Aktifkan sinkronisasi untuk melihat progres profil." }, { status: 403, headers });
  }

  const [worlds, rows] = await Promise.all([
    getGameCatalog(),
    getDb().select({
      id: childProfiles.id,
      nickname: childProfiles.nickname,
      module: levelProgress.module,
      levelNumber: levelProgress.levelNumber,
      stars: levelProgress.stars,
    }).from(childProfiles)
      .leftJoin(levelProgress, eq(levelProgress.childProfileId, childProfiles.id))
      .where(eq(childProfiles.parentUserId, session.user.id))
      .orderBy(asc(childProfiles.createdAt), asc(childProfiles.id)),
  ]);

  const profiles = new Map<string, ProfileProgressReport["profiles"][number]>();
  for (const { id, nickname, module, levelNumber, stars } of rows) {
    if (!profiles.has(id)) profiles.set(id, { id, nickname, entries: [] });
    if (module !== null && levelNumber !== null && stars !== null && isGameLevel(module, levelNumber)) {
      profiles.get(id)?.entries.push({ module, levelNumber, stars });
    }
  }
  return Response.json({
    worlds: worlds.map(({ id, title, levelIds }) => ({ id, title, levelIds })),
    profiles: [...profiles.values()],
  } satisfies ProfileProgressReport, { headers });
}
