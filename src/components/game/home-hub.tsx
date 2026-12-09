"use client";

import Link from "next/link";
import { GameLink } from "./game-link";
import { useState } from "react";
import {
  ChildProfilesModal,
  GameHud,
  InstallGuideModal,
  ModuleCard,
  PaidUnlockFlow,
  ParentAuthModal,
} from "@/components/game";
import { getChildAvatarIcon, useChildProfiles } from "@/hooks/use-child-profiles";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { CHALLENGE_WORLD_IDS } from "@/lib/game-types";
import { getProgressBadges } from "@/lib/progress-badges";
import type { CatalogGame } from "@/lib/game-catalog";
import { useGameAudio } from "./game-audio-provider";
import { GameAssetIcon } from "./assets";
import { KikoMascot } from "./kiko-mascot";
import { ProgressAlbum } from "./progress-album";

export function HomeHub({ catalog }: { catalog: readonly CatalogGame[] }) {
  const audio = useGameAudio();
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const childProfiles = useChildProfiles(authenticated);
  const { progress, totalStars } = useLocalProgress();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showUnlockFlow, setShowUnlockFlow] = useState(false);
  const [showProfilesModal, setShowProfilesModal] = useState(false);
  const [showAuthForProfiles, setShowAuthForProfiles] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const badges = getProgressBadges(totalStars, progress.completed);
  const unlockedStickers = badges.filter(({ unlocked }) => unlocked).length;

  const worlds = catalog.map((world) => {
    const completedIds = new Set(progress.completed[world.id]);
    return {
      ...world,
      completed: world.levelIds.filter((id) => completedIds.has(id)).length,
      remainingFreeLevels: world.freeLevelIds.filter((id) => !completedIds.has(id)).length,
    };
  });
  const challengeIds = new Set<string>(CHALLENGE_WORLD_IDS);
  const mainWorlds = worlds.filter((world) => !challengeIds.has(world.id));
  const challenges = worlds.filter((world) => challengeIds.has(world.id));
  const unfinished = worlds.filter((world) => isPaidUnlocked
    ? world.completed < world.levelIds.length
    : world.remainingFreeLevels > 0);
  const nextWorld =
    unfinished.find((world) => world.id === progress.lastCompletedWorld && world.completed > 0) ??
    unfinished.find((world) => world.completed > 0) ??
    unfinished[0];
  const hasProgress = worlds.some((world) => world.completed > 0);
  const action = !nextWorld ? "Pilih Dunia"
    : !hasProgress ? "Mulai Main"
      : nextWorld.completed > 0 ? "Lanjut Main" : "Coba Dunia Lain";

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-4 sm:py-8">
      <main className="flex w-full max-w-md flex-col gap-5">
        <GameHud
          stars={totalStars}
          showBackButton={false}
          playerLabel={childProfiles.activeProfile?.nickname}
          playerAvatar={
            childProfiles.activeProfile
              ? getChildAvatarIcon(childProfiles.activeProfile.avatarId)
              : undefined
          }
          onPlayerClick={
            childProfiles.activeProfile
              ? () => {
                  audio.playTap();
                  void childProfiles.refresh();
                  setShowProfilesModal(true);
                }
              : undefined
          }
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
            href={nextWorld?.href ?? "/play#worlds-heading"}
            onNavigate={nextWorld ? audio.playWelcome : undefined}
            className="game-gloss font-display mt-2 flex min-h-13 items-center justify-center gap-2 rounded-2xl border-2 border-amber-700 bg-amber-300 px-4 text-xl font-semibold text-amber-950 shadow-[0_4px_0_#a96217] transition-transform hover:-translate-y-0.5 active:translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-amber-100"
          >
            <span className="relative z-10">{action}</span>
            <span aria-hidden="true" className="relative z-10">→</span>
          </GameLink>
        </section>

        <button
          type="button"
          aria-haspopup="dialog"
          className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border border-emerald-800/25 bg-[#fffaf0] px-3.5 py-2.5 text-left text-emerald-950 shadow-[0_2px_0_#ccd8bc] hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-900"
          onClick={() => {
            audio.playTap();
            setShowAlbum(true);
          }}
        >
          <GameAssetIcon token="🏆" className="size-8" />
          <span className="min-w-0 flex-1">
            <span className="font-display block text-lg leading-tight font-semibold">Album Stiker Kiko</span>
            <span className="block text-xs font-bold text-emerald-800">{unlockedStickers} dari {badges.length} stiker</span>
          </span>
          <span aria-hidden="true" className="text-lg font-bold">→</span>
        </button>

        <section aria-labelledby="worlds-heading">
          <h2 id="worlds-heading" tabIndex={-1} className="mb-2 scroll-mt-4 px-1 text-xl font-semibold">Pilih Dunia</h2>
          {worlds.length === 0 ? <p className="rounded-2xl bg-white/75 p-4 text-sm">Belum ada dunia yang tersedia. Coba lagi nanti, ya.</p> : null}
          {mainWorlds.length > 0 && challenges.length > 0 ? (
            <a href="#tantangan" className="mb-2 inline-flex min-h-11 items-center px-1 text-sm font-bold text-emerald-950 underline">Lihat tantangan tambahan ↓</a>
          ) : null}
          {[{ label: "Dunia utama", id: "dunia-utama", items: mainWorlds }, { label: "Tantangan tambahan", id: "tantangan", items: challenges }].map(({ label, id, items }) => items.length ? (
            <div key={id} className="mb-4 grid gap-2.5">
              <h3 id={id} tabIndex={-1} className="scroll-mt-4 px-1 text-sm font-bold">{label}</h3>
              {items.map((world) => (
                <ModuleCard
                  key={world.id}
                  module={world}
                  totalLevels={world.levelIds.length}
                  completedLevels={world.completed}
                  remainingFreeLevels={isPaidUnlocked ? undefined : world.remainingFreeLevels}
                  onPlay={audio.playWelcome}
                />
              ))}
            </div>
          ) : null)}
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
                Lihat pilihan akses
              </button>
            ) : (
              <span className="flex min-h-11 items-center gap-1.5 font-bold text-emerald-800">
                <GameAssetIcon token="✓" className="size-4 text-emerald-700" />
                <span>Akses Penuh Aktif</span>
              </span>
            )}
            <button
              type="button"
              className="min-h-11 cursor-pointer font-bold text-emerald-900 underline underline-offset-4"
              onClick={() => {
                audio.playTap();
                void childProfiles.refresh();
                setShowProfilesModal(true);
              }}
            >
              Kelola profil anak
            </button>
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
              Galeri Komponen
            </Link>
            </>)}
          </div>
        </details>
      </main>

      <InstallGuideModal open={showInstallModal} onClose={() => setShowInstallModal(false)} />
      {showAlbum ? <ProgressAlbum open onClose={() => setShowAlbum(false)} badges={badges} /> : null}
      <PaidUnlockFlow
        open={showUnlockFlow}
        authenticated={authenticated}
        accessUnavailable={isUnavailable}
        onRefreshEntitlements={refresh}
        onClose={() => setShowUnlockFlow(false)}
      />
      <ChildProfilesModal
        open={showProfilesModal}
        onClose={() => setShowProfilesModal(false)}
        profiles={childProfiles.profiles}
        activeProfile={childProfiles.activeProfile}
        isLoading={childProfiles.isLoading}
        unauthenticated={!authenticated && (childProfiles.unauthenticated || childProfiles.profiles.length === 0)}
        consentRequired={childProfiles.consentRequired}
        error={childProfiles.error}
        onSelect={childProfiles.selectProfile}
        onCreate={childProfiles.createProfile}
        onDelete={childProfiles.deleteProfile}
        onOpenAuth={() => {
          setShowProfilesModal(false);
          setShowAuthForProfiles(true);
        }}
      />
      <ParentAuthModal
        open={showAuthForProfiles}
        onClose={() => setShowAuthForProfiles(false)}
        onAuthenticated={async () => {
          await Promise.all([refresh(), childProfiles.refresh()]);
          setShowAuthForProfiles(false);
          setShowProfilesModal(true);
          return undefined;
        }}
      />
    </div>
  );
}
