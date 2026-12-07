"use client";

import { useState } from "react";
import { BadgePill, ModalDialog, TactileButton } from "@/components/ui";
import type { PricingPlanId } from "@/lib/game-types";

export interface PaywallModalProps {
  open: boolean;
  onClose: () => void;
  onCheckout: (plan: PricingPlanId) => void;
  isSubmitting?: boolean;
  helperNote?: string;
}

/**
 * Decoy-pricing paywall modal comparing Rp40.000/mo vs Rp49.000 lifetime unlock.
 */
export function PaywallModal({
  open,
  onClose,
  onCheckout,
  isSubmitting = false,
  helperNote,
}: PaywallModalProps) {
  const [selectedPlan, setSelectedPlan] =
    useState<PricingPlanId>("lifetime_49k");

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      bannerText="BUKA SEMUA DUNIA"
      bannerTone="indigo"
      maxWidthClass="max-w-[420px]"
      title="Akses Penuh Logika Anak"
      subtitle="Anak suka mainnya? Buka semua level di enam dunia Logiko."
    >
      <div className="-mt-2 mb-3 flex justify-center">
        <BadgePill tone="emerald">PERMAINAN BEBAS IKLAN</BadgePill>
      </div>

      <div className="my-4 flex flex-col gap-3 text-left">
        {/* Decoy plan */}
        <button
          type="button"
          onClick={() => setSelectedPlan("monthly_40k")}
          className={[
            "w-full cursor-pointer rounded-[18px] border-2 p-3.5 text-left transition-all",
            selectedPlan === "monthly_40k"
              ? "border-slate-500 bg-slate-50 ring-2 ring-slate-400"
              : "border-[var(--border)] bg-slate-50/85 opacity-85",
          ].join(" ")}
        >
          <div className="flex items-center justify-between gap-2 font-extrabold text-[var(--text)]">
            <span>Paket Bulanan</span>
            <span className="font-display text-xl text-[var(--muted)]">
              Rp40.000<small className="text-xs font-bold">/bln</small>
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
            Akses 30 hari, tanpa tagihan otomatis.
          </p>
        </button>

        {/* Recommended lifetime plan */}
        <button
          type="button"
          onClick={() => setSelectedPlan("lifetime_49k")}
          className={[
            "relative w-full cursor-pointer rounded-[18px] border-[3px] p-3.5 text-left transition-all",
            selectedPlan === "lifetime_49k"
              ? "border-[var(--primary)] bg-indigo-50/90 shadow-[0_6px_16px_rgba(79,70,229,0.16)] ring-2 ring-[var(--primary)]"
              : "border-indigo-300 bg-indigo-50/50",
          ].join(" ")}
        >
          <span className="absolute -top-3 right-3.5 rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-extrabold tracking-wide text-[var(--accent-ink)]">
            PALING HEMAT • 1x BAYAR
          </span>

          <div className="flex items-center justify-between gap-2 font-extrabold text-[var(--text)]">
            <span>Akses Penuh Selamanya</span>
            <span className="font-display text-xl text-[var(--primary)]">
              Rp49.000
            </span>
          </div>

          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs font-semibold leading-relaxed text-slate-700">
            <li>
              Tambah Rp9.000 saja, <strong>aktif selamanya</strong> tanpa iuran
              bulanan
            </li>
            <li>
              Hingga 3 profil anak di satu akun
            </li>
            <li>Sinkronisasi progres &amp; bintang antar perangkat</li>
          </ul>
        </button>
      </div>

      <TactileButton
        variant="primary"
        fullWidth
        disabled={isSubmitting}
        onClick={() => onCheckout(selectedPlan)}
      >
        {isSubmitting
          ? "Memproses..."
          : "Buka Akses Sekarang (QRIS)"}
      </TactileButton>

      {helperNote ? (
        <p className="mt-2.5 text-xs font-semibold text-[var(--muted)]">
          {helperNote}
        </p>
      ) : null}
    </ModalDialog>
  );
}
