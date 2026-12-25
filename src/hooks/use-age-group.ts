"use client";

import { useSyncExternalStore } from "react";
import { createProfileChoice } from "@/hooks/profile-choice";
import { getActiveChildProfile } from "@/hooks/use-child-profiles";
import { ageGroupFromAge, isAgeGroup, type AgeGroup } from "@/lib/age-group";
import { DEFAULT_AGE_GROUP } from "@/lib/level-tuning";

const choice = createProfileChoice<AgeGroup>("logika_age_group_v1", isAgeGroup);

/** The profile that every account starts with. Its age is a placeholder nobody chose. */
const isDefaultProfile = (id: string | undefined) => id?.startsWith("default-") ?? false;

/** Order: the choice made in this profile, then the profile's own age. Nobody asked yet gives null. */
export function getAgeGroup(): AgeGroup | null {
  const profile = getActiveChildProfile();
  if (!profile) return choice.read();
  const chosen = choice.read(profile.id);
  if (chosen) return chosen;
  // Keep what the child picked before a parent signed in.
  return isDefaultProfile(profile.id) ? choice.read() : ageGroupFromAge(profile.age);
}

export function setAgeGroup(value: AgeGroup) {
  choice.save(value);
  // The first profile and the signed-out player are the same child, also after signing out.
  if (isDefaultProfile(getActiveChildProfile()?.id)) choice.save(value, null);
}

/** The chosen age group, or null when nobody has picked one yet. */
export function useAgeGroup(): AgeGroup | null {
  return useSyncExternalStore(choice.subscribe, getAgeGroup, () => null);
}

/** The age group to play with. */
export function usePlayingAge(): AgeGroup {
  return useAgeGroup() ?? DEFAULT_AGE_GROUP;
}
