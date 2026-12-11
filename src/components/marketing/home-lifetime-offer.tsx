"use client";

import type { ReactNode } from "react";
import { useLifetimeOffer } from "@/hooks/use-lifetime-offer";
import { LIFETIME_OFFER_EXPIRED } from "@/lib/lifetime-offer";
import styles from "@/app/home.module.css";

export function HomeOfferHint({ available, fallback }: { available: string; fallback: string }) {
  const { status } = useLifetimeOffer();
  return status === "loading" || status === "active" ? available : fallback;
}

export function HomeLifetimeOffer({ lifetimeCard, children }: {
  lifetimeCard: ReactNode;
  children: ReactNode;
}) {
  const { remaining, status } = useLifetimeOffer();
  const seconds = Math.ceil(remaining / 1000);
  const parts = [
    { label: "Hari", value: Math.floor(seconds / 86_400) },
    { label: "Jam", value: Math.floor(seconds / 3_600) % 24 },
    { label: "Menit", value: Math.floor(seconds / 60) % 60 },
    { label: "Detik", value: seconds % 60 },
  ];

  return (
    <>
      {status === "active" ? (
        <div className={styles.countdownBanner}>
          <p className={styles.countdownLabel}>⏳ Penawaran Spesial Akses Selamanya Berakhir Dalam</p>
          <div className={styles.countdownCells} role="timer" aria-label="Waktu penawaran yang tersisa">
            {parts.map(({ label, value }) => (
              <div className={styles.cdCell} key={label}>
                <span className={styles.cdVal}>{String(value).padStart(2, "0")}</span>
                <span className={styles.cdLbl}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className={styles.countdownBanner} role="status">
          {status === "loading" && "Memeriksa penawaran Akses Selamanya…"}
          {status === "expired" && LIFETIME_OFFER_EXPIRED}
          {status === "unavailable" && "Penawaran Akses Selamanya belum bisa diperiksa. Coba muat ulang halaman."}
        </p>
      )}
      <div className={styles.pricingGrid} data-lifetime-active={status === "active"}>
        {status === "active" && <article className={`${styles.priceCard} ${styles.featured}`}>{lifetimeCard}</article>}
        {children}
      </div>
    </>
  );
}
