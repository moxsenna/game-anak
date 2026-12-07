const MODULES = [
  {
    id: "balance",
    title: "Timbangan Ajaib",
    subtitle: "Seimbangkan batu angka di kanan dan kiri timbangan.",
    icon: "⚖️",
    badge: "Level 1–3 Gratis",
    accentBg: "bg-indigo-50",
    accentBorder: "border-indigo-200",
    pillBg: "bg-indigo-100 text-[var(--primary)]",
  },
  {
    id: "pattern",
    title: "Jembatan Pola",
    subtitle: "Susun kepingan pola yang hilang agar jembatan tersambung.",
    icon: "🌉",
    badge: "Segera Hadir",
    accentBg: "bg-amber-50",
    accentBorder: "border-amber-200",
    pillBg: "bg-amber-100 text-[var(--accent-dark)]",
  },
  {
    id: "target",
    title: "Target Angka",
    subtitle: "Gabungkan angka ajaib hingga tepat mencapai angka tujuan.",
    icon: "🎯",
    badge: "Segera Hadir",
    accentBg: "bg-emerald-50",
    accentBorder: "border-emerald-200",
    pillBg: "bg-emerald-100 text-[var(--success)]",
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-6 sm:py-10">
      <main className="w-full max-w-md flex flex-col gap-6">
        <header className="rounded-3xl border-2 border-[var(--border)] bg-[var(--bg-card)] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary)] text-2xl shadow-[0_4px_0_var(--primary-dark)]"
              >
                🧩
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--primary)]">
                  Usia 6–9 Tahun
                </p>
                <h1 className="font-display text-2xl font-bold leading-tight text-[var(--text)]">
                  Petualangan Logika
                </h1>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-[var(--success)]">
              Bebas Iklan
            </span>
          </div>

          <p className="mt-3 text-sm font-semibold leading-relaxed text-[var(--muted)]">
            Pilih dunia petualanganmu! Asah logika dan berhitung lewat teka-teki
            seru yang aman untuk anak.
          </p>
        </header>

        <section aria-labelledby="modules-heading" className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between px-1">
            <h2
              id="modules-heading"
              className="font-display text-lg font-bold text-[var(--text)]"
            >
              Pilih Permainan
            </h2>
            <span className="text-xs font-bold text-[var(--muted)]">
              3 Dunia Logika
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            {MODULES.map((mod) => (
              <article
                key={mod.id}
                className={`rounded-3xl border-2 ${mod.accentBorder} bg-[var(--bg-card)] p-4 shadow-sm transition-transform active:translate-y-0.5`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    aria-hidden="true"
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${mod.accentBg} text-3xl`}
                  >
                    {mod.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[var(--text)]">
                        {mod.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${mod.pillBg}`}
                      >
                        {mod.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold leading-snug text-[var(--muted)]">
                      {mod.subtitle}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-auto pt-2 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-card)]/90 px-3.5 py-1.5 text-xs font-bold text-[var(--muted)] shadow-xs">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-[var(--success)]"
            />
            <span>Siap Dimainkan • Mode Offline &amp; PWA Aktif</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
