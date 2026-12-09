"use client";

import type { ReactNode } from "react";
import { useLifetimeOffer } from "@/hooks/use-lifetime-offer";
import { LIFETIME_OFFER_EXPIRED, LIFETIME_OFFER_MS } from "@/lib/lifetime-offer";

export function LifetimeCountdown({ remaining, prominent = false }: { remaining: number; prominent?: boolean }) {
  const seconds = Math.ceil(remaining / 1000);
  const parts = [
    { label: "hari", value: Math.floor(seconds / 86_400) },
    { label: "jam", value: Math.floor(seconds / 3_600) % 24 },
    { label: "menit", value: Math.floor(seconds / 60) % 60 },
    { label: "detik", value: seconds % 60 },
  ];

  return (
    <div className={`grid gap-2 rounded-xl text-amber-950 ${prominent ? "mt-3 w-full border-2 border-amber-600 bg-amber-100 p-3 text-center" : "my-3 border border-amber-300 bg-amber-50 px-3 py-2.5"}`}>
      <p className={`font-extrabold ${prominent ? "text-sm" : "text-xs"}`}>Penawaran Lifetime berakhir dalam</p>
      <div role="timer" aria-live="off" className="grid grid-cols-4 gap-1 text-center tabular-nums">
        {parts.map(({ label, value }) => (
          <span key={label} className={`grid gap-0.5 rounded-md ${prominent ? "bg-white py-1.5" : "bg-amber-100/70 py-1"}`}>
            <span className={`font-display leading-none font-bold ${prominent ? "text-2xl" : "text-lg"}`}>{String(value).padStart(2, "0")}</span>
            <span className={`font-bold ${prominent ? "text-xs" : "text-[10px]"}`}>{label}</span>
          </span>
        ))}
      </div>
      <progress aria-label="Waktu penawaran yang tersisa" max={LIFETIME_OFFER_MS} value={remaining} className={`w-full appearance-none overflow-hidden rounded-full bg-amber-200 [&::-moz-progress-bar]:bg-amber-700 [&::-webkit-progress-bar]:bg-amber-200 [&::-webkit-progress-value]:bg-amber-700 ${prominent ? "h-2" : "h-1.5"}`} />
    </div>
  );
}

export function LifetimeOfferContent({ children, countdownAfterDetails = false }: { children: ReactNode; countdownAfterDetails?: boolean }) {
  const offer = useLifetimeOffer();
  const active = offer.status === "active";
  const countdown = <LifetimeCountdown remaining={offer.remaining} prominent={countdownAfterDetails} />;
  const message = {
    loading: "Memeriksa penawaran Lifetime…",
    expired: LIFETIME_OFFER_EXPIRED,
    unavailable: "Penawaran Lifetime belum bisa diperiksa. Coba muat ulang halaman.",
  };

  return (
    <div className="grid w-full flex-1 grid-cols-1">
      <div
        className={`col-start-1 row-start-1 min-w-0 ${countdownAfterDetails ? "flex flex-col items-start" : ""} ${active ? "" : "invisible"}`}
        inert={!active}
      >
        {countdownAfterDetails ? <>{children}{countdown}</> : <>{countdown}{children}</>}
      </div>
      {offer.status !== "active" && (
        <div className="col-start-1 row-start-1 min-w-0">
          <p role="status" className="my-3 text-sm font-bold">{message[offer.status]}</p>
          {offer.status === "loading" && (
            <div aria-hidden="true" className="mt-5 grid gap-3">
              <span className="h-8 w-1/2 rounded-md bg-amber-950/10" />
              <span className="h-3 w-3/4 rounded-md bg-amber-950/10" />
              <span className="h-3 w-2/3 rounded-md bg-amber-950/10" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
