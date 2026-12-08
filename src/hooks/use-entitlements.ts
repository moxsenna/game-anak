"use client";

import { useCallback, useEffect, useState } from "react";
import type { PricingPlanId } from "@/lib/game-types";

const ENTITLEMENT_CACHE_KEY = "logika_entitlement_cache_v1";
const OFFLINE_GRACE_MS = 30 * 24 * 60 * 60 * 1000;

export interface EntitlementState {
  authenticated: boolean;
  isPaidUnlocked: boolean;
  planType: PricingPlanId | null;
  isLoading: boolean;
  isUnavailable: boolean;
  refresh: () => Promise<EntitlementSnapshot>;
}

export interface EntitlementSnapshot {
  authenticated: boolean;
  hasActiveEntitlement: boolean;
  unavailable?: boolean;
  planType: PricingPlanId | null;
  validUntil?: string | null;
}

interface CachedEntitlement {
  planType: PricingPlanId;
  validUntil: string | null;
  cachedAt: number;
}

const DEFAULT_SNAPSHOT: EntitlementSnapshot = {
  authenticated: false,
  hasActiveEntitlement: false,
  planType: null,
  validUntil: null,
};

function readCachedEntitlement(): EntitlementSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(ENTITLEMENT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedEntitlement>;
    if (
      (parsed.planType !== "lifetime_49k" && parsed.planType !== "monthly_40k") ||
      typeof parsed.cachedAt !== "number"
    ) {
      return null;
    }
    const now = Date.now();
    if (now - parsed.cachedAt > OFFLINE_GRACE_MS) return null;
    if (parsed.validUntil) {
      const expiresAt = Date.parse(parsed.validUntil);
      if (Number.isNaN(expiresAt) || expiresAt <= now) return null;
    }
    return {
      authenticated: true,
      hasActiveEntitlement: true,
      planType: parsed.planType,
      validUntil: parsed.validUntil ?? null,
    };
  } catch {
    return null;
  }
}

function writeCachedEntitlement(snapshot: EntitlementSnapshot) {
  if (typeof window === "undefined") return;
  try {
    if (snapshot.authenticated && snapshot.hasActiveEntitlement && snapshot.planType) {
      const payload: CachedEntitlement = {
        planType: snapshot.planType,
        validUntil: snapshot.validUntil ?? null,
        cachedAt: Date.now(),
      };
      window.localStorage.setItem(ENTITLEMENT_CACHE_KEY, JSON.stringify(payload));
    } else {
      window.localStorage.removeItem(ENTITLEMENT_CACHE_KEY);
    }
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

export function useEntitlements(): EntitlementState {
  const [state, setState] = useState<EntitlementSnapshot>(DEFAULT_SNAPSHOT);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnavailable, setIsUnavailable] = useState(false);

  const refresh = useCallback(async (): Promise<EntitlementSnapshot> => {
    try {
      const response = await fetch("/api/entitlements/me", {
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Entitlement unavailable");
      const data = (await response.json()) as EntitlementSnapshot;
      setState(data);
      writeCachedEntitlement(data);
      setIsUnavailable(false);
      return data;
    } catch {
      const fallback = readCachedEntitlement() ?? DEFAULT_SNAPSHOT;
      setState(fallback);
      setIsUnavailable(true);
      return { ...fallback, unavailable: true };
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      const cached = readCachedEntitlement();
      if (cached) setState(cached);
      void refresh();
    });
    const retryOnline = () => { void refresh(); };
    window.addEventListener("online", retryOnline);
    return () => window.removeEventListener("online", retryOnline);
  }, [refresh]);

  return {
    authenticated: state.authenticated,
    isPaidUnlocked: state.hasActiveEntitlement,
    planType: state.planType,
    isLoading,
    isUnavailable,
    refresh,
  };
}
