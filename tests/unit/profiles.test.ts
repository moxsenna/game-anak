import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import { DELETE, GET as listProfiles, POST } from "@/app/api/profiles/route";
import { GET as getReport } from "@/app/api/profiles/progress/route";
import { GET as getSyncProgress, POST as syncProgress } from "@/app/api/progress/sync/route";
import { childProfiles } from "@/db/schema";
import { GAME_LEVEL_IDS } from "@/lib/game-catalog";
import { MAX_PROGRESS_SYNC_ENTRIES } from "@/lib/game-types";

const { session, consent, db, orderBy, selectWhere, reportWhere, deleteWhere, returning } = vi.hoisted(() => ({
  session: vi.fn(),
  consent: vi.fn(),
  db: { select: vi.fn(), insert: vi.fn(), delete: vi.fn() },
  orderBy: vi.fn(),
  selectWhere: vi.fn(),
  reportWhere: vi.fn(),
  deleteWhere: vi.fn(),
  returning: vi.fn(),
}));

vi.mock("@/db", () => ({ getDb: () => db }));
vi.mock("@/lib/auth", () => ({ getAuth: () => ({ api: { getSession: session } }) }));
vi.mock("@/lib/child-data-consent", () => ({ hasChildDataConsent: consent }));
vi.mock("@/lib/game-catalog", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/game-catalog")>(),
  getGameCatalog: async () => [{ id: "target", title: "Target Angka", levelIds: [1, 2, 3] }],
}));

const profilesUrl = "https://logiko.example/api/profiles";
const parent = { id: "parent-id" };
const createRequest = () => new Request(profilesUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nickname: "Ari", age: 7 }),
});
const deleteRequest = (profileId: string) => new Request(`${profilesUrl}?id=${profileId}`, { method: "DELETE" });

beforeEach(() => {
  vi.resetAllMocks();
  session.mockResolvedValue({ user: parent });
  consent.mockResolvedValue(true);
  reportWhere.mockReturnValue({ orderBy });
  db.select.mockReturnValue({ from: () => ({ where: selectWhere, leftJoin: () => ({ where: reportWhere }) }) });
  db.insert.mockReturnValue({ values: () => ({ returning }) });
  db.delete.mockReturnValue({ where: deleteWhere });
});

describe("profile limits", () => {
  it("uses one default profile when the profile list and sync both start empty", async () => {
    selectWhere
      .mockReturnValueOnce({ orderBy: async () => [] })
      .mockReturnValueOnce({ orderBy: () => ({ limit: async () => [] }) })
      .mockResolvedValueOnce([]);

    type ProfileInput = typeof childProfiles.$inferInsert;
    const rows = new Map<string, ProfileInput>();
    const upsert = vi.fn((profile: ProfileInput & { id: string }) => ({
      onConflictDoUpdate: ({ target }: { target: typeof childProfiles.id }) => ({
        returning: async () => {
          expect(target).toBe(childProfiles.id);
          const existing = rows.get(profile.id) ?? profile;
          rows.set(profile.id, existing);
          return [existing];
        },
      }),
    }));
    db.insert.mockReturnValue({ values: upsert });

    const [list, sync] = await Promise.all([
      listProfiles(new Request(profilesUrl)),
      getSyncProgress(new Request("https://logiko.example/api/progress/sync")),
    ]);

    expect(list.status).toBe(200);
    expect(sync.status).toBe(200);
    const { profiles } = await list.json();
    const { profileId } = await sync.json();
    expect(upsert).toHaveBeenCalledTimes(2);
    expect(rows.size).toBe(1);
    expect(profiles).toMatchObject([{ id: profileId, nickname: "Petualang Cilik" }]);
  });

  it("allows adding a third profile", async () => {
    selectWhere.mockResolvedValue([{ id: "one" }, { id: "two" }]);
    returning.mockResolvedValue([{ id: "three", nickname: "Ari" }]);

    const response = await POST(createRequest());

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ profile: { id: "three", nickname: "Ari" } });
    expect(db.insert).toHaveBeenCalledOnce();
  });

  it("rejects adding a fourth profile before writing any data", async () => {
    selectWhere.mockResolvedValue([{ id: "one" }, { id: "two" }, { id: "three" }]);

    const response = await POST(createRequest());

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Maksimal 3 profil anak per akun." });
    expect(db.insert).not.toHaveBeenCalled();
  });

  it("rejects deleting the last profile before writing any data", async () => {
    selectWhere.mockResolvedValue([{ id: "one" }]);

    const response = await DELETE(deleteRequest("one"));

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Minimal harus ada 1 profil anak." });
    expect(db.delete).not.toHaveBeenCalled();
  });

  it("allows deleting a profile when another still exists", async () => {
    selectWhere.mockResolvedValue([{ id: "one" }, { id: "two" }]);
    const response = await DELETE(deleteRequest("two"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(deleteWhere).toHaveBeenCalledOnce();
  });
});

