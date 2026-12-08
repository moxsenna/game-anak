"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { LifetimeCountdown } from "@/components/marketing/lifetime-offer";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { useLifetimeOffer } from "@/hooks/use-lifetime-offer";
import type { PricingPlanId } from "@/lib/game-types";
import { LIFETIME_OFFER_EXPIRED } from "@/lib/lifetime-offer";
import { formatRupiah, PRICING_PLANS } from "@/lib/pricing-plans";

const PLAN_IDS = ["lifetime_49k", "monthly_40k"] as const;

export interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  onCheckout: (plan: PricingPlanId) => void;
  requiresSignIn?: boolean;
  isSubmitting?: boolean;
  initialPlan?: PricingPlanId;
  levelLabel?: string;
  error?: string | null;
  helperNote?: string;
}

export function PaywallModal({
  open,
  onClose,
  onCheckout,
  requiresSignIn = false,
  isSubmitting = false,
  initialPlan = "lifetime_49k",
  levelLabel,
  error,
  helperNote,
}: PaywallModalProps) {
  const groupName = useId();
  const [preferredPlan, setSelectedPlan] = useState<PricingPlanId>(initialPlan);
  const offer = useLifetimeOffer(open);
  const showLifetime = offer.status === "active";
  const selectedPlan = showLifetime ? preferredPlan : "monthly_40k";
  const total = formatRupiah(PRICING_PLANS[selectedPlan].amount);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      closeOnBackdrop={!isSubmitting}
      align="left"
      maxWidthClass="max-w-[440px]"
      title="Buka semua level Logiko"
      subtitle={levelLabel ? `${levelLabel} terbuka dengan salah satu paket di bawah.` : "Akses penuh untuk semua dunia Logiko."}
    >
      <p className="mb-3 text-sm font-semibold text-emerald-950">
        Semua level bebas iklan. Hingga 3 profil anak dengan sinkronisasi progres opsional.
      </p>

      <form onSubmit={(event) => {
        event.preventDefault();
        onCheckout(selectedPlan);
      }}>
        <fieldset disabled={isSubmitting} className="space-y-2">
          <legend className="mb-2 text-sm font-extrabold text-emerald-950">Pilih durasi akses</legend>
          {showLifetime && <LifetimeCountdown remaining={offer.remaining} />}
          {offer.status === "expired" && <p role="status" className="text-xs font-bold text-emerald-950">{LIFETIME_OFFER_EXPIRED}</p>}
          {offer.status === "unavailable" && <p role="status" className="text-xs font-bold text-emerald-950">Penawaran Lifetime belum bisa diperiksa.</p>}
          {PLAN_IDS.filter((id) => showLifetime || id === "monthly_40k").map((id) => {
            const plan = PRICING_PLANS[id];
            return (
              <label key={id} className="relative block cursor-pointer has-disabled:cursor-wait">
                <input
                  type="radio"
                  name={groupName}
                  value={id}
                  checked={selectedPlan === id}
                  onChange={() => setSelectedPlan(id)}
                  className="peer sr-only"
                />
                <span className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-0.5 rounded-xl border-2 border-[#d5dcc9] bg-white px-3 py-2.5 hover:border-emerald-600 peer-checked:border-emerald-800 peer-checked:bg-[#eaf0d9] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-800">
                  <span className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                    <span aria-hidden="true" className={`size-4 shrink-0 rounded-full ${selectedPlan === id ? "border-[5px] border-emerald-800 bg-white" : "border border-emerald-700 bg-white"}`} />
                    {plan.title}
                  </span>
                  <span className="grid justify-items-end font-display text-lg font-semibold text-emerald-950 tabular-nums">
                    {plan.referenceAmount && <s className="text-xs text-emerald-800"><span className="sr-only">Harga acuan </span>{formatRupiah(plan.referenceAmount)}</s>}
                    {formatRupiah(plan.amount)}
                  </span>
                  <span className="col-span-2 pl-6 text-xs font-semibold text-emerald-900">{plan.terms}</span>
                  <span role="list" className="col-span-2 grid gap-0.5 pt-1 pl-9 text-xs leading-snug text-emerald-900">
                    {plan.benefits.map((benefit) => <span role="listitem" className="list-item list-disc" key={benefit}>{benefit}</span>)}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>

        {error && (
          <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-bold text-rose-900">
            {error}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-emerald-900/15 pt-3 text-sm font-bold text-emerald-950">
          <span>Total pembayaran</span>
          <span className="font-display text-xl font-semibold tabular-nums" aria-live="polite">{total}</span>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-amber-300 px-3 py-2 text-center font-extrabold text-[#273c2b] hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900 disabled:cursor-wait disabled:bg-amber-100"
        >
          {isSubmitting ? "Menyiapkan QRIS…" : requiresSignIn ? "Masuk untuk lanjut" : `Bayar ${total} dengan QRIS`}
        </button>
      </form>

      <p className="mt-2 text-xs leading-relaxed font-semibold text-emerald-900">
        {helperNote ?? (requiresSignIn
          ? "Bayar via QRIS. Sudah punya akses? Gunakan akun yang dipakai saat membeli."
          : "QRIS diproses oleh AppVibe PayCore. Akses aktif setelah pembayaran terkonfirmasi.")}
      </p>
      {!helperNote && (
        <p className="mt-1 flex flex-wrap gap-x-4 text-xs font-bold text-emerald-900">
          <Link href="/terms" target="_blank" className="inline-flex min-h-8 items-center underline underline-offset-3">Ketentuan pembelian</Link>
          <Link href="/refund" target="_blank" className="inline-flex min-h-8 items-center underline underline-offset-3">Pengembalian dana</Link>
        </p>
      )}
    </ModalDialog>
  );
}
