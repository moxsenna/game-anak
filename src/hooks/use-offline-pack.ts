"use client";

import { useEffect, useSyncExternalStore } from "react";
import { getOfflinePackState, getServerOfflinePackState, openOfflinePack, subscribeOfflinePack } from "@/lib/offline-pack";

/** `isPaid` is undefined while the access is not known. */
export function useOfflinePack(isPaid: boolean | undefined) {
  useEffect(() => {
    if (isPaid !== undefined) void openOfflinePack(isPaid);
  }, [isPaid]);
  return useSyncExternalStore(subscribeOfflinePack, getOfflinePackState, getServerOfflinePackState);
}
