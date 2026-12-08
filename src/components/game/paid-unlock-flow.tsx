"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ModalDialog, TactileButton } from "@/components/ui";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { ParentAuthModal } from "@/components/game/parent-auth-modal";
import { ParentHandoffModal } from "@/components/game/parent-handoff-modal";
import { ParentPurchasePinModal } from "@/components/game/parent-purchase-pin-modal";
import { PaywallModal } from "@/components/game/paywall-modal";
import type { EntitlementSnapshot } from "@/hooks/use-entitlements";
import { isLifetimeOfferActive } from "@/hooks/use-lifetime-offer";
import type { PricingPlanId } from "@/lib/game-types";
import { LIFETIME_OFFER_EXPIRED } from "@/lib/lifetime-offer";

export interface PaidUnlockFlowProps {
  open: boolean;
  authenticated: boolean;
  accessUnavailable?: boolean;
  onRefreshEntitlements: () => Promise<EntitlementSnapshot>;
  onClose: () => void;
  marketingConsent?: boolean;
  initialPlan?: PricingPlanId;
  levelLabel?: string;
  onUnlocked?: () => void;
}

type FlowStep = "access" | "handoff" | "paywall" | "auth" | "pin";
type CheckoutReply = {
  error?: string;
  code?: string;
  hasPin?: boolean;
  proof?: string;
  checkoutUrl?: string | null;
  externalOrderId?: string;
};

const AUTHORIZATION_URL = "/api/checkout/authorization";
const CHECKOUT_ERROR = "QRIS belum bisa disiapkan. Coba lagi sebentar.";
const AUTHORIZATION_ERROR = "Konfirmasi orang tua belum berhasil. Coba lagi.";

async function readReply(response: Response): Promise<CheckoutReply | null> {
  return await response.json().catch(() => null);
}

function post(url: string, body: object, signal: AbortSignal) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
}

export function PaidUnlockFlow({ open, ...props }: PaidUnlockFlowProps) {
  return open ? <UnlockDialog {...props} /> : null;
}

