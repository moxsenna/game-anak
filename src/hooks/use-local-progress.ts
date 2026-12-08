"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { GAME_MODULE_IDS, MAX_PROGRESS_SYNC_ENTRIES, type GameModuleId, type LevelStars } from "@/lib/game-types";

const STORAGE_KEY = "logika_anak_progress_v1";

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

let cachedRaw: string | null = null;
let cachedSnapshot: LocalProgressSnapshot = EMPTY_SNAPSHOT;
const listeners = new Set<() => void>();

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

function getSnapshot(): LocalProgressSnapshot {
  if (typeof window === "undefined") return EMPTY_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedSnapshot = parseProgress(raw);
    }
    return cachedSnapshot;
  } catch {
    return EMPTY_SNAPSHOT;
  }
}

function getServerSnapshot(): LocalProgressSnapshot {
  return EMPTY_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function writeSnapshot(next: LocalProgressSnapshot) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedSnapshot = next;
    listeners.forEach((listener) => listener());
  } catch {
    // Ignore storage quota errors in private mode.
  }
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

let syncInFlight = false;
let syncRequested = false;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let retryDelay = 2_000;

function requestProgressSync() {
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
  try {
    const response = await fetch("/api/progress/sync", { cache: "no-store" });
    if (response.status === 401 || response.status === 403) return;
    if (!response.ok) throw new Error("Progress unavailable");
    const remote: Pick<LocalProgressSnapshot, "completed" | "starsByModule"> = await response.json();
    const local = getSnapshot();
    writeSnapshot(mergeSnapshots(local, remote));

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
        body: JSON.stringify({ entries: entries.slice(offset, offset + MAX_PROGRESS_SYNC_ENTRIES) }),
      });
      if (upload.status === 401 || upload.status === 403) return;
      if (!upload.ok) throw new Error("Progress upload failed");
    }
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
    requestProgressSync();
    window.addEventListener("online", requestProgressSync);
    window.addEventListener("logiko:progress-sync", requestProgressSync);
    return () => {
      window.removeEventListener("online", requestProgressSync);
      window.removeEventListener("logiko:progress-sync", requestProgressSync);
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

      requestProgressSync();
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
