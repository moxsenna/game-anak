"use client";

import { TactileButton } from "@/components/ui/tactile-button";
import { removeOfflinePack, savedPercent, saveOfflinePack, type OfflinePackState } from "@/lib/offline-pack";
import { GameAssetIcon } from "./assets";

const megabytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1e6))} MB`;

/** Lets a parent store the whole game on the device. Only shown with full access. */
export function OfflinePackPanel({ pack }: { pack: OfflinePackState }) {
  const { status, reason, savedBytes, totalBytes } = pack;
  if (status === "unknown" || status === "unsupported") return null;
  const percent = savedPercent(pack);
  const remaining = totalBytes ? ` (${megabytes(totalBytes - savedBytes)})` : "";

  return (
    <section aria-labelledby="offline-pack-title" className="rounded-xl border border-sand bg-cream-warm p-3 text-left text-sm font-semibold text-ink">
      <h3 id="offline-pack-title" className="flex items-center gap-2 font-bold text-forest">
        <GameAssetIcon token={status === "ready" ? "✓" : "📲"} className="size-5" />
        {status === "ready" ? "Siap dimainkan tanpa internet" : "Main tanpa internet"}
      </h3>
      {status === "ready" ? (
        <>
          <p className="mt-1">Semua level, suara, dan gambar tersimpan di perangkat ini.</p>
          <button type="button" onClick={() => void removeOfflinePack()} className="min-h-11 cursor-pointer text-xs font-bold text-forest underline underline-offset-4">
            Hapus unduhan ({megabytes(totalBytes)})
          </button>
        </>
      ) : status === "saving" ? (
        <>
          <p className="mt-1">Mengunduh {percent}%. Anak boleh bermain, tetapi jangan tutup Logiko dulu.</p>
          <div role="progressbar" aria-labelledby="offline-pack-title" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-3 overflow-hidden rounded-full bg-sand">
            <div className="h-full rounded-full bg-forest" style={{ width: `${percent}%` }} />
          </div>
        </>
      ) : (
        <>
          <p role={status === "failed" ? "alert" : undefined} className="mt-1">
            {status !== "failed" ? "Simpan semua level, suara, dan gambar di perangkat ini. Sebaiknya pakai Wi-Fi."
              : reason === "storage" ? "Ruang penyimpanan penuh. Kosongkan sedikit ruang, lalu lanjutkan."
                : "Unduhan terhenti dan akan dicoba lagi. Periksa internet jika tetap berhenti. Yang sudah tersimpan tidak diunduh lagi."}
          </p>
          <TactileButton variant="success" size="sm" fullWidth className="mt-2 min-h-11 text-sm" onClick={() => void saveOfflinePack()}>
            {status === "failed" ? "Lanjutkan unduhan" : "Unduh semua"}{remaining}
          </TactileButton>
        </>
      )}
    </section>
  );
}
