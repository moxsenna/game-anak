import { getActiveChildProfile } from "@/hooks/use-child-profiles";

/** A small choice saved on this device, separately for each child profile. */
export function createProfileChoice<T extends string>(baseKey: string, isValid: (value: string | null) => value is T) {
  const listeners = new Set<() => void>();
  /** Keeps the choice for this visit when the browser blocks storage. */
  const unsaved = new Map<string, T>();
  const storageKey = (profileId?: string) => profileId ? `${baseKey}:${profileId}` : baseKey;

  return {
    read(profileId?: string): T | null {
      const key = storageKey(profileId);
      const pending = unsaved.get(key);
      if (pending) return pending;
      try {
        const stored = window.localStorage.getItem(key);
        return isValid(stored) ? stored : null;
      } catch {
        return null;
      }
    },
    /** Saves for the active profile, for another one, or with null for the signed-out player. */
    save(value: T, profileId: string | null | undefined = getActiveChildProfile()?.id) {
      const key = storageKey(profileId ?? undefined);
      try {
        window.localStorage.setItem(key, value);
        unsaved.delete(key);
      } catch {
        unsaved.set(key, value);
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      window.addEventListener("logiko:profile-change", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
        window.removeEventListener("logiko:profile-change", listener);
      };
    },
  };
}
