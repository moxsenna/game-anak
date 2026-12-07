import { and, asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { childProfiles } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { hasChildDataConsent } from "@/lib/child-data-consent";

const MAX_PROFILES_PER_PARENT = 3;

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

  const db = getDb();
  let profiles = await db
    .select()
    .from(childProfiles)
    .where(eq(childProfiles.parentUserId, session.user.id))
    .orderBy(asc(childProfiles.createdAt));

  if (profiles.length === 0) {
    const [created] = await db
      .insert(childProfiles)
      .values({
        parentUserId: session.user.id,
        nickname: "Petualang Cilik",
        avatarId: "kiko",
        age: 7,
      })
      .returning();
    if (created) profiles = [created];
  }

  return NextResponse.json({ profiles });
}

interface CreateProfileBody {
  nickname?: string;
  avatarId?: string;
  age?: number;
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

  let body: CreateProfileBody;
  try {
    body = (await request.json()) as CreateProfileBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || Array.isArray(body) ||
      (body.age !== undefined && (typeof body.age !== "number" || !Number.isInteger(body.age))) ||
      (body.avatarId !== undefined && (typeof body.avatarId !== "string" || body.avatarId.length > 32))) {
    return NextResponse.json({ error: "Data profil tidak valid." }, { status: 400 });
  }

  const nickname = typeof body.nickname === "string" ? body.nickname.trim() : "";
  const age = body.age ?? 7;
  const avatarId =
    typeof body.avatarId === "string" && body.avatarId.trim()
      ? body.avatarId.trim()
      : "kiko";

  if (nickname.length < 2 || nickname.length > 24) {
    return NextResponse.json(
      { error: "Nama panggilan anak harus 2–24 karakter." },
      { status: 400 }
    );
  }

  if (age < 4 || age > 12) {
    return NextResponse.json(
      { error: "Usia anak harus antara 4–12 tahun." },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = await db
    .select({ id: childProfiles.id })
    .from(childProfiles)
    .where(eq(childProfiles.parentUserId, session.user.id));

  if (existing.length >= MAX_PROFILES_PER_PARENT) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_PROFILES_PER_PARENT} profil anak per akun.` },
      { status: 400 }
    );
  }

  const [created] = await db
    .insert(childProfiles)
    .values({
      parentUserId: session.user.id,
      nickname,
      avatarId,
      age,
    })
    .returning();

  return NextResponse.json({ profile: created }, { status: 201 });
}

export async function DELETE(request: Request) {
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
  const profileId = url.searchParams.get("id");
  if (!profileId) {
    return NextResponse.json({ error: "Missing profile id" }, { status: 400 });
  }

  const db = getDb();
  const existing = await db
    .select({ id: childProfiles.id })
    .from(childProfiles)
    .where(eq(childProfiles.parentUserId, session.user.id));

  if (existing.length <= 1) {
    return NextResponse.json(
      { error: "Minimal harus ada 1 profil anak." },
      { status: 400 }
    );
  }

  await db
    .delete(childProfiles)
    .where(
      and(
        eq(childProfiles.id, profileId),
        eq(childProfiles.parentUserId, session.user.id)
      )
    );

  return NextResponse.json({ ok: true });
}
