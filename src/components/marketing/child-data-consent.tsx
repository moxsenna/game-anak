"use client";

import { useEffect, useId, useState } from "react";
import { ChildProfilesModal } from "@/components/game/child-profiles-modal";
import { ParentalGateModal } from "@/components/game/parental-gate-modal";
import { getChildAvatarIcon, useChildProfiles } from "@/hooks/use-child-profiles";
import { requestProgressSync } from "@/hooks/use-local-progress";
import { ParentProgress } from "./parent-progress";

export function ChildDataConsent() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [showGate, setShowGate] = useState(false);
  const [showProfiles, setShowProfiles] = useState(false);
  const [showProgressGate, setShowProgressGate] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const childProfiles = useChildProfiles(enabled === true);
  const progressId = useId();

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

  useEffect(() => {
    if (enabled) requestProgressSync();
  }, [enabled]);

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
      if (!next) setShowProgress(false);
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
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="min-h-11 rounded-lg border border-current px-3 font-bold"
            disabled={busy}
            onClick={() => enabled ? void save(false) : setShowGate(true)}
          >
            {enabled ? "Matikan sinkronisasi" : "Saya setuju, aktifkan sinkronisasi"}
          </button>
          {enabled ? (
            <button
              type="button"
              className="min-h-11 rounded-lg bg-emerald-50 px-3 font-bold text-emerald-950 border border-emerald-900/20 hover:bg-emerald-100"
              onClick={() => {
                setShowProgress(false);
                void childProfiles.refresh();
                setShowProfiles(true);
              }}
            >
              {childProfiles.activeProfile
                ? `${getChildAvatarIcon(childProfiles.activeProfile.avatarId)} Kelola profil (${childProfiles.activeProfile.nickname})`
                : "Kelola profil anak (maks 3)"}
            </button>
          ) : null}
          {enabled ? (
            <button type="button" className="min-h-11 rounded-lg border border-current px-3 font-bold hover:bg-emerald-50"
              aria-expanded={showProgress} aria-controls={showProgress ? progressId : undefined}
              onClick={() => showProgress ? setShowProgress(false) : setShowProgressGate(true)}>
              {showProgress ? "Tutup ringkasan progres" : "Lihat perkembangan anak"}
            </button>
          ) : null}
        </div>
      )}
      {error && <p role="status" className="mt-2 text-red-800">{error}</p>}
      {enabled && showProgress && <ParentProgress id={progressId} />}
      <ParentalGateModal
        open={showProgressGate}
        onClose={() => setShowProgressGate(false)}
        description="Konfirmasi bahwa Anda adalah orang tua atau wali sebelum membuka ringkasan perkembangan anak."
        onVerified={() => {
          setShowProgressGate(false);
          setShowProgress(true);
        }}
      />
      <ParentalGateModal
        open={showGate}
        onClose={() => setShowGate(false)}
        description="Konfirmasi bahwa Anda adalah orang tua atau wali dan mengizinkan sinkronisasi profil serta progres anak."
        onVerified={() => {
          setShowGate(false);
          void save(true);
        }}
      />
      <ChildProfilesModal
        open={showProfiles}
        onClose={() => setShowProfiles(false)}
        profiles={childProfiles.profiles}
        activeProfile={childProfiles.activeProfile}
        isLoading={childProfiles.isLoading}
        unauthenticated={childProfiles.unauthenticated}
        consentRequired={childProfiles.consentRequired}
        error={childProfiles.error}
        onSelect={childProfiles.selectProfile}
        onCreate={childProfiles.createProfile}
        onDelete={childProfiles.deleteProfile}
      />
    </section>
  );
}
