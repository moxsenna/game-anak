import { and, asc, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { childProfiles, levelProgress } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { hasChildDataConsent } from "@/lib/child-data-consent";
import {
  GAME_MODULE_IDS,
  MAX_PROGRESS_SYNC_ENTRIES,
  type GameModuleId,
  type LevelStars,
} from "@/lib/game-types";

async function resolveChildProfileId(
  userId: string,
  requestedProfileId?: string | null
): Promise<string | null> {
  const db = getDb();

  if (requestedProfileId) {
    const [owned] = await db
      .select({ id: childProfiles.id })
      .from(childProfiles)
      .where(
        and(
          eq(childProfiles.id, requestedProfileId),
          eq(childProfiles.parentUserId, userId)
        )
      )
      .limit(1);
    return owned?.id ?? null;
  }

  const [first] = await db
    .select({ id: childProfiles.id })
    .from(childProfiles)
    .where(eq(childProfiles.parentUserId, userId))
    .orderBy(asc(childProfiles.createdAt))
    .limit(1);

  if (first) return first.id;

  const [created] = await db
    .insert(childProfiles)
    .values({
      parentUserId: userId,
      nickname: "Petualang Cilik",
      avatarId: "kiko",
      age: 7,
    })
    .returning({ id: childProfiles.id });

  return created.id;
}

function emptyProgressMaps() {
  const completed = Object.fromEntries(
    GAME_MODULE_IDS.map((id) => [id, [] as number[]])
  ) as Record<GameModuleId, number[]>;
  const starsByModule = Object.fromEntries(
    GAME_MODULE_IDS.map((id) => [id, {} as Record<number, number>])
  ) as Record<GameModuleId, Record<number, number>>;
  return { completed, starsByModule };
}

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!await hasChildDataConsent(session.user.id)) {
    return NextResponse.json({ error: "Persetujuan orang tua diperlukan." }, { status: 403 });
  }

  const url = new URL(request.url);
  const profileId = await resolveChildProfileId(
    session.user.id,
    url.searchParams.get("profileId")
  );

  if (!profileId) return NextResponse.json({ error: "Profil tidak ditemukan." }, { status: 404 });

  const db = getDb();
  const rows = await db
    .select({
      module: levelProgress.module,
      levelNumber: levelProgress.levelNumber,
      stars: levelProgress.stars,
    })
    .from(levelProgress)
    .where(eq(levelProgress.childProfileId, profileId));

  const { completed, starsByModule } = emptyProgressMaps();
  for (const row of rows) {
    if (!completed[row.module].includes(row.levelNumber)) {
      completed[row.module].push(row.levelNumber);
    }
    starsByModule[row.module][row.levelNumber] = Math.max(
      starsByModule[row.module][row.levelNumber] ?? 0,
      row.stars
    );
  }

  for (const mod of GAME_MODULE_IDS) {
    completed[mod].sort((a, b) => a - b);
  }

  return NextResponse.json(
    { profileId, completed, starsByModule },
    { headers: { "Cache-Control": "no-store" } }
  );
}

interface SyncEntry {
  module: GameModuleId;
  levelNumber: number;
  stars: LevelStars;
}

interface SyncBody {
  profileId?: string;
  entries?: SyncEntry[];
}

function isValidModule(val: unknown): val is GameModuleId {
  return (
    typeof val === "string" &&
    (GAME_MODULE_IDS as readonly string[]).includes(val)
  );
}

export async function POST(request: Request) {
  const session = await getAuth().api.getSession({
    headers: request.headers,
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!await hasChildDataConsent(session.user.id)) {
    return NextResponse.json({ error: "Persetujuan orang tua diperlukan." }, { status: 403 });
  }

  let body: SyncBody;
  try {
    body = (await request.json()) as SyncBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || !Array.isArray(body.entries) || body.entries.length > MAX_PROGRESS_SYNC_ENTRIES ||
      (body.profileId !== undefined && (typeof body.profileId !== "string" || !body.profileId))) {
    return NextResponse.json({ error: "Data progres tidak valid." }, { status: 400 });
  }

  const rawEntries = body.entries;
  const validEntries = rawEntries.filter(
    (entry) =>
      entry != null &&
      isValidModule(entry.module) &&
      typeof entry.levelNumber === "number" &&
      Number.isInteger(entry.levelNumber) &&
      entry.levelNumber >= 1 &&
      entry.levelNumber <= 200 &&
      (entry.stars === 1 || entry.stars === 2 || entry.stars === 3)
  );

  if (validEntries.length !== rawEntries.length) {
    return NextResponse.json({ error: "Data level tidak valid." }, { status: 400 });
  }

  const profileId = await resolveChildProfileId(
    session.user.id,
    body.profileId
  );
  if (!profileId) return NextResponse.json({ error: "Profil tidak ditemukan." }, { status: 404 });

  // Deduplicate by (module, levelNumber) keeping highest stars so a single batch upsert cannot conflict with itself.
  const deduped = new Map<string, SyncEntry>();
  for (const entry of validEntries) {
    const key = `${entry.module}:${entry.levelNumber}`;
    const prev = deduped.get(key);
    if (!prev || entry.stars > prev.stars) {
      deduped.set(key, entry);
    }
  }

  const uniqueEntries = Array.from(deduped.values());
  if (uniqueEntries.length > 0) {
    const db = getDb();
    const now = new Date();
    await db
      .insert(levelProgress)
      .values(
        uniqueEntries.map((entry) => ({
          childProfileId: profileId,
          module: entry.module,
          levelNumber: entry.levelNumber,
          stars: entry.stars,
          attempts: 1,
          completedAt: now,
        }))
      )
      .onConflictDoUpdate({
        target: [
          levelProgress.childProfileId,
          levelProgress.module,
          levelProgress.levelNumber,
        ],
        set: {
          stars: sql`GREATEST(${levelProgress.stars}, excluded.stars)`,
          attempts: sql`CASE WHEN excluded.stars > ${levelProgress.stars} THEN ${levelProgress.attempts} + 1 ELSE ${levelProgress.attempts} END`,
          completedAt: sql`COALESCE(${levelProgress.completedAt}, excluded.completed_at)`,
        },
      });
  }

  return NextResponse.json({ ok: true, synced: uniqueEntries.length, profileId });
}
