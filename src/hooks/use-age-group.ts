"use client";

import { useSyncExternalStore } from "react";
import { getActiveChildProfile } from "@/hooks/use-child-profiles";
import { ageGroupFromAge, isAgeGroup, type AgeGroup } from "@/lib/age-group";

const STORAGE_KEY = "logika_age_group_v1";
const listeners = new Set<() => void>();
/** Keeps the choice for this visit when the browser blocks storage. */
const unsaved = new Map<string, AgeGroup>();

const storageKey = (profileId?: string) => profileId ? `${STORAGE_KEY}:${profileId}` : STORAGE_KEY;

function read(key: string): AgeGroup | null {
  const pending = unsaved.get(key);
  if (pending) return pending;
  try {
    const stored = window.localStorage.getItem(key);
    return isAgeGroup(stored) ? stored : null;
  } catch {
    return null;
  }
}

function getSnapshot(): AgeGroup | null {
  const profile = getActiveChildProfile();
  if (!profile) return read(storageKey());
  const chosen = read(storageKey(profile.id));
  if (chosen) return chosen;
  // The automatic first profile has a placeholder age, so keep what the child picked before signing in.
  if (profile.id.startsWith("default-")) return read(storageKey());
  return ageGroupFromAge(profile.age);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  window.addEventListener("logiko:profile-change", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
    window.removeEventListener("logiko:profile-change", listener);
  };
}

export function setAgeGroup(group: AgeGroup) {
  const key = storageKey(getActiveChildProfile()?.id);
  try {
    window.localStorage.setItem(key, group);
    unsaved.delete(key);
  } catch {
    unsaved.set(key, group);
  }
  listeners.forEach((listener) => listener());
}

/** The chosen age group, or null when nobody has picked one yet. */
export function useAgeGroup(): AgeGroup | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