describe("level progress validation", () => {
  const syncUrl = "https://logiko.example/api/progress/sync";

  it.each([["trains", 201], ["rainbow", 1], ["target", 1.5]])("rejects nonexistent %s level %s", async (module, levelNumber) => {
    const response = await syncProgress(new Request(syncUrl, {
      method: "POST",
      body: JSON.stringify({ profileId: "one", entries: [{ module, levelNumber, stars: 3 }] }),
    }));
    expect(response.status).toBe(400);
    expect(db.insert).not.toHaveBeenCalled();
  });

  it("accepts a finished game and refuses anything larger", async () => {
    selectWhere.mockReturnValue({ limit: async () => [{ id: "one" }] });
    const onConflictDoUpdate = vi.fn().mockResolvedValue(undefined);
    db.insert.mockReturnValue({ values: () => ({ onConflictDoUpdate }) });
    const entries = Object.entries(GAME_LEVEL_IDS).flatMap(([module, ids]) =>
      ids.map((levelNumber) => ({ module, levelNumber, stars: 3 })));
    const send = (sent: typeof entries) => syncProgress(new Request(syncUrl, {
      method: "POST",
      body: JSON.stringify({ profileId: "one", entries: sent }),
    }));
    expect(entries).toHaveLength(MAX_PROGRESS_SYNC_ENTRIES);
    const response = await send(entries);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ synced: 2400 });
    expect((await send([...entries, entries[0]])).status).toBe(400);
  });

  it("omits nonexistent levels previously written to the database", async () => {
    selectWhere
      .mockReturnValueOnce({ limit: async () => [{ id: "one" }] })
      .mockResolvedValueOnce([
        { module: "trains", levelNumber: 200, stars: 3 },
        { module: "trains", levelNumber: 201, stars: 2 },
      ]);
    const response = await getSyncProgress(new Request(syncUrl + "?profileId=one"));
    const { completed, starsByModule } = await response.json();
    expect(completed.trains).toEqual([200]);
    expect(starsByModule.trains).toEqual({ 200: 3 });
  });
});

describe("parent progress report", () => {
  const reportRequest = () => new Request(`${profilesUrl}/progress`);

  it("withholds child data until the parent signs in and grants consent", async () => {
    session.mockResolvedValueOnce(null);
    expect((await getReport(reportRequest())).status).toBe(401);
    consent.mockResolvedValue(false);
    expect((await getReport(reportRequest())).status).toBe(403);
    expect(db.select).not.toHaveBeenCalled();
  });

  it("groups progress by profile and includes profiles without any completed levels", async () => {
    orderBy.mockResolvedValue([
      { id: "one", nickname: "Ari", module: "target", levelNumber: 2, stars: 3 },
      { id: "two", nickname: "Bima", module: null, levelNumber: null, stars: null },
    ]);
    const response = await getReport(reportRequest());
    expect(new PgDialect().sqlToQuery(reportWhere.mock.calls[0][0])).toMatchObject({
      sql: '"child_profiles"."parent_user_id" = $1',
      params: [parent.id],
    });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.json()).toEqual({
      profiles: [
        { id: "one", nickname: "Ari", entries: [{ module: "target", levelNumber: 2, stars: 3 }] },
        { id: "two", nickname: "Bima", entries: [] },
      ],
      worlds: [{ id: "target", title: "Target Angka", levelIds: [1, 2, 3] }],
    });
  });
});
