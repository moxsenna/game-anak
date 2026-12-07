"use client";

import Link from "next/link";
import { GameLink } from "./game-link";
import { useState } from "react";
import { GameHud, InstallGuideModal, ModuleCard, PaidUnlockFlow } from "@/components/game";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLD_IDS, LOGIC_WORLDS } from "@/data/logic-levels";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { useGameAudio } from "./game-audio-provider";
import { KikoMascot } from "./kiko-mascot";

const WORLDS = [
  {
    id: "target",
    title: "Target Angka",
    subtitle: "Gabungkan kartu untuk mencapai angka tujuan.",
    href: "/play/target",
    levels: TARGET_LEVELS,
  },
  {
    id: "pattern",
    title: "Jembatan Pola",
    subtitle: "Isi keping yang hilang agar Kiko bisa menyeberang.",
    href: "/play/pattern",
    levels: PATTERN_LEVELS,
  },
  {
    id: "balance",
    title: "Timbangan Ajaib",
    subtitle: "Samakan jumlah di kedua sisi timbangan.",
    href: "/play/balance",
    levels: BALANCE_LEVELS,
  },
  ...LOGIC_WORLD_IDS.map((id) => ({ id, href: `/play/${id}`, ...LOGIC_WORLDS[id] })),
] as const;

export function HomeHub() {
  const audio = useGameAudio();
  const { authenticated, isPaidUnlocked, refresh } = useEntitlements();
  const { progress, totalStars } = useLocalProgress();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showUnlockFlow, setShowUnlockFlow] = useState(false);

  const worlds = WORLDS.map((world) => ({
    ...world,
    completed: world.levels.filter((level) => progress.completed[world.id].includes(level.id)).length,
  }));
  const unfinished = worlds.filter((world) => world.completed < world.levels.length);
  const nextWorld =
    unfinished.find((world) => world.id === progress.lastCompletedWorld && world.completed > 0) ??
    unfinished.find((world) => world.completed > 0) ??
    unfinished[0];
  const hasProgress = worlds.some((world) => world.completed > 0);
  const action = !hasProgress ? "Mulai Main" : nextWorld ? "Lanjut Main" : "Main Lagi";

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 sm:py-8">
      <main className="flex w-full max-w-md flex-col gap-5">
        <GameHud
          stars={totalStars}
          showBackButton={false}
          isMuted={audio.isMuted}
          onToggleMute={audio.toggleMute}
        />

        <section className="relative isolate overflow-hidden rounded-[26px] bg-[#164e43] px-4 pt-5 pb-4 text-amber-50 shadow-[0_8px_24px_rgba(20,77,64,0.22)]">
          <div aria-hidden="true" className="absolute -top-12 -right-12 -z-10 size-64 rounded-full bg-[#26705b]" />
          <div aria-hidden="true" className="absolute -bottom-20 -left-14 -z-10 h-44 w-72 rotate-12 rounded-[50%] bg-[#1e6551]" />
          <div className="flex min-h-36 items-center">
            <div className="relative z-10 min-w-0 flex-1 pb-2">
              <h1 className="sr-only">Logiko</h1>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logiko-logo.svg"
                alt="Logiko"
                className="h-14 w-auto max-w-full sm:h-16"
              />
              <p className="mt-2.5 text-sm font-bold text-[#d4edcb]">
                Ayo pecahkan teka-teki bersama Kiko!
              </p>
            </div>
            <KikoMascot
              pose="menyapa"
              animated
              alt="Kiko si Kancil"
              size={172}
              className="aspect-square h-auto w-[39%] shrink-0 object-contain drop-shadow-[0_8px_8px_rgba(11,44,35,0.28)]"
            />
          </div>
          <GameLink
            href={(nextWorld ?? worlds[0]).href}
            onNavigate={audio.playWelcome}
            className="game-gloss font-display mt-2 flex min-h-13 items-center justify-center gap-2 rounded-2xl border-2 border-amber-700 bg-amber-300 px-4 text-xl font-semibold text-amber-950 shadow-[0_4px_0_#a96217] transition-transform hover:-translate-y-0.5 active:translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-amber-100"
          >
            <span className="relative z-10">{action}</span>
            <span aria-hidden="true" className="relative z-10">→</span>
          </GameLink>
        </section>

        <section aria-labelledby="worlds-heading">
          <h2 id="worlds-heading" className="mb-2 px-1 text-xl font-semibold">Pilih Dunia</h2>
          <div className="flex flex-col gap-2.5">
            {worlds.map((world) => (
              <ModuleCard
                key={world.id}
                module={world}
                totalLevels={world.levels.length}
                completedLevels={world.completed}
                onPlay={audio.playWelcome}
              />
            ))}
          </div>
        </section>

        <details className="group rounded-2xl bg-white/75 px-4 text-sm text-[var(--text)]">
          <summary className="flex min-h-11 cursor-pointer items-center font-bold [&::-webkit-details-marker]:hidden">
            Untuk Orang Tua
            <span aria-hidden="true" className="ml-auto group-open:hidden">+</span>
            <span aria-hidden="true" className="ml-auto hidden group-open:inline">−</span>
          </summary>
          <p className="pb-1">Untuk usia 6–9 tahun. Bebas iklan.</p>
          <div className="flex flex-wrap gap-x-4 pb-2">
            {!isPaidUnlocked ? (
              <button
                type="button"
                className="min-h-11 cursor-pointer font-bold text-indigo-900 underline underline-offset-4"
                onClick={() => {
                  audio.playTap();
                  setShowUnlockFlow(true);
                }}
              >
                {authenticated ? "Buka Akses Penuh (QRIS)" : "Masuk / Buka Akses Penuh"}
              </button>
            ) : (
              <span className="flex min-h-11 items-center font-bold text-emerald-800">
                ✓ Akses Penuh Aktif
              </span>
            )}
            <button
              type="button"
              className="min-h-11 cursor-pointer font-bold text-emerald-900 underline underline-offset-4"
              onClick={() => {
                audio.playTap();
                setShowInstallModal(true);
              }}
            >
              Panduan Simpan ke HP
            </button>
            <a href="/checkout" className="flex min-h-11 items-center font-bold text-emerald-900 underline underline-offset-4">Pengaturan orang tua</a>
            {process.env.NODE_ENV === "development" && (<>
            <Link href="/preview" className="flex min-h-11 items-center font-bold text-emerald-900 underline underline-offset-4">
              Pratinjau Komponen
            </Link>
            <Link href="/preview/komponen" className="flex min-h-11 items-center font-bold text-emerald-900 underline underline-offset-4">
              Galeri 48 Bab
            </Link>
            </>)}
          </div>
        </details>
      </main>

      <InstallGuideModal open={showInstallModal} onClose={() => setShowInstallModal(false)} />
      <PaidUnlockFlow
        open={showUnlockFlow}
        authenticated={authenticated}
        onRefreshEntitlements={refresh}
        onClose={() => setShowUnlockFlow(false)}
      />
    </div>
  );
}
