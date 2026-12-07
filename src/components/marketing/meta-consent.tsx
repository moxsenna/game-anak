"use client";

import { useEffect, useState } from "react";

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push?: Pixel;
  loaded: boolean;
  version: string;
};

export function MetaConsent({ pixelId, onChange }: { pixelId?: string; onChange?: (allowed: boolean) => void }) {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!allowed || !pixelId || !/^\d+$/.test(pixelId)) return;

    const browser = window as Window & { fbq?: Pixel; _fbq?: Pixel };
    if (browser.fbq) {
      browser.fbq("consent", "grant");
      return;
    }

    const pixel: Pixel = Object.assign(
      (...args: unknown[]) => {
        if (pixel.callMethod) pixel.callMethod(...args);
        else pixel.queue.push(args);
      },
      { queue: [] as unknown[][], loaded: true, version: "2.0" }
    );
    pixel.push = pixel;
    browser.fbq = browser._fbq = pixel;
    pixel("set", "autoConfig", false, pixelId);
    pixel("init", pixelId);
    pixel("track", "PageView");

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    script.async = true;
    document.head.append(script);
  }, [allowed, pixelId]);

  if (!pixelId || !/^\d+$/.test(pixelId)) return null;

  return (
    <label className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-900/20 bg-white p-4 text-sm text-emerald-950">
      <input
        type="checkbox"
        className="mt-0.5 size-5 shrink-0 accent-emerald-800"
        checked={allowed}
        onChange={(event) => {
          const checked = event.currentTarget.checked;
          setAllowed(checked);
          onChange?.(checked);
          if (!checked) (window as Window & { fbq?: Pixel }).fbq?.("consent", "revoke");
        }}
      />
      <span>Saya orang tua atau wali dan mengizinkan pengukuran iklan oleh Meta di halaman ini. Jika saya membeli melalui halaman ini, Meta juga menerima informasi transaksi dan hash email akun saya. Pilihan ini opsional. <a href="/privacy" className="font-bold underline">Kebijakan privasi</a></span>
    </label>
  );
}
