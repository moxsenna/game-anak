"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { TactileButton } from "@/components/ui/tactile-button";
import { AgePicker } from "./age-picker";
import { ChildProfilesModal } from "./child-profiles-modal";
import { useGameInputReady } from "./game-input-boundary";
import { InstallGuideModal } from "./install-guide-modal";
import { HomeDock, HomeTopBar } from "./home/home-chrome";
import chrome from "./home/home-chrome.module.css";
import { WorldMap, worldStopId } from "./home/world-map";
import { PaidUnlockFlow } from "./paid-unlock-flow";
import { ParentAuthModal } from "./parent-auth-modal";
import { getChildAvatarIcon, useChildProfiles } from "@/hooks/use-child-profiles";
import { useAgeGroup } from "@/hooks/use-age-group";
import { useEntitlements } from "@/hooks/use-entitlements";
import { useLocalProgress } from "@/hooks/use-local-progress";
import { useOfflinePack } from "@/hooks/use-offline-pack";
import { AGE_GROUP_LABELS, findNextLevelIndex } from "@/lib/age-group";
import { CHALLENGE_WORLD_IDS, type GameModuleId } from "@/lib/game-types";
import { WORLD_ORDER } from "@/lib/world-presentation";
import { savedPercent } from "@/lib/offline-pack";
import { getStickerAlbum } from "@/lib/progress-badges";
import type { CatalogGame } from "@/lib/game-catalog";
import { useGameAudio } from "./game-audio-provider";
import { GameAssetIcon } from "./assets";
import { KikoHouse } from "./kiko-house";
import { OfflinePackPanel } from "./offline-pack-panel";
import { ProgressAlbum } from "./progress-album";

const CTA_WORLD_NAMES: Record<GameModuleId, string> = {
  balance: "Timbangan", pattern: "Jembatan", target: "Target", maze: "Jejak Kiko",
  sorting: "Bentuk", story: "Cerita", detective: "Detektif", shapes: "Bengkel",
  machine: "Mesin", trains: "Gerbong", garden: "Kebun Air", stars: "Bintang",
};

/** Opening the profile list always asks the server. */
const PROFILE_RECHECK_MS = 24 * 60 * 60 * 1000;

/** Remembers the world a child opened, so that coming home shows it again. */
const LAST_VISIT = "logika_dunia_terakhir";

/** Runs before the first paint, so that the age question of a first visit does not push the map down later. */
const RESERVE_AGE_SPACE = `try{localStorage.getItem("logika_age_group_v1")||document.head.insertAdjacentHTML("beforeend","<style>[data-home-sky]:not([data-ready]){min-height:var(--sky-with-age)}</style>")}catch{}`;

const challengeIds = new Set<string>(CHALLENGE_WORLD_IDS);

