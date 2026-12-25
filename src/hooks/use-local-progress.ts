"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { getActiveChildProfile, setActiveChildProfile, type ChildProfile } from "@/hooks/use-child-profiles";
import { GAME_MODULE_IDS, MAX_PROGRESS_SYNC_ENTRIES, type GameModuleId, type LevelStars } from "@/lib/game-types";

const BASE_STORAGE_KEY = "logika_anak_progress_v1";
const LEGACY_PROFILE_KEY = "logika_legacy_progress_profile_v1";
const MIGRATED_PROFILE_KEY = "logika_migrated_progress_profile_v1";

function getStorageKey(profileId?: string | null): string {
  return profileId ? `${BASE_STORAGE_KEY}:${profileId}` : BASE_STORAGE_KEY;
}

export interface LocalProgressSnapshot {
  lastCompletedWorld?: GameModuleId;
  completed: Record<GameModuleId, number[]>;
  starsByModule: Record<GameModuleId, Record<number, number>>;
}

function byWorld<T>(value: (id: GameModuleId) => T): Record<GameModuleId, T> {
  return Object.fromEntries(GAME_MODULE_IDS.map((id) => [id, value(id)])) as Record<GameModuleId, T>;
}

const EMPTY_SNAPSHOT: LocalProgressSnapshot = {
  completed: byWorld(() => []),
  starsByModule: byWorld(() => ({})),
};

let cachedKey: string | null = null;
let cachedRaw: string | null = null;
let cachedSnapshot: LocalProgressSnapshot = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();
const unsavedProgress = new Map<string, LocalProgressSnapshot>();
let validLevels: Partial<Record<GameModuleId, ReadonlySet<number>>> = {};
let legacyOwnerInMemory: string | null = null;

function parseProgress(raw: string | null): LocalProgressSnapshot {
  if (!raw) return EMPTY_SNAPSHOT;
  try {
    const parsed = JSON.parse(raw) as Partial<LocalProgressSnapshot>;
    return {
      lastCompletedWorld: parsed.lastCompletedWorld,
      completed: byWorld((id) => {
        const completed = parsed.completed?.[id];
        return Array.isArray(completed) ? completed : [];
      }),
      starsByModule: byWorld((id) => parsed.starsByModule?.[id] ?? {}),
    };
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getSnapshotForKey(storageKey: string): LocalProgressSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  const pending = unsavedProgress.get(storageKey);
  if (pending) return pending;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (storageKey !== cachedKey || raw !== cachedRaw) {
      cachedKey = storageKey;
      cachedRaw = raw;
      cachedSnapshot = parseProgress(raw);
    }
    return cachedSnapshot;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getSnapshot(): LocalProgressSnapshot {
  const activeProfile = getActiveChildProfile();
  return getSnapshotForKey(getStorageKey(activeProfile?.id));
}

export function getLocalProgressForProfile(profileId: string): LocalProgressSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  const key = getStorageKey(profileId);
  return unsavedProgress.get(key) ?? getStoredProgress(key);
}

function getServerSnapshot(): LocalProgressSnapshot {
  return EMPTY_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === BASE_STORAGE_KEY ||
      event.key.startsWith(`${BASE_STORAGE_KEY}:`)
    ) {
      callback();
    }
  };
  const handleProfileChange = () => callback();
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
    window.addEventListener("logiko:profile-change", handleProfileChange);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("logiko:profile-change", handleProfileChange);
    }
  };
}

function writeSnapshot(next: LocalProgressSnapshot, storageKey = getStorageKey(getActiveChildProfile()?.id)) {
  if (typeof window === "undefined") return false;
  const snapshot = unsavedProgress.has(storageKey)
    ? keepValidLevels(mergeSnapshots(next, getStoredProgress(storageKey)))
    : next;
  let saved = false;
  try {
    const raw = JSON.stringify(snapshot);
    window.localStorage.setItem(storageKey, raw);
    unsavedProgress.delete(storageKey);
    if (storageKey === getStorageKey(getActiveChildProfile()?.id)) {
      cachedKey = storageKey;
      cachedRaw = raw;
      cachedSnapshot = snapshot;
    }
    saved = true;
  } catch {
    unsavedProgress.set(storageKey, snapshot);
  }
  listeners.forEach((listener) => listener());
  return saved;
}

