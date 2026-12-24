"use client";

import { useSyncExternalStore } from "react";
import { createProfileChoice } from "@/hooks/profile-choice";
import { getActiveChildProfile } from "@/hooks/use-child-profiles";
import { ageGroupFromAge, isAgeGroup, type AgeGroup } from "@/lib/age-group";

const choice = createProfileChoice<AgeGroup>("logika_age_group_v1", isAgeGroup);

function getSnapshot(): AgeGroup | null {
  const profile = getActiveChildProfile();
  if (!profile) return choice.read();
  const chosen = choice.read(profile.id);
  if (chosen) return chosen;
  // The automatic first profile has a placeholder age, so keep what the child picked before signing in.
  if (profile.id.startsWith("default-")) return choice.read();
  return ageGroupFromAge(profile.age);
}

export const setAgeGroup = choice.save;

/** The chosen age group, or null when nobody has picked one yet. */
export function useAgeGroup(): AgeGroup | null {
  return useSyncExternalStore(choice.subscribe, getSnapshot, () => null);
}
