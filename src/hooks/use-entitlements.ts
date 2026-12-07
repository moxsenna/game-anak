"use client";

import { useCallback, useEffect, useState } from "react";
import type { PricingPlanId } from "@/lib/game-types";

export interface EntitlementState {
  authenticated: boolean;
  isPaidUnlocked: boolean;
  planType: PricingPlanId | null;
  isLoading: boolean;
  refresh: () => Promise<EntitlementSnapshot>;
}

export interface EntitlementSnapshot {
  authenticated: boolean;
  hasActiveEntitlement: boolean;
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

  const refresh = useCallback(async (): Promise<EntitlementSnapshot> => {
    try {
      const response = await fetch("/api/entitlements/me", {
        cache: "no-store",
      });
      if (!response.ok) {
        return DEFAULT_SNAPSHOT;
      }
      const data = (await response.json()) as EntitlementSnapshot;
      setState(data);
      return data;
    } catch {
      return DEFAULT_SNAPSHOT;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void fetch("/api/entitlements/me", { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<EntitlementSnapshot>) : DEFAULT_SNAPSHOT))
      .then((data) => {
        if (active) setState(data);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return {
    authenticated: state.authenticated,
    isPaidUnlocked: state.hasActiveEntitlement,
    planType: state.planType,
    isLoading,
    refresh,
  };
}