function getSaveFailure(): boolean {
  return unsavedProgress.has(getStorageKey(getActiveChildProfile()?.id));
}

function retryProgressSave() {
  const key = getStorageKey(getActiveChildProfile()?.id);
  const pending = unsavedProgress.get(key);
  if (pending) writeSnapshot(pending, key);
  requestProgressSync();
}

export function useProgressSaveStatus() {
  const hasUnsavedProgress = useSyncExternalStore(subscribe, getSaveFailure, () => false);
  return { hasUnsavedProgress, retryProgressSave };
}

function getStoredProgress(storageKey: string): LocalProgressSnapshot {
  try {
    return parseProgress(window.localStorage.getItem(storageKey));
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function legacyMigration() {
  try {
    const owner = window.localStorage.getItem(LEGACY_PROFILE_KEY) ?? legacyOwnerInMemory;
    return { owner, complete: owner !== null && window.localStorage.getItem(MIGRATED_PROFILE_KEY) === owner };
  } catch {
    return { owner: legacyOwnerInMemory, complete: false };
  }
}

function claimLegacyProgress(profileId: string): boolean {
  const { owner, complete } = legacyMigration();
  if (complete || (owner && owner !== profileId)) return false;
  try {
    window.localStorage.setItem(LEGACY_PROFILE_KEY, profileId);
    legacyOwnerInMemory = null;
  } catch {
    legacyOwnerInMemory = profileId;
  }
  return true;
}

export function sumTotalStars(snapshot: LocalProgressSnapshot): number {
  return GAME_MODULE_IDS.reduce((total, mod) => {
    const map = snapshot.starsByModule[mod];
    return (
      total + Object.values(map).reduce((sum, val) => sum + (val || 0), 0)
    );
  }, 0);
}

function mergeSnapshots(
  local: LocalProgressSnapshot,
  remote: {
    completed: Record<GameModuleId, number[]>;
    starsByModule: Record<GameModuleId, Record<number, number>>;
  }
): LocalProgressSnapshot {
  return {
    lastCompletedWorld: local.lastCompletedWorld,
    completed: byWorld((id) => {
      const merged = new Set([
        ...local.completed[id],
        ...(remote.completed[id] ?? []),
      ]);
      return Array.from(merged).sort((a, b) => a - b);
    }),
    starsByModule: byWorld((id) => {
      const result: Record<number, number> = { ...local.starsByModule[id] };
      const remoteMap = remote.starsByModule[id] ?? {};
      for (const [lvlStr, stars] of Object.entries(remoteMap)) {
        const lvl = Number(lvlStr);
        result[lvl] = Math.max(result[lvl] ?? 0, stars);
      }
      return result;
    }),
  };
}

function keepValidLevels(snapshot: LocalProgressSnapshot): LocalProgressSnapshot {
  return {
    ...snapshot,
    completed: byWorld((id) => snapshot.completed[id].filter((level) => validLevels[id]?.has(level) ?? true)),
    starsByModule: byWorld((id) => Object.fromEntries(
      Object.entries(snapshot.starsByModule[id]).filter(([level]) => validLevels[id]?.has(Number(level)) ?? true),
    )),
  };
}

let syncInFlight = false;
let syncRequested = false;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retryDelay = 2_000;

/** Results wait this long, so that a child who plays several levels sends them together. */
const UPLOAD_WAIT_MS = 60_000;
/** Without new results, progress from other devices is fetched at most this often. */
const RECHECK_MS = 60 * 60 * 1000;
const SYNC_KEY = "logika_progress_sync_v1";
const PENDING_KEY = "logika_progress_pending_v1";
let uploadTimer: ReturnType<typeof setTimeout> | undefined;

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function rememberSync(pending: string | null) {
  try {
    window.localStorage.setItem(SYNC_KEY, JSON.stringify({ id: getActiveChildProfile()?.id ?? null, at: Date.now() }));
    // A level that was finished during the sync still has to be sent.
    if (window.localStorage.getItem(PENDING_KEY) === pending) window.localStorage.removeItem(PENDING_KEY);
  } catch {
    // The next page only syncs again sooner.
  }
}

function isRecentlySynced(): boolean {
  if (readStorage(PENDING_KEY)) return false;
  try {
    const sync = JSON.parse(readStorage(SYNC_KEY) ?? "null") as { id: string | null; at: number } | null;
    return sync !== null && sync.id === (getActiveChildProfile()?.id ?? null) && Math.abs(Date.now() - sync.at) < RECHECK_MS;
  } catch {
    return false;
  }
}

function syncOnOpen() {
  if (uploadTimer === undefined && !isRecentlySynced()) requestProgressSync();
}

function syncSoon() {
  try {
    window.localStorage.setItem(PENDING_KEY, `${Date.now()}-${Math.random()}`);
  } catch {
    // Without storage the result is still sent below.
  }
  // Offline, the "online" event sends the results.
  if (navigator.onLine) uploadTimer ??= setTimeout(requestProgressSync, UPLOAD_WAIT_MS);
}

function syncWhenHidden() {
  if (document.visibilityState === "hidden" && uploadTimer !== undefined) requestProgressSync();
}

export function requestProgressSync() {
  clearTimeout(uploadTimer);
  uploadTimer = undefined;
  if (!navigator.onLine) return;
  syncRequested = true;
  if (syncInFlight) return;
  clearTimeout(retryTimer);
  void syncLocalProgress();
}

async function syncLocalProgress() {
  syncInFlight = true;
  syncRequested = false;
  let retry = false;
  const pending = readStorage(PENDING_KEY);
  try {
    const activeProfileId = getActiveChildProfile()?.id;
    const migration = legacyMigration();
    const legacy = migration.complete ? EMPTY_SNAPSHOT : getSnapshotForKey(BASE_STORAGE_KEY);
    const hasLegacy = GAME_MODULE_IDS.some((id) => legacy.completed[id].length > 0);
    // An unclaimed guest history belongs to the server's first profile, even
    // if checkout has already selected a profile before this sync runs.
    const profileId = hasLegacy && !migration.owner ? undefined : activeProfileId;
    const syncUrl = profileId
      ? `/api/progress/sync?profileId=${encodeURIComponent(profileId)}`
      : "/api/progress/sync";

    const response = await fetch(syncUrl, { cache: "no-store" });
    // Without the parent's consent there is nothing to send. Giving it starts a sync.
    if (response.status === 403) rememberSync(pending);
    if (response.status === 401 || response.status === 403 || response.status === 404) return;
    if (!response.ok) throw new Error("Progress unavailable");
    const remote: {
      profileId?: string;
      completed: Record<GameModuleId, number[]>;
      starsByModule: Record<GameModuleId, Record<number, number>>;
      validLevels?: Partial<Record<GameModuleId, number[]>>;
    } = await response.json();
    const targetProfileId = profileId ?? remote.profileId;
    if (profileId && remote.profileId && profileId !== remote.profileId) return;
    const storageKey = getStorageKey(targetProfileId);
    const previous = getSnapshotForKey(storageKey);
    let local = previous;
    const migrating = Boolean(targetProfileId && hasLegacy && claimLegacyProgress(targetProfileId));
    if (migrating) {
      local = { ...mergeSnapshots(local, legacy), lastCompletedWorld: local.lastCompletedWorld ?? legacy.lastCompletedWorld };
    }
    if (remote.validLevels) {
      validLevels = Object.fromEntries(Object.entries(remote.validLevels).map(([id, levels]) => [id, new Set(levels)]));
      local = keepValidLevels(local);
    }
    const merged = mergeSnapshots(local, remote);
    const hasProgress = previous !== EMPTY_SNAPSHOT || GAME_MODULE_IDS.some((id) => merged.completed[id].length > 0);
    const saved = hasProgress && writeSnapshot(merged, storageKey);
    if (targetProfileId && migrating && saved) {
      try {
        window.localStorage.setItem(MIGRATED_PROFILE_KEY, targetProfileId);
      } catch {
        // Reapplying the same results on a later sync is safe.
      }
    }
    if (!profileId && targetProfileId && activeProfileId && activeProfileId !== targetProfileId) syncRequested = true;

    // Local progress is the durable record of entries that the server has yet to confirm.
    const entries: Array<{ module: GameModuleId; levelNumber: number; stars: LevelStars }> = [];
    for (const moduleId of GAME_MODULE_IDS) {
      for (const levelNumber of local.completed[moduleId]) {
        const stars = local.starsByModule[moduleId][levelNumber] ?? 3;
        if (stars > (remote.starsByModule[moduleId]?.[levelNumber] ?? 0)) {
          entries.push({ module: moduleId, levelNumber, stars: stars === 1 || stars === 2 ? stars : 3 });
        }
      }
    }
    for (let offset = 0; offset < entries.length; offset += MAX_PROGRESS_SYNC_ENTRIES) {
      const upload = await fetch("/api/progress/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(targetProfileId ? { profileId: targetProfileId } : {}),
          entries: entries.slice(offset, offset + MAX_PROGRESS_SYNC_ENTRIES),
        }),
      });
      if (upload.status === 401 || upload.status === 403 || upload.status === 404) return;
      if (!upload.ok) throw new Error("Progress upload failed");
    }
    if (!profileId && targetProfileId && !getActiveChildProfile()) {
      const profilesResponse = await fetch("/api/profiles", { cache: "no-store" });
      if (profilesResponse.ok) {
        const { profiles } = await profilesResponse.json() as { profiles: ChildProfile[] };
        const fallbackProfile = profiles.find((profile) => profile.id === targetProfileId);
        if (fallbackProfile && !getActiveChildProfile()) setActiveChildProfile(fallbackProfile);
      }
    }
    rememberSync(pending);
    retryDelay = 2_000;
  } catch {
    retry = true;
  } finally {
    syncInFlight = false;
    if (retry && navigator.onLine && listeners.size > 0) {
      retryTimer = setTimeout(requestProgressSync, retryDelay);
      retryDelay = Math.min(retryDelay * 2, 60_000);
    } else if (!retry && syncRequested) {
      requestProgressSync();
    }
  }
}

