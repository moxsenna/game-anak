"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { GameLink } from "./game-link";
import { useEffect, useState } from "react";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { TactileButton } from "@/components/ui/tactile-button";
import { AgePicker } from "./age-picker";
import { ChildProfilesModal } from "./child-profiles-modal";
import { GameHud } from "./game-hud";
import { useGameInputReady } from "./game-input-boundary";
import { InstallGuideModal } from "./install-guide-modal";
import { ModuleCard } from "./module-card";
import { PaidUnlockFlow } from "./paid-unlock-flow";
import { ParentAuthModal } from "./parent-auth-modal";
import { getChildAvatarIcon, useChildProfiles } from "@/hooks/use-child-profiles";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { AGE_GROUP_LABELS, findNextLevelIndex } from "@/lib/age-group";
import { CHALLENGE_WORLD_IDS, type GameModuleId } from "@/lib/game-types";
import { WORLD_ORDER } from "@/lib/world-presentation";
import { saveNarrationOffline } from "@/lib/narration";
import { getStickerAlbum } from "@/lib/progress-badges";
import type { CatalogGame } from "@/lib/game-catalog";
import { useGameAudio } from "./game-audio-provider";
import { GameAssetIcon } from "./assets";
import { DressedKiko } from "./dressed-kiko";
import { KikoHouse } from "./kiko-house";
import { ProgressAlbum } from "./progress-album";

const CTA_WORLD_NAMES: Record<GameModuleId, string> = {
  balance: "Timbangan", pattern: "Jembatan", target: "Target", maze: "Jejak Kiko",
  sorting: "Bentuk", story: "Cerita", detective: "Detektif", shapes: "Bengkel",
  machine: "Mesin", trains: "Gerbong", rainbow: "Pelangi", stars: "Bintang",
};

const challengeIds = new Set<string>(CHALLENGE_WORLD_IDS);

