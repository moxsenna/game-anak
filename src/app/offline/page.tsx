"use client";

import { GameAssetIcon } from "@/components/game/assets";



export default function OfflinePage() {
  function handleRetry() {
    window.location.reload();
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
      <main className="w-full max-w-md rounded-3xl border-2 border-[var(--border)] bg-[var(--bg-card)] p-6 text-center shadow-sm">
        <div
          aria-hidden="true"
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-4xl"
        >
          <GameAssetIcon token="📡" className="size-11" />
        </div>

        <h1 className="font-display mt-5 text-2xl font-bold text-[var(--text)]">
          Kamu sedang offline...
        </h1>
        <p className="mt-2 text-sm font-semibold leading-relaxed text-[var(--muted)]">
          Koneksi internetmu sedang terputus. Periksa Wi-Fi atau data seluler,
          lalu coba muat ulang halaman ini.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full cursor-pointer rounded-2xl bg-[var(--primary)] px-5 py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_var(--primary-dark)] transition-transform active:translate-y-0.5 active:shadow-[0_2px_0_var(--primary-dark)]"
          >
            Coba Lagi
          </button>

          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a
            href="/play"
            className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg-card)] px-5 py-3 text-sm font-extrabold text-[var(--text)] transition-colors hover:bg-slate-50"
          >
            Kembali ke Beranda
          </a>
        </div>
      </main>
    </div>
  );
}
