"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

const DISMISS_KEY = "pwa_install_dismissed";
const emptySubscribe = () => () => {};

function isSessionDismissed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

function isStandaloneMode(): boolean {
  if (typeof window === "undefined") return false;
  const matchStandalone = window.matchMedia?.("(display-mode: standalone)")?.matches;
  const iosStandalone = (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
  return Boolean(matchStandalone || iosStandalone);
}

function isIosSafari(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

export function PwaRegister() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [userDismissed, setUserDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore registration errors in unsupported/private contexts
      });
    }

    if (isStandaloneMode() || isSessionDismissed()) {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setUserDismissed(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setUserDismissed(true);
    setDeferredPrompt(null);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setUserDismissed(true);
    }
  };

  const showIosBanner = isClient && isIosSafari();
  const dismissed = !isClient || userDismissed || isStandaloneMode() || isSessionDismissed();

  if (dismissed || (!deferredPrompt && !showIosBanner)) {
    return null;
  }

  return (
    <aside
      aria-label="Pasang aplikasi"
      className="fixed bottom-3 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[436px] -translate-x-1/2 rounded-2xl border border-indigo-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Image
            src="/icons/icon-192.png"
            alt="Ikon Petualangan Logika"
            width={40}
            height={40}
            unoptimized
            className="h-10 w-10 shrink-0 rounded-xl"
          />
          <div className="text-xs leading-snug text-slate-700">
            <p className="font-bold text-indigo-950">Pasang LogikaAnak</p>
            {deferredPrompt ? (
              <p className="text-slate-600">
                Main lebih cepat &amp; bisa dimainkan offline kapan saja.
              </p>
            ) : (
              <p className="text-slate-600">
                Ketuk ikon <span className="font-semibold text-indigo-700">Bagikan (Share)</span> lalu pilih{" "}
                <span className="font-semibold text-indigo-700">Tambah ke Layar Utama</span>.
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-indigo-700 active:scale-95"
            >
              Pasang
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup banner pasang aplikasi"
            className="rounded-lg p-1.5 text-xs font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>
      </div>
    </aside>
  );
}
