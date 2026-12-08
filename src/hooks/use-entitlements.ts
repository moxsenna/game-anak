"use client";

import { useCallback, useEffect, useState } from "react";
import type { PricingPlanId } from "@/lib/game-types";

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
}

const DEFAULT_SNAPSHOT: EntitlementSnapshot = {
  authenticated: false,
  hasActiveEntitlement: false,
  planType: null,
};

export function useEntitlements(): EntitlementState {
  const [state, setState] = useState<EntitlementSnapshot>(DEFAULT_SNAPSHOT);
  const [isLoading, setIsLoading] = useState(true);

  const [isUnavailable, setIsUnavailable] = useState(false);
  const refresh = useCallback(async (): Promise<EntitlementSnapshot> => {
    try {
      const response = await fetch("/api/entitlements/me", {
        cache: "no-store",
      });
      if (!response.ok) {
        setIsUnavailable(true);
        return { ...DEFAULT_SNAPSHOT, unavailable: true };
      }
      const data = (await response.json()) as EntitlementSnapshot;
      setState(data);
      setIsUnavailable(false);
      return data;
    } catch {
      setIsUnavailable(true);
      return { ...DEFAULT_SNAPSHOT, unavailable: true };
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refresh);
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
