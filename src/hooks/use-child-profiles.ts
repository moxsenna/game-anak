"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export interface ChildProfile {
  id: string;
  parentUserId: string;
  nickname: string;
  avatarId: string;
  age: number;
  createdAt: string;
}

export const CHILD_AVATARS = [
  { id: "kiko", label: "Kiko", icon: "🦌" },
  { id: "owl", label: "Burung Hantu", icon: "🦉" },
  { id: "cat", label: "Kucing", icon: "🐱" },
  { id: "rabbit", label: "Kelinci", icon: "🐰" },
  { id: "bear", label: "Beruang", icon: "🐻" },
  { id: "fox", label: "Rubah", icon: "🦊" },
] as const;

export function getChildAvatarIcon(avatarId?: string | null): string {
  return CHILD_AVATARS.find((item) => item.id === avatarId)?.icon ?? "🦌";
}

const ACTIVE_PROFILE_KEY = "logika_active_profile_v1";
/** When the server last confirmed the active profile. */
const PROFILE_CHECK_KEY = "logika_profile_check_v1";
const profileListeners = new Set<() => void>();
let cachedRawProfile: string | null = null;
let cachedProfile: ChildProfile | null = null;

function parseStoredProfile(raw: string | null): ChildProfile | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ChildProfile>;
    if (
      typeof parsed.id === "string" &&
      parsed.id.length > 0 &&
      typeof parsed.nickname === "string"
    ) {
      return {
        id: parsed.id,
        parentUserId: typeof parsed.parentUserId === "string" ? parsed.parentUserId : "",
        nickname: parsed.nickname,
        avatarId: typeof parsed.avatarId === "string" ? parsed.avatarId : "kiko",
        age: typeof parsed.age === "number" ? parsed.age : 7,
        createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : "",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getActiveChildProfile(): ChildProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ACTIVE_PROFILE_KEY);
    if (raw !== cachedRawProfile) {
      cachedRawProfile = raw;
      cachedProfile = parseStoredProfile(raw);
    }
    return cachedProfile;
  } catch {
    return null;
  }
}

export function setActiveChildProfile(profile: ChildProfile | null) {
  if (typeof window === "undefined") return;
  try {
    if (profile) {
      const raw = JSON.stringify(profile);
      window.localStorage.setItem(ACTIVE_PROFILE_KEY, raw);
      cachedRawProfile = raw;
      cachedProfile = profile;
    } else {
      window.localStorage.removeItem(ACTIVE_PROFILE_KEY);
      cachedRawProfile = null;
      cachedProfile = null;
    }
    profileListeners.forEach((listener) => listener());
    window.dispatchEvent(new Event("logiko:profile-change"));
    window.dispatchEvent(new Event("logiko:progress-sync"));
  } catch {
    // Ignore storage errors in private mode.
  }
}

function subscribeActiveProfile(callback: () => void): () => void {
  profileListeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === ACTIVE_PROFILE_KEY || event.key === null) callback();
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    profileListeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerProfile(): ChildProfile | null {
  return null;
}

function rememberProfileCheck() {
  try {
    window.localStorage.setItem(PROFILE_CHECK_KEY, JSON.stringify({ id: getActiveChildProfile()?.id ?? null, at: Date.now() }));
  } catch {
    // The profile is only checked again sooner.
  }
}

function wasProfileChecked(maxAgeMs: number): boolean {
  try {
    const check = JSON.parse(window.localStorage.getItem(PROFILE_CHECK_KEY) ?? "null") as { id: string | null; at: number } | null;
    return check !== null && check.id === (getActiveChildProfile()?.id ?? null) && Math.abs(Date.now() - check.at) < maxAgeMs;
  } catch {
    return false;
  }
}

/** With `maxAgeMs` the list stays empty until `refresh` when the active profile was confirmed that recently. */
export function useChildProfiles(enabled = true, maxAgeMs = 0) {
  const activeProfile = useSyncExternalStore(
    subscribeActiveProfile,
    getActiveChildProfile,
    getServerProfile
  );
  const [profiles, setProfiles] = useState<ChildProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [consentRequired, setConsentRequired] = useState(false);
  const [unauthenticated, setUnauthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/profiles", { cache: "no-store", signal });
      if (signal?.aborted) return;
      if (response.status === 401) {
        setUnauthenticated(true);
        setConsentRequired(false);
        setProfiles([]);
        if (getActiveChildProfile() !== null) {
          setActiveChildProfile(null);
        }
        return;
      }
      if (response.status === 403) {
        setUnauthenticated(false);
        setConsentRequired(true);
        setProfiles([]);
        rememberProfileCheck();
        return;
      }
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Daftar profil belum bisa dimuat.");
        return;
      }

      const data = (await response.json()) as { profiles: ChildProfile[] };
      if (signal?.aborted) return;
      setUnauthenticated(false);
      setConsentRequired(false);
      setProfiles(data.profiles);

      const current = getActiveChildProfile();
      const matched = current
        ? data.profiles.find((p) => p.id === current.id)
        : undefined;
      if (matched) {
        if (
          matched.nickname !== current?.nickname ||
          matched.avatarId !== current?.avatarId ||
          matched.age !== current?.age
        ) {
          setActiveChildProfile(matched);
        }
      } else {
        const next = data.profiles[0] ?? null;
        if (current || next) setActiveChildProfile(next);
      }
      rememberProfileCheck();
    } catch {
      if (!signal?.aborted) setError("Koneksi terputus. Profil belum bisa dimuat.");
    } finally {
      if (!signal?.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled || (maxAgeMs > 0 && wasProfileChecked(maxAgeMs))) return;
    const controller = new AbortController();
    queueMicrotask(() => {
      if (!controller.signal.aborted) void refresh(controller.signal);
    });
    return () => controller.abort();
  }, [enabled, maxAgeMs, refresh]);

  const selectProfile = useCallback((profile: ChildProfile) => {
    setActiveChildProfile(profile);
  }, []);

  const createProfile = useCallback(
    async (input: { nickname: string; avatarId: string; age: number }) => {
      setError(null);
      const response = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const payload = (await response.json().catch(() => null)) as {
        profile?: ChildProfile;
        error?: string;
      } | null;
      if (!response.ok || !payload?.profile) {
        const message = payload?.error ?? "Profil anak belum bisa ditambahkan.";
        setError(message);
        return { ok: false as const, error: message };
      }
      const created = payload.profile;
      setProfiles((prev) => [...prev, created]);
      setActiveChildProfile(created);
      return { ok: true as const, profile: created };
    },
    []
  );

  const deleteProfile = useCallback(
    async (profileId: string) => {
      setError(null);
      const response = await fetch(
        `/api/profiles?id=${encodeURIComponent(profileId)}`,
        { method: "DELETE" }
      );
      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;
      if (!response.ok) {
        const message = payload?.error ?? "Profil anak belum bisa dihapus.";
        setError(message);
        return { ok: false as const, error: message };
      }
      const remaining = profiles.filter((item) => item.id !== profileId);
      setProfiles(remaining);
      if (getActiveChildProfile()?.id === profileId) {
        setActiveChildProfile(remaining[0] ?? null);
      }
      return { ok: true as const };
    },
    [profiles]
  );

  return {
    profiles,
    activeProfile,
    isLoading,
    consentRequired,
    unauthenticated,
    error,
    refresh,
    selectProfile,
    createProfile,
    deleteProfile,
  };
}