function UnlockDialog({
  authenticated,
  accessUnavailable = false,
  onRefreshEntitlements,
  onClose,
  onUnlocked,
  marketingConsent = false,
  initialPlan = "lifetime_49k",
  levelLabel,
}: Omit<PaidUnlockFlowProps, "open">) {
  const audio = useGameAudio();
  const [step, setStep] = useState<FlowStep>(levelLabel ? "handoff" : accessUnavailable ? "access" : authenticated ? "paywall" : "auth");
  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const active = useRef(false);
  const opener = useRef<HTMLElement | null>(null);
  const checkoutRequest = useRef<AbortController | null>(null);
  const parentProof = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!opener.current && document.activeElement instanceof HTMLElement) {
      opener.current = document.activeElement;
    }
    active.current = true;
    return () => {
      active.current = false;
      checkoutRequest.current?.abort();
    };
  }, []);

  function close() {
    active.current = false;
    checkoutRequest.current?.abort();
    parentProof.current = null;
    onClose();
    requestAnimationFrame(() => {
      if (document.activeElement !== document.body) return;
      const fallback = document.querySelector<HTMLElement>("[aria-label=\"Buka akses " + levelLabel + "\"]")
        ?? document.querySelector<HTMLElement>('[aria-current="step"]');
      const trigger = opener.current?.isConnected && opener.current !== document.body ? opener.current : fallback;
      trigger?.focus({ preventScroll: true });
    });
  }

  function requestSignIn() {
    parentProof.current = null;
    setSessionExpired(true);
    setCheckoutError(null);
    setStep("auth");
  }

  async function handleAuthenticated(password: string) {
    const snapshot = await onRefreshEntitlements();
    if (!active.current) return;
    if (!snapshot.authenticated) return "Status akses belum bisa diperiksa. Coba lagi.";
    if (snapshot.hasActiveEntitlement) {
      audio.playWin();
      onUnlocked?.();
      close();
      return;
    }

    const request = new AbortController();
    checkoutRequest.current = request;
    try {
      const response = await post(AUTHORIZATION_URL, { password }, request.signal);
      const payload = await readReply(response);
      if (!active.current) return;
      if (!response.ok || !payload?.proof) return payload?.error || AUTHORIZATION_ERROR;
      parentProof.current = payload.proof;
      audio.playTap();
      setSessionExpired(false);
      setStep("paywall");
    } finally {
      checkoutRequest.current = null;
    }
  }

  async function submitPayment(planType: PricingPlanId, pin?: string) {
    if (checkoutRequest.current) return;
    if (planType === "lifetime_49k" && !isLifetimeOfferActive()) {
      setStep("paywall");
      setCheckoutError(LIFETIME_OFFER_EXPIRED);
      return;
    }
    setSelectedPlan(planType);
    setCheckoutError(null);
    audio.playTap();
    if (!authenticated || sessionExpired) {
      setStep("auth");
      return;
    }

    const request = new AbortController();
    checkoutRequest.current = request;
    setIsSubmitting(true);
    let navigating = false;
    try {
      if (!pin && !parentProof.current) {
        const response = await fetch(AUTHORIZATION_URL, { signal: request.signal, cache: "no-store" });
        if (request.signal.aborted) return;
        if (response.status === 401) return requestSignIn();

        const payload = await readReply(response);
        if (request.signal.aborted) return;
        if (!response.ok || typeof payload?.hasPin !== "boolean") {
          setCheckoutError(payload?.error || AUTHORIZATION_ERROR);
          return;
        }
        setHasPin(payload.hasPin);
        setStep("pin");
        return;
      }

      const response = await post("/api/checkout", {
        planType,
        ...(pin ? { parentPin: pin } : { parentProof: parentProof.current }),
        ...(marketingConsent && { marketingConsent }),
      }, request.signal);
      if (request.signal.aborted) return;
      if (response.status === 401) return requestSignIn();

      const payload = await readReply(response);
      if (request.signal.aborted) return;
      if (payload?.code === "PARENT_CONFIRMATION_REQUIRED") {
        parentProof.current = null;
        setStep("paywall");
        setCheckoutError("Konfirmasi orang tua diperlukan. Pilih Bayar untuk melanjutkan.");
        return;
      }
      if (payload?.code === "LIFETIME_OFFER_UNAVAILABLE") {
        setStep("paywall");
        setCheckoutError(payload.error || LIFETIME_OFFER_EXPIRED);
        return;
      }
      if (!response.ok) {
        setCheckoutError(payload?.error || CHECKOUT_ERROR);
        return;
      }
      if (payload?.checkoutUrl) {
        window.location.assign(payload.checkoutUrl);
      } else if (payload?.externalOrderId) {
        const returnUrl = new URL("/payment/return", window.location.origin);
        returnUrl.searchParams.set("external_order_id", payload.externalOrderId);
        window.location.assign(returnUrl);
      } else {
        setCheckoutError(CHECKOUT_ERROR);
        return;
      }
      parentProof.current = null;
      navigating = true;
    } catch {
      if (!request.signal.aborted) {
        setCheckoutError("Koneksi terputus. Periksa koneksi, lalu coba lagi.");
      }
    } finally {
      if (!request.signal.aborted && !navigating) {
        checkoutRequest.current = null;
        setIsSubmitting(false);
      }
    }
  }

  async function savePin(pin: string, password: string) {
    if (checkoutRequest.current) return;
    const request = new AbortController();
    checkoutRequest.current = request;
    setIsSubmitting(true);
    setCheckoutError(null);
    try {
      const response = await post(AUTHORIZATION_URL, { password, newPin: pin }, request.signal);
      if (request.signal.aborted) return;
      if (response.status === 401) return requestSignIn();

      const payload = await readReply(response);
      if (request.signal.aborted) return;
      if (!response.ok || !payload?.proof) {
        setCheckoutError(payload?.error || AUTHORIZATION_ERROR);
        return;
      }
      parentProof.current = payload.proof;
      setStep("paywall");
    } catch {
      if (!request.signal.aborted) setCheckoutError(AUTHORIZATION_ERROR);
    } finally {
      if (!request.signal.aborted) {
        checkoutRequest.current = null;
        setIsSubmitting(false);
      }
    }
  }

  if (step === "access") {
    return (
      <ModalDialog open onClose={close} title="Akses belum bisa diperiksa" subtitle="Periksa koneksi, lalu coba lagi.">
        <TactileButton fullWidth disabled={isSubmitting} onClick={async () => {
          setIsSubmitting(true);
          const snapshot = await onRefreshEntitlements();
          if (!active.current) return;
          setIsSubmitting(false);
          if (snapshot.unavailable) return;
          if (snapshot.hasActiveEntitlement) {
            onUnlocked?.();
            close();
          } else {
            setStep(snapshot.authenticated ? "paywall" : "auth");
          }
        }}>{isSubmitting ? "Memeriksa akses…" : "Periksa lagi"}</TactileButton>
      </ModalDialog>
    );
  }

  if (step === "handoff") {
    return (
      <ParentHandoffModal
        open
        levelLabel={levelLabel}
        onClose={close}
        onContinue={() => {
          audio.playTap();
          setStep(accessUnavailable ? "access" : authenticated && !sessionExpired ? "paywall" : "auth");
        }}
      />
    );
  }

  if (step === "auth") {
    return (
      <ParentAuthModal
        open
        onClose={close}
        onBack={sessionExpired ? () => setStep("paywall") : undefined}
        onAuthenticated={handleAuthenticated}
        subtitle={sessionExpired
          ? "Sesi Anda habis. Masuk kembali untuk melanjutkan dengan paket yang sama."
          : "Masuk atau daftar akun orang tua untuk mengelola akses Logiko."}
      />
    );
  }

  if (step === "pin") {
    return (
      <ParentPurchasePinModal
        hasPin={hasPin}
        plan={selectedPlan}
        pending={isSubmitting}
        error={checkoutError}
        onClearError={() => setCheckoutError(null)}
        onClose={close}
        onBack={() => {
          setCheckoutError(null);
          setStep("paywall");
        }}
        onPay={(pin) => void submitPayment(selectedPlan, pin)}
        onSave={(pin, password) => void savePin(pin, password)}
      />
    );
  }

  return (
    <PaywallModal
      open
      initialPlan={selectedPlan}
      levelLabel={levelLabel}
      onClose={close}
      isSubmitting={isSubmitting}
      requiresSignIn={!authenticated || sessionExpired}
      onCheckout={(plan) => void submitPayment(plan)}
      error={checkoutError}
    />
  );
}