export function HomeHub({ catalog }: { catalog: readonly CatalogGame[] }) {
  const audio = useGameAudio();
  const ageGroup = useAgeGroup();
  const [changingAge, setChangingAge] = useState(false);
  const { authenticated, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const childProfiles = useChildProfiles(authenticated);
  const { progress, totalStars } = useLocalProgress();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showUnlockFlow, setShowUnlockFlow] = useState(false);
  const [showProfilesModal, setShowProfilesModal] = useState(false);
  const [showAuthForProfiles, setShowAuthForProfiles] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [showHouse, setShowHouse] = useState(false);
  const [showParent, setShowParent] = useState(false);
  useEffect(() => {
    if (isPaidUnlocked) saveNarrationOffline();
  }, [isPaidUnlocked]);
  const searchParams = useSearchParams();
  // The service worker serves the same cached hub HTML for every query string.
  const ready = useGameInputReady();
  const selectedTab = ready && searchParams.get("dunia") === "tantangan" ? 1 : 0;

  const worlds = catalog.map((world) => {
    const completedIds = new Set(progress.completed[world.id]);
    const playable = isPaidUnlocked ? world.levelIds : world.freeLevelIds;
    return {
      ...world,
      stars: world.levelIds.reduce((sum, id) => sum + (progress.starsByModule[world.id][id] ?? 0), 0),
      completed: world.levelIds.filter((id) => completedIds.has(id)).length,
      nextLevel: playable[findNextLevelIndex(playable, progress.completed[world.id], ageGroup, isPaidUnlocked)] as number | undefined,
      remainingFreeLevels: world.freeLevelIds.filter((id) => !completedIds.has(id)).length,
    };
  });
  const displayWorlds = worlds.toSorted((a, b) => WORLD_ORDER.indexOf(a.id) - WORLD_ORDER.indexOf(b.id));
  const album = getStickerAlbum(totalStars, progress.completed, displayWorlds);
  const mainWorlds = displayWorlds.filter((world) => !challengeIds.has(world.id));
  const challenges = displayWorlds.filter((world) => challengeIds.has(world.id));
  const tabs = [
    { label: "Dunia Utama", icon: "🌟", items: mainWorlds },
    { label: "Tantangan", icon: "⚡", items: challenges },
  ];
  const unfinished = worlds.filter((world) => isPaidUnlocked
    ? world.completed < world.levelIds.length
    : world.remainingFreeLevels > 0);
  const nextWorld =
    unfinished.find((world) => world.id === progress.lastCompletedWorld && world.completed > 0) ??
    unfinished.find((world) => world.completed > 0) ??
    // Ages 9+ meet the logic challenges first; the early number levels are easy for them.
    (ageGroup === "9+" ? unfinished.find((world) => challengeIds.has(world.id)) : undefined) ??
    unfinished[0];
  const openProfiles = () => {
    audio.playTap();
    void childProfiles.refresh();
    setShowProfilesModal(true);
  };
  const selectTab = (index: number) => {
    if (index === selectedTab) return;
    const url = new URL(window.location.href);
    if (index === 1) url.searchParams.set("dunia", "tantangan");
    else url.searchParams.delete("dunia");
    window.history.pushState(null, "", url);
  };
  const hasProgress = worlds.some((world) => world.completed > 0);
  const action = !nextWorld ? "Pilih Dunia"
    : !hasProgress ? "Mulai Main"
      : nextWorld.completed > 0 ? "Lanjut Main" : "Coba Dunia Lain";

  return (
    <div className="flex flex-1 flex-col px-3.5 pt-3.5 pb-5">
      <main id="game-content" tabIndex={-1} className="flex w-full flex-col">
        <GameHud
          stars={totalStars}
          showBackButton={false}
          playerLabel={childProfiles.activeProfile?.nickname ?? "Pemain"}
          playerAvatar={
            childProfiles.activeProfile
              ? getChildAvatarIcon(childProfiles.activeProfile.avatarId)
              : undefined
          }
          onPlayerClick={openProfiles}
          isMuted={audio.isMuted}
          onToggleMute={audio.toggleMute}
          stickerCount={album.unlockedCount}
          onOpenAlbum={() => {
            audio.playTap();
            setShowAlbum(true);
          }}
          onOpenParent={() => {
            audio.playTap();
            setShowParent(true);
          }}
        />

        <section className="relative isolate mt-4 mb-5 overflow-hidden rounded-[26px] border-[3px] border-[#0B3027] bg-[linear-gradient(155deg,#1E6B56_0%,#134A3D_100%)] px-3.5 pt-3.5 pb-[13px] shadow-[0_6px_0_#0B3027,0_12px_24px_rgba(11,48,39,0.28)]">
          <div aria-hidden="true" className="pointer-events-none absolute -top-[55px] -right-10 -z-10 size-[170px] rounded-full bg-[#6EE7B7]/12" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-[35px] -left-[30px] -z-10 h-[90px] w-[140px] rounded-[50%] bg-[#6EE7B7]/12" />
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <h1>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logiko-logo.svg" alt="Logiko" className="h-[42px] w-auto max-w-full object-contain object-left drop-shadow-[0_3px_0_rgba(11,48,39,0.45)]" />
              </h1>
              <p className="mt-1.5 text-[12.5px] leading-[1.3] font-extrabold text-[#D7F7DC]">
                {childProfiles.activeProfile ? `Halo ${childProfiles.activeProfile.nickname}! ` : ""}
                {worlds.length > 0 ? `Pilih salah satu dari ${worlds.length} dunia Logiko!` : "Ayo pecahkan teka-teki bersama Kiko!"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Buka Rumah Kiko"
              aria-haspopup="dialog"
              onClick={() => {
                audio.playTap();
                setShowHouse(true);
              }}
              className="relative -mt-1.5 -mr-1 shrink-0 cursor-pointer rounded-3xl pb-4 focus-visible:outline-2 focus-visible:outline-amber-100"
            >
              <DressedKiko
                pose="menyapa"
                alt="Kiko si Kancil"
                size={102}
                className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.3)] motion-safe:animate-float-slow"
              />
              <span aria-hidden="true" className="toy-face toy-cream font-display absolute inset-x-0 bottom-0 mx-auto flex w-fit items-center gap-1 rounded-full px-2 py-1 text-[11px] leading-none font-bold whitespace-nowrap text-forest">
                <GameAssetIcon token="🏡" className="size-3.5" /> Rumah Kiko
              </span>
            </button>
          </div>
          {ready && (changingAge || (!ageGroup && !hasProgress)) ? (
            <div className="mt-2.5">
              <AgePicker value={ageGroup} onPick={() => {
                audio.playTap();
                setChangingAge(false);
              }} />
            </div>
          ) : null}
          <GameLink
            href={nextWorld?.href ?? "/play#worlds-heading"}
            aria-label={action}
            onNavigate={nextWorld ? audio.playWelcome : undefined}
            className="toy-face toy-gold toy-press game-gloss font-display mt-2.5 flex min-h-12 w-full items-center justify-center gap-1.5 rounded-[18px] px-2.5 py-[11px] text-[clamp(14px,4.55vw,17px)] leading-none font-bold focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-amber-100"
          >
            <GameAssetIcon token="▶" className="relative z-10 size-4" />
            <span className="relative z-10 shrink-0 uppercase">{action}</span>
            {nextWorld?.nextLevel !== undefined ? (
              <span aria-hidden="true" title={nextWorld.title} className="relative z-10 min-w-0 truncate rounded-full bg-[#8A4504]/18 px-2 py-0.5 font-sans text-[11px] leading-tight font-black">
                {CTA_WORLD_NAMES[nextWorld.id]} · Lv {nextWorld.nextLevel}
              </span>
            ) : null}
          </GameLink>
        </section>

        <section aria-labelledby="worlds-heading">
          <div className="mb-2.5 flex items-center justify-between gap-2 px-0.5">
            <h2 id="worlds-heading" tabIndex={-1} className="scroll-mt-4 text-lg leading-tight font-bold text-forest">Pilih Dunia</h2>
            {ready && (ageGroup || hasProgress) ? (
              <button type="button" aria-expanded={changingAge} onClick={() => {
                audio.playTap();
                setChangingAge(!changingAge);
                window.scrollTo({ top: 0 });
              }} className="min-h-11 cursor-pointer rounded-full px-2 text-xs font-extrabold text-forest underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-forest">
                {ageGroup ? `Umur ${AGE_GROUP_LABELS[ageGroup]} · Ganti` : "Pilih umur"}
              </button>
            ) : null}
          </div>
          {worlds.length === 0 ? (
            <p className="rounded-2xl bg-cream/75 p-4 text-sm">Belum ada dunia yang tersedia. Coba lagi nanti, ya.</p>
          ) : (
            <>
              <div role="tablist" aria-label="Jenis dunia" className="mb-4 grid grid-cols-2 gap-2 rounded-[18px] border-[2.5px] border-[#C8B084] bg-cream/75 p-1">
                {tabs.map(({ label, icon, items }, index) => (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    id={`world-tab-${index}`}
                    aria-controls={`world-panel-${index}`}
                    aria-selected={selectedTab === index}
                    tabIndex={selectedTab === index ? 0 : -1}
                    onClick={() => {
                      audio.playTap();
                      selectTab(index);
                    }}
                    onKeyDown={(event) => {
                      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
                      event.preventDefault();
                      const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : 1 - index;
                      selectTab(next);
                      document.getElementById(`world-tab-${next}`)?.focus();
                    }}
                    className="font-display min-h-11 cursor-pointer rounded-[13px] border-2 border-transparent px-1.5 py-2 text-[13.5px] leading-[1.1] font-bold text-[#5C4936] aria-selected:border-[#B5925B] aria-selected:bg-linear-to-b aria-selected:from-white aria-selected:to-[#FFF4DB] aria-selected:text-forest aria-selected:shadow-[0_3px_0_#B5925B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    <GameAssetIcon token={icon} className="size-4" />{" "}{label} ({items.length})
                  </button>
                ))}
              </div>
              {tabs.map(({ label, items }, index) => (
                <div key={label} role="tabpanel" id={`world-panel-${index}`} aria-labelledby={`world-tab-${index}`} hidden={selectedTab !== index}>
                  <div className="grid grid-cols-2 gap-3.5">
                    {items.map((world) => (
                      <ModuleCard
                        key={world.id}
                        module={world}
                        totalLevels={world.levelIds.length}
                        completedLevels={world.completed}
                        stars={world.stars}
                        featured={nextWorld?.id === world.id}
                        remainingFreeLevels={isPaidUnlocked ? undefined : world.remainingFreeLevels}
                        onPlay={audio.playWelcome}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </section>
      </main>

      <ModalDialog
        open={showParent}
        onClose={() => setShowParent(false)}
        title="Pojok Orang Tua"
        titleDecoration={<GameAssetIcon token="⚙️" />}
        subtitle="Area khusus orang tua — bebas iklan, aman untuk usia 5–12 tahun."
        align="left"
        appearance="sheet"
        maxWidthClass="max-w-[332px]"
      >
        <div className="flex flex-col gap-3.5 pb-1">
          {!isPaidUnlocked ? (
            <TactileButton variant="amber" size="sm" className="min-h-11 text-sm" onClick={() => {
              audio.playTap();
              setShowParent(false);
              setShowUnlockFlow(true);
            }}>
              <GameAssetIcon token="🔓" className="size-5" /> Buka Akses Penuh ({worlds.reduce((count, world) => count + world.levelIds.length, 0).toLocaleString("id-ID")} Level)
            </TactileButton>
          ) : (
            <p className="flex items-center gap-2 rounded-xl border border-sand bg-cream-warm p-3 font-bold text-forest">
              <GameAssetIcon token="✓" className="size-4" />
              Akses Penuh Aktif
            </p>
          )}
          <TactileButton variant="surface" size="sm" className="min-h-11 text-sm" onClick={() => {
            audio.playTap();
            void childProfiles.refresh();
            setShowParent(false);
            setShowProfilesModal(true);
          }}>
            <GameAssetIcon token="👨‍👧‍👦" className="size-5" /> Kelola Profil Anak
          </TactileButton>
          <TactileButton variant="surface" size="sm" className="min-h-11 text-sm" onClick={() => {
            audio.playTap();
            setShowParent(false);
            setShowAlbum(true);
          }}>
            <GameAssetIcon token="📊" className="size-5" /> Lihat Perkembangan Belajar
          </TactileButton>
          <div className="flex flex-wrap gap-x-3 text-xs font-bold text-forest underline underline-offset-4">
            <button type="button" className="min-h-11 cursor-pointer underline" onClick={() => {
              audio.playTap();
              setShowParent(false);
              setShowInstallModal(true);
            }}>Panduan Simpan ke HP</button>
            <a href="/checkout" className="inline-flex min-h-11 items-center">Pengaturan orang tua</a>
          </div>
          {process.env.NODE_ENV === "development" ? (
            <div className="flex flex-wrap gap-x-4 text-sm font-bold text-forest underline underline-offset-4">
              <Link href="/preview" className="inline-flex min-h-11 items-center">Pratinjau Komponen</Link>
              <Link href="/preview/komponen" className="inline-flex min-h-11 items-center">Galeri Komponen</Link>
            </div>
          ) : null}
        </div>
      </ModalDialog>

      <InstallGuideModal open={showInstallModal} onClose={() => setShowInstallModal(false)} />
      {showAlbum ? <ProgressAlbum open onClose={() => setShowAlbum(false)} album={album} playerLabel={childProfiles.activeProfile?.nickname} /> : null}
      {showHouse ? <KikoHouse totalStars={totalStars} onClose={() => setShowHouse(false)} /> : null}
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
