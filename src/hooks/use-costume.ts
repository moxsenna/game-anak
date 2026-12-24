"use client";

import { useSyncExternalStore } from "react";
import { createProfileChoice } from "@/hooks/profile-choice";
import { getActiveChildProfile } from "@/hooks/use-child-profiles";
import { isCostumeId, type CostumeId } from "@/lib/kiko-rewards";

type CostumeChoice = CostumeId | "polos";

const choice = createProfileChoice<CostumeChoice>("logika_costume_v1",
  (value): value is CostumeChoice => value === "polos" || isCostumeId(value));

function getSnapshot(): CostumeId | null {
  const profile = getActiveChildProfile();
  const worn = choice.read(profile?.id) ?? (profile?.id.startsWith("default-") ? choice.read() : null);
  return worn === "polos" ? null : worn;
}

export const wearCostume = (costume: CostumeId | null) => choice.save(costume ?? "polos");

/** What Kiko is wearing, or null for his usual scarf. */
export function useCostume(): CostumeId | null {
  return useSyncExternalStore(choice.subscribe, getSnapshot, () => null);
}
