import type { ReactNode } from "react";

export const parentButton = "inline-flex min-h-12 items-center justify-center rounded-xl bg-amber-300 px-6 font-extrabold text-[#273c2b] hover:bg-amber-200";

export function ParentPage({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-6">
        {/* Gunakan navigasi dokumen baru agar Pixel tidak terbawa dari halaman sebelumnya. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" aria-label="Logiko">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logiko-logo.svg" alt="" className="h-12 w-auto" />
        </a>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/play" className="inline-flex min-h-11 items-center px-2 text-sm font-extrabold text-emerald-950 underline underline-offset-4">Mulai bermain</a>
      </header>
      <main className="flex-1">{children}</main>
      <ParentFooter className="mt-12 flex flex-wrap gap-x-5 gap-y-3 border-t border-emerald-900/20 py-6 text-sm font-bold text-emerald-950 underline underline-offset-4" />
    </div>
  );
}

export function ParentFooter({ className }: { className: string }) {
  return (
    <footer className={className}>
      <a className="inline-flex min-h-11 items-center" href="/privacy">Privasi</a>
      <a className="inline-flex min-h-11 items-center" href="/terms">Ketentuan</a>
      <a className="inline-flex min-h-11 items-center" href="/refund">Pengembalian dana</a>
      <a className="inline-flex min-h-11 items-center" href="/support">Bantuan</a>
    </footer>
  );
}

export function PolicyPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ParentPage>
      <article className="max-w-3xl rounded-3xl border border-emerald-900/15 bg-white p-6 text-emerald-950 sm:p-10">
        <h1 className="font-display mb-6 text-4xl font-semibold">{title}</h1>
        <div className="space-y-4 leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-3 [&_h2]:text-xl [&_h2]:font-extrabold">
          {children}
        </div>
      </article>
    </ParentPage>
  );
}