/**
 * Offline-first local progress hook backed by localStorage and useSyncExternalStore,
 * with automatic background sync to /api/progress/sync when authenticated & online.
 */
export function useLocalProgress() {
  const progress = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    syncOnOpen();
    document.addEventListener("visibilitychange", syncWhenHidden);
    window.addEventListener("online", requestProgressSync);
    window.addEventListener("logiko:progress-sync", requestProgressSync);
    const syncAfterStorageChange = (event: StorageEvent) => {
      if (event.key === null || event.key === "logika_active_profile_v1") requestProgressSync();
    };
    window.addEventListener("storage", syncAfterStorageChange);
    return () => {
      document.removeEventListener("visibilitychange", syncWhenHidden);
      window.removeEventListener("online", requestProgressSync);
      window.removeEventListener("logiko:progress-sync", requestProgressSync);
      window.removeEventListener("storage", syncAfterStorageChange);
    };
  }, []);

  const recordLevelComplete = useCallback(
    (moduleId: GameModuleId, levelNumber: number, stars: LevelStars) => {
      const current = getSnapshot();
      const prevCompleted = current.completed[moduleId];
      const nextCompleted = prevCompleted.includes(levelNumber)
        ? prevCompleted
        : [...prevCompleted, levelNumber].sort((a, b) => a - b);

      const prevStars = current.starsByModule[moduleId][levelNumber] ?? 0;
      const nextStars = Math.max(prevStars, stars);

      writeSnapshot({
        lastCompletedWorld: moduleId,
        completed: {
          ...current.completed,
          [moduleId]: nextCompleted,
        },
        starsByModule: {
          ...current.starsByModule,
          [moduleId]: {
            ...current.starsByModule[moduleId],
            [levelNumber]: nextStars,
          },
        },
      });

      syncSoon();
    },
    []
  );

  const totalStars = sumTotalStars(progress);

  return {
    progress,
    totalStars,
    recordLevelComplete,
  };
}
