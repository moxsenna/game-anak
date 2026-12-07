"use client";

import { useState } from "react";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { ParentAuthModal } from "@/components/game/parent-auth-modal";
import { ParentalGateModal } from "@/components/game/parental-gate-modal";
import { PaywallModal } from "@/components/game/paywall-modal";
import type { PricingPlanId } from "@/lib/game-types";

export interface PaidUnlockFlowProps {
  open: boolean;
  authenticated: boolean;
  onRefreshEntitlements: () => Promise<{ hasActiveEntitlement: boolean }>;
  onClose: () => void;
  marketingConsent?: boolean;
  onUnlocked?: () => void;
}

type FlowStep = "gate" | "auth" | "paywall";

/**
 * Orchestrates Parental Gate -> Parent Auth (if needed) -> PayCore QRIS Paywall.
 */
export function PaidUnlockFlow({
  open,
  authenticated,
  onRefreshEntitlements,
  onClose,
  onUnlocked,
  marketingConsent = false,
}: PaidUnlockFlowProps) {
  const audio = useGameAudio();
  const [step, setStep] = useState<FlowStep>("gate");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const handleClose = () => {
    setStep("gate");
    setCheckoutError(null);
    setIsSubmitting(false);
    onClose();
  };

  const handleCheckout = async (planType: PricingPlanId) => {
    setIsSubmitting(true);
    setCheckoutError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType, ...(marketingConsent && { marketingConsent }) }),
      });

      const payload = (await response.json()) as {
        checkoutUrl?: string | null;
        externalOrderId?: string;
        error?: string;
      };

      if (response.status === 401) {
        setStep("auth");
        return;
      }

      if (!response.ok) {
        setCheckoutError(
          payload.error || "Gagal membuat transaksi QRIS. Coba lagi ya."
        );
        return;
      }

      if (payload.checkoutUrl) {
        window.location.assign(payload.checkoutUrl);
        return;
      }

      if (payload.externalOrderId) {
        const returnUrl = new URL("/payment/return", window.location.origin);
        returnUrl.searchParams.set("external_order_id", payload.externalOrderId);
        window.location.assign(returnUrl);
      }
    } catch {
      setCheckoutError("Koneksi terganggu saat menghubungi server pembayaran.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <ParentalGateModal
        open={step === "gate"}
        onClose={handleClose}
        onWrongAnswer={() => audio.playError()}
        onVerified={() => {
          audio.playPlace();
          setStep(authenticated ? "paywall" : "auth");
        }}
      />

      <ParentAuthModal
        open={step === "auth"}
        onClose={handleClose}
        onAuthenticated={() => {
          void onRefreshEntitlements().then((snapshot) => {
            if (snapshot.hasActiveEntitlement) {
              audio.playWin();
              onUnlocked?.();
              handleClose();
            } else {
              audio.playTap();
              setStep("paywall");
            }
          });
        }}
      />

      <PaywallModal
        open={step === "paywall"}
        onClose={handleClose}
        isSubmitting={isSubmitting}
        onCheckout={(plan) => {
          audio.playTap();
          void handleCheckout(plan);
        }}
        helperNote={
          checkoutError ||
          "Pembayaran diproses aman melalui QRIS AppVibe PayCore. Akses terbuka otomatis setelah QRIS terkonfirmasi."
        }
      />
    </>
  );
}
