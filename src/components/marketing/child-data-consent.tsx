"use client";

import { useEffect, useState } from "react";
import { ParentalGateModal } from "@/components/game/parental-gate-modal";

export function ChildDataConsent() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [showGate, setShowGate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/profiles/consent", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Consent unavailable");
        const consent: { enabled: boolean } = await response.json();
        setEnabled(consent.enabled);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Pengaturan sinkronisasi belum bisa dimuat.");
      });
    return () => controller.abort();
  }, []);

  async function save(next: boolean) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/profiles/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: next }),
      });
      if (!response.ok) throw new Error("Consent update failed");
      setEnabled(next);
      if (next) window.dispatchEvent(new Event("logiko:progress-sync"));
    } catch {
      setError("Pengaturan belum tersimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 rounded-xl border border-emerald-900/20 bg-white p-4 text-sm text-emerald-950">
      <h2 className="font-bold">Sinkronisasi progres anak</h2>
      <p className="mt-1">Izinkan Logiko menyimpan profil dan progres bermain anak di akun ini agar dapat digunakan lintas perangkat. Progres tetap tersimpan di perangkat ketika sinkronisasi dimatikan. <a href="/privacy" className="underline">Kebijakan privasi</a></p>
      {enabled !== null && (
        <button
          type="button"
          className="mt-3 min-h-11 rounded-lg border border-current px-3 font-bold"
          disabled={busy}
          onClick={() => enabled ? void save(false) : setShowGate(true)}
        >
          {enabled ? "Matikan sinkronisasi" : "Saya setuju, aktifkan sinkronisasi"}
        </button>
      )}
      {error && <p role="status" className="mt-2 text-red-800">{error}</p>}
      <ParentalGateModal
        open={showGate}
        onClose={() => setShowGate(false)}
        description="Konfirmasi bahwa Anda adalah orang tua atau wali dan mengizinkan sinkronisasi profil serta progres anak."
        onVerified={() => {
          setShowGate(false);
          void save(true);
        }}
      />
    </section>
  );
}
