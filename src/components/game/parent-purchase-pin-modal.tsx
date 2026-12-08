"use client";

import { useState, type FormEvent } from "react";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { isParentPin } from "@/lib/checkout-input";
import type { PricingPlanId } from "@/lib/game-types";
import { formatRupiah, PRICING_PLANS } from "@/lib/pricing-plans";

const INPUT_CLASS = "min-h-12 w-full rounded-xl border border-emerald-900/30 bg-white px-3 text-base text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-800";

interface ParentPurchasePinModalProps {
  hasPin: boolean;
  plan: PricingPlanId;
  pending: boolean;
  error: string | null;
  onClearError: () => void;
  onClose: () => void;
  onBack: () => void;
  onPay: (pin: string) => void;
  onSave: (pin: string, password: string) => void;
}

export function ParentPurchasePinModal({
  hasPin, plan, pending, error, onClearError, onClose, onBack, onPay, onSave,
}: ParentPurchasePinModalProps) {
  const [resetting, setResetting] = useState(false);
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState("");
  const settingPin = !hasPin || resetting;
  const total = formatRupiah(PRICING_PLANS[plan].amount);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (!isParentPin(pin)) {
      setLocalError("Masukkan PIN 6 angka.");
      return;
    }
    if (!settingPin) {
      onPay(pin);
      return;
    }
    if (pin !== confirmation) {
      setLocalError("Kedua PIN belum sama.");
      return;
    }
    onSave(pin, password);
  }

  function toggleReset() {
    setResetting(!resetting);
    setPin("");
    setConfirmation("");
    setPassword("");
    setLocalError("");
    onClearError();
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      align="left"
      closeOnBackdrop={!pending}
      title={settingPin ? resetting ? "Atur ulang PIN" : "Buat PIN orang tua" : "Masukkan PIN orang tua"}
      subtitle={settingPin
        ? "Buat PIN 6 angka untuk menyetujui pembayaran di perangkat yang dipakai bersama."
        : `${PRICING_PLANS[plan].title} · ${total} lewat QRIS`}
    >
      <form onSubmit={submit} className="space-y-3">
        <fieldset disabled={pending} className="space-y-3">
          {settingPin && (
            <label className="block space-y-1 text-sm font-bold text-emerald-950">
              <span>Kata sandi akun orang tua</span>
              <input type="password" autoComplete="current-password" maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className={INPUT_CLASS} />
            </label>
          )}
          <label className="block space-y-1 text-sm font-bold text-emerald-950">
            <span>{settingPin ? "PIN baru (6 angka)" : "PIN (6 angka)"}</span>
            <input type="password" inputMode="numeric" autoComplete="off" maxLength={6} required value={pin} onChange={(event) => {
              setPin(event.target.value.replace(/\D/g, ""));
              setLocalError("");
              onClearError();
            }} className={INPUT_CLASS} />
          </label>
          {settingPin && (
            <label className="block space-y-1 text-sm font-bold text-emerald-950">
              <span>Ulangi PIN</span>
              <input type="password" inputMode="numeric" autoComplete="off" maxLength={6} required value={confirmation} onChange={(event) => {
                setConfirmation(event.target.value.replace(/\D/g, ""));
                setLocalError("");
              }} className={INPUT_CLASS} />
            </label>
          )}
        </fieldset>
        {(localError || error) && <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-bold text-rose-900">{localError || error}</p>}
        <button type="submit" disabled={pending} className="min-h-12 w-full cursor-pointer rounded-xl bg-amber-300 px-3 font-extrabold text-emerald-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:cursor-wait disabled:bg-amber-100">
          {pending ? "Memproses…" : settingPin ? "Simpan PIN" : `Bayar ${total} dengan QRIS`}
        </button>
      </form>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
        <button type="button" onClick={onBack} disabled={pending} className="min-h-11 cursor-pointer rounded-lg text-sm font-bold text-emerald-900 underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-emerald-800">Kembali ke paket</button>
        {hasPin && (
          <button type="button" onClick={toggleReset} disabled={pending} className="min-h-11 cursor-pointer rounded-lg text-sm font-bold text-emerald-900 underline underline-offset-3 focus-visible:outline-2 focus-visible:outline-emerald-800">{resetting ? "Gunakan PIN lama" : "Lupa PIN?"}</button>
        )}
      </div>
    </ModalDialog>
  );
}
