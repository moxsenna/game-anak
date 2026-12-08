"use client";

import { useState } from "react";
import { PaidUnlockFlow } from "@/components/game/paid-unlock-flow";
import type { PricingPlanId } from "@/lib/game-types";
import { useEntitlements } from "@/hooks/use-entitlements";
import { ChildDataConsent } from "./child-data-consent";
import { MetaConsent } from "./meta-consent";
import { parentButton } from "./parent-page";

export function ParentCheckout({ pixelId, initialPlan }: { pixelId?: string; initialPlan?: PricingPlanId }) {
  const [open, setOpen] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const { authenticated, isLoading, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();

  return (
    <>
      {isPaidUnlocked ? (
        // Start a new document so the checkout pixel stays off the game page.
        // eslint-disable-next-line @next/next/no-html-link-for-pages
        <a href="/play" className={parentButton}>Akses aktif · Mulai bermain</a>
      ) : (
        <button type="button" className={parentButton} onClick={() => setOpen(true)} disabled={isLoading}>
          {isLoading ? "Memeriksa akses…" : isUnavailable ? "Periksa kembali akses" : initialPlan ? "Lanjut dengan paket pilihan" : "Pilih paket akses"}
        </button>
      )}
      {authenticated && <ChildDataConsent />}
      <MetaConsent pixelId={pixelId} onChange={setMarketingConsent} />
      <PaidUnlockFlow
        open={open}
        authenticated={authenticated}
        accessUnavailable={isUnavailable}
        onRefreshEntitlements={refresh}
        onClose={() => setOpen(false)}
        marketingConsent={marketingConsent}
        initialPlan={initialPlan}
      />
    </>
  );
}
