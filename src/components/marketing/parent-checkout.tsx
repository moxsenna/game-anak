"use client";

import { useState } from "react";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import { useEntitlements } from "@/hooks/use-entitlements";
import { ChildDataConsent } from "./child-data-consent";
import { MetaConsent } from "./meta-consent";
import { parentButton } from "./parent-page";

export function ParentCheckout({ pixelId }: { pixelId?: string }) {
  const [open, setOpen] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const { authenticated, isLoading, isPaidUnlocked, refresh } = useEntitlements();

  return (
    <>
      {isPaidUnlocked ? (
        <a href="/play" className={parentButton}>Akses aktif · Mulai bermain</a>
      ) : (
        <button type="button" className={parentButton} onClick={() => setOpen(true)} disabled={isLoading}>
          {authenticated ? "Pilih paket dan bayar" : "Masuk untuk membeli"}
        </button>
      )}
      {authenticated && <ChildDataConsent />}
      <MetaConsent pixelId={pixelId} onChange={setMarketingConsent} />
      <PaidUnlockFlow
        open={open}
        authenticated={authenticated}
        onRefreshEntitlements={refresh}
        onClose={() => setOpen(false)}
        marketingConsent={marketingConsent}
      />
    </>
  );
}
