"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { GAME_MODULE_IDS, type GameModuleId, type LevelStars } from "@/lib/game-types";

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

let hasSyncedThisSession = false;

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
    if (hasSyncedThisSession || typeof navigator === "undefined" || !navigator.onLine) {
      return;
    }
    hasSyncedThisSession = true;

    void (async () => {
      try {
        const res = await fetch("/api/progress/sync", { cache: "no-store" });
        if (!res.ok) return;
        const remote = (await res.json()) as {
          completed: Record<GameModuleId, number[]>;
          starsByModule: Record<GameModuleId, Record<number, number>>;
        };
        const local = getSnapshot();
        const merged = mergeSnapshots(local, remote);
        writeSnapshot(merged);

        // Push any local completions that were missing on the server
        const toPush: Array<{
          module: GameModuleId;
          levelNumber: number;
          stars: LevelStars;
        }> = [];
        for (const mod of GAME_MODULE_IDS) {
          for (const lvl of local.completed[mod]) {
            const localStars = local.starsByModule[mod][lvl] ?? 3;
            const remoteStars = remote.starsByModule[mod]?.[lvl] ?? 0;
            if (localStars > remoteStars) {
              const clamped = (localStars === 1 || localStars === 2 ? localStars : 3) as LevelStars;
              toPush.push({ module: mod, levelNumber: lvl, stars: clamped });
            }
          }
        }
        if (toPush.length > 0) {
          await fetch("/api/progress/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ entries: toPush }),
          });
        }
      } catch {
        // Offline or unauthenticated; keep localStorage as source of truth.
      }
    })();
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

      if (typeof navigator !== "undefined" && navigator.onLine) {
        void fetch("/api/progress/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            entries: [{ module: moduleId, levelNumber, stars: nextStars }],
          }),
        }).catch(() => undefined);
      }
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
