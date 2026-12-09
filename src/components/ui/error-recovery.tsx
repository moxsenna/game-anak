import styles from "./error-recovery.module.css";

export function ErrorRecovery({ retry }: { retry: () => void }) {
  return (
    <main className={styles.screen}>
      <section className={styles.card} aria-labelledby="error-title">
        {/* This fallback also renders when the root layout and its providers fail. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascots/kiko/kiko-kaget.webp" alt="" width={128} height={128} />
        <h1 id="error-title">Kiko butuh waktu sebentar</h1>
        <p>Ada kendala saat membuka halaman ini. Yuk, coba lagi.</p>
        <button type="button" onClick={retry}>Coba Lagi</button>
      </section>
    </main>
  );
}