export function HomeHub({ catalog }: { catalog: readonly CatalogGame[] }) {
  const audio = useGameAudio();
  const ageGroup = useAgeGroup();
  const [changingAge, setChangingAge] = useState(false);
  const { authenticated, isLoading, isPaidUnlocked, isUnavailable, refresh } = useEntitlements();
  const childProfiles = useChildProfiles(authenticated, PROFILE_RECHECK_MS);
  const { progress, totalStars } = useLocalProgress();
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showUnlockFlow, setShowUnlockFlow] = useState(false);
  const [showProfilesModal, setShowProfilesModal] = useState(false);
  const [showAuthForProfiles, setShowAuthForProfiles] = useState(false);
  const [showAlbum, setShowAlbum] = useState(false);
  const [showHouse, setShowHouse] = useState(false);
  const [showParent, setShowParent] = useState(false);
  const offlinePack = useOfflinePack(isPaidUnlocked || (!isLoading && !isUnavailable) ? isPaidUnlocked : undefined);
  const offlineOffer = !isPaidUnlocked ? undefined
    : offlinePack.status === "saving" ? `Mengunduh permainan… ${savedPercent(offlinePack)}%`
      : offlinePack.status === "failed" ? "Unduhan terhenti · Lanjutkan"
        : offlinePack.status === "idle" ? "Unduh untuk main tanpa internet" : undefined;
  const searchParams = useSearchParams();
  // The service worker serves the same cached hub HTML for every query string.
  const ready = useGameInputReady();
  const wantsChallenges = searchParams.get("dunia") === "tantangan";
  const hasScrolled = useRef(false);

  const worlds = catalog.map((world) => {
    const completedIds = new Set(progress.completed[world.id]);
    const playable = isPaidUnlocked ? world.levelIds : world.freeLevelIds;
    return {
      ...world,
      stars: world.levelIds.reduce((sum, id) => sum + (progress.starsByModule[world.id][id] ?? 0), 0),
      completed: world.levelIds.filter((id) => completedIds.has(id)).length,
      nextLevel: playable[findNextLevelIndex(playable, progress.completed[world.id])] as number | undefined,
      remainingFreeLevels: world.freeLevelIds.filter((id) => !completedIds.has(id)).length,
    };
  });
  const displayWorlds = worlds.toSorted((a, b) => WORLD_ORDER.indexOf(a.id) - WORLD_ORDER.indexOf(b.id));
  const album = getStickerAlbum(totalStars, progress.completed, displayWorlds);
  const unfinished = displayWorlds.filter((world) => isPaidUnlocked
    ? world.completed < world.levelIds.length
    : world.remainingFreeLevels > 0);
  const lastCompleted = displayWorlds.findIndex((world) => world.id === progress.lastCompletedWorld);
  const nextWorld =
    unfinished.find((world) => world.id === progress.lastCompletedWorld && world.completed > 0) ??
    unfinished.find((world) => world.completed > 0) ??
    // After a finished world the path goes on to the next one.
    unfinished.find((world) => displayWorlds.indexOf(world) > lastCompleted) ??
    unfinished[0];
  const changeAge = () => {
    audio.playTap();
    setShowParent(false);
    setChangingAge(true);
  };
  const openProfiles = () => {
    audio.playTap();
    void childProfiles.refresh();
    setShowProfilesModal(true);
  };
  const hasProgress = worlds.some((world) => world.completed > 0);
  const action = !nextWorld ? "Pilih Dunia"
    : !hasProgress ? "Mulai Main"
      : nextWorld.completed > 0 ? "Lanjut Main" : "Coba Dunia Lain";
  const asksAge = ready && !ageGroup;
  const isChallenge = (id: GameModuleId | undefined) => id !== undefined && challengeIds.has(id);
  const challengeStart = displayWorlds.findIndex((world) => isChallenge(world.id));

  // A returning child starts at the world they just left, or at the one to play next.
  useEffect(() => {
    // The question about the age comes first, and the next world depends on what is unlocked.
    if (!ready || isLoading || !ageGroup || hasScrolled.current) return;
    hasScrolled.current = true;
    let visited: string | null = null;
    try {
      visited = window.location.hash ? null : sessionStorage.getItem(LAST_VISIT);
    } catch {
      // Without storage the map opens at the next world.
    }
    let target = displayWorlds.find((world) => world.id === visited)?.id ?? (hasProgress ? nextWorld?.id : undefined);
    if (wantsChallenges && !isChallenge(target)) target = displayWorlds[challengeStart]?.id;
    if (target && target !== displayWorlds[0]?.id) {
      document.getElementById(worldStopId(target))?.scrollIntoView({ block: "center", behavior: "instant" });
    }
  });

  function visit(id: GameModuleId) {
    try {
      sessionStorage.setItem(LAST_VISIT, id);
    } catch {
      // Only the starting place of the map is lost.
    }
    audio.playWelcome();
  }

  return (
    <div className={chrome.home}>
      <main id="game-content" tabIndex={-1} className={chrome.home}>
        <HomeTopBar
          stars={totalStars}
          playerLabel={childProfiles.activeProfile?.nickname ?? "Pemain"}
          playerAvatar={childProfiles.activeProfile ? getChildAvatarIcon(childProfiles.activeProfile.avatarId) : undefined}
          isMuted={audio.isMuted}
          ageLabel={ready && ageGroup ? `Umur ${AGE_GROUP_LABELS[ageGroup]} · Ganti` : undefined}
          onOpenProfiles={openProfiles}
          onToggleMute={audio.toggleMute}
          onOpenParent={() => {
            audio.playTap();
            setShowParent(true);
          }}
          onChangeAge={changeAge}
        />

        <script
          suppressHydrationWarning
          type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
          dangerouslySetInnerHTML={{ __html: RESERVE_AGE_SPACE }}
        />
        <div className={chrome.sky} data-home-sky="" data-ready={ready ? "" : undefined} data-asks-age={asksAge ? "" : undefined}>
          <span aria-hidden="true" className={chrome.sun} />
          {[0, 1, 2].map((cloud) => (
            <svg key={cloud} aria-hidden="true" viewBox="0 0 180 70" className={chrome.cloud}><path d="M30 60H148C160 60 170 50 170 37 170 25 161 16 149 15 143 6 132 0 119 0 104 0 91 9 86 21 81 18 75 16 68 16 52 16 39 27 37 42 22 42 14 50 14 60Z" /></svg>
          ))}
          <h1>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logiko-logo.svg" alt="Logiko" className={chrome.logo} />
          </h1>
          <div className={chrome.welcome}>
            {asksAge ? <AgePicker value={ageGroup} onPick={audio.playTap} /> : ready ? (
              <p className={chrome.greeting}>
                {childProfiles.activeProfile ? `Halo ${childProfiles.activeProfile.nickname}! ` : "Halo! "}
                Mau main ke mana hari ini?
              </p>
            ) : null}
            {!asksAge && offlineOffer ? (
              <button type="button" aria-haspopup="dialog" className={chrome.offline} onClick={() => {
                audio.playTap();
                setShowParent(true);
              }}><span>{offlineOffer}</span></button>
            ) : null}
          </div>
        </div>

        <section aria-labelledby="worlds-heading" className={chrome.worlds}>
          <h2 id="worlds-heading" tabIndex={-1} className={chrome.heading}>Pilih Dunia</h2>
          {worlds.length === 0 ? (
            <p className={chrome.empty}>Belum ada dunia yang tersedia. Coba lagi nanti, ya.</p>
          ) : (
            <WorldMap
              worlds={displayWorlds.map((world) => ({
                id: world.id,
                href: world.href,
                title: world.title,
                totalLevels: world.levelIds.length,
                completed: world.completed,
                stars: world.stars,
                freeLevels: isPaidUnlocked ? undefined : { total: world.freeLevelIds.length, left: world.remainingFreeLevels },
              }))}
              nextId={nextWorld?.id}
              challengeStart={challengeStart}
              onPlay={({ id }) => visit(id)}
            />
          )}
        </section>

        <HomeDock
          action={action}
          href={nextWorld?.href ?? "/play#worlds-heading"}
          detail={nextWorld?.nextLevel !== undefined ? `${CTA_WORLD_NAMES[nextWorld.id]} · Lv ${nextWorld.nextLevel}` : undefined}
          stickerCount={album.unlockedCount}
          onPlay={nextWorld ? () => visit(nextWorld.id) : undefined}
          onOpenAlbum={() => {
            audio.playTap();
            setShowAlbum(true);
          }}
          onOpenHouse={() => {
            audio.playTap();
            setShowHouse(true);
          }}
        />
      </main>

      <ModalDialog open={changingAge} onClose={() => setChangingAge(false)} title="Umur Anak" subtitle="Soal di setiap dunia menyesuaikan umur ini." align="left" maxWidthClass="max-w-[360px]">
        <AgePicker value={ageGroup} onPick={() => {
          audio.playTap();
          setChangingAge(false);
        }} />
      </ModalDialog>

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
          {isPaidUnlocked ? <OfflinePackPanel pack={offlinePack} /> : null}
          <TactileButton variant="surface" size="sm" className="min-h-11 text-sm" onClick={() => {
            audio.playTap();
            void childProfiles.refresh();
            setShowParent(false);
            setShowProfilesModal(true);
          }}>
            <GameAssetIcon token="👨‍👧‍👦" className="size-5" /> Kelola Profil Anak
          </TactileButton>
          <TactileButton variant="surface" size="sm" className="min-h-11 text-sm" onClick={changeAge}>
            <GameAssetIcon token="🎯" className="size-5" /> {ageGroup ? `Atur Umur Anak (${AGE_GROUP_LABELS[ageGroup]} tahun)` : "Atur Umur Anak"}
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
